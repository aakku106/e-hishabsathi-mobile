import type { SQLiteDatabase } from "expo-sqlite";

import { getActiveOwnerId } from "./ownership";

/**
 * Stock value is always the sum of the live batches' cost × remaining units.
 * The subquery references `products` so it can be reused inside aggregate
 * queries that select from that table.
 */
export const PRODUCT_STOCK_VALUE_EXPRESSION =
  "(SELECT COALESCE(SUM(COALESCE(b.cost_price, 0) * b.current_quantity), 0) FROM stock_batches b WHERE b.product_id = products.id AND b.owner_id = products.owner_id)";

export type ProductHint = {
  category?: string | null;
  /** Selling price to use if the product has to be created. */
  price?: number | null;
  /** Cost price to use if the product has to be created. */
  costPrice?: number | null;
  /** Ignored for existing products; kept for old callers. */
  stockQuantity?: number | null;
};

export function normalizeOptionalText(
  value: string | null | undefined,
): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Returns the id of an existing product with this name (case-insensitive,
 * trimmed), or `null` when the name is not in inventory. Used by legacy
 * name-only lookups; new stock/stock-in logic keys products on name+category.
 */
export async function findProductIdByName(
  db: SQLiteDatabase,
  name: string,
  ownerId = getActiveOwnerId(),
): Promise<number | null> {
  const row = await db.getFirstAsync<{ id: number }>(
    `SELECT id FROM products
     WHERE owner_id = ? AND lower(trim(name)) = lower(trim(?))
     ORDER BY created_at ASC, id ASC
     LIMIT 1`,
    ownerId,
    name,
  );
  return row?.id ?? null;
}

/**
 * Returns the id of an existing product with this trimmed, case-insensitive
 * name and category, or `null`. Missing categories are stored as NULL and
 * compare equal to blank input.
 */
export async function findProductIdByNameAndCategory(
  db: SQLiteDatabase,
  name: string,
  category?: string | null,
  ownerId = getActiveOwnerId(),
): Promise<number | null> {
  const row = await db.getFirstAsync<{ id: number }>(
    `SELECT id FROM products
     WHERE owner_id = ?
       AND lower(trim(name)) = lower(trim(?))
       AND lower(trim(COALESCE(category, ''))) = lower(trim(?))
     ORDER BY created_at ASC, id ASC
     LIMIT 1`,
    ownerId,
    name,
    normalizeOptionalText(category) ?? "",
  );
  return row?.id ?? null;
}

/**
 * Returns the id of the product with this name and category, creating the
 * catalog row when it doesn't exist yet. Products with the same name but a
 * different category stay distinct. Stock is never created here; Stock In
 * creates batches.
 */
export async function findOrCreateProduct(
  db: SQLiteDatabase,
  name: string,
  hint: ProductHint = {},
  ownerId = getActiveOwnerId(),
): Promise<number> {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Product name is required");
  const category = normalizeOptionalText(hint.category);

  const existingId = await findProductIdByNameAndCategory(
    db,
    trimmed,
    category,
    ownerId,
  );
  if (existingId !== null) return existingId;

  const result = await db.runAsync(
    `INSERT INTO products (owner_id, name, category, price, cost_price, stock_quantity, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 0, datetime('now'), datetime('now'))`,
    ownerId,
    trimmed,
    category,
    hint.price ?? hint.costPrice ?? 0,
    hint.costPrice ?? null,
  );

  return result.lastInsertRowId;
}

/**
 * Recomputes the aggregate product stock from its batches. Used after every
 * batch stock change so the catalog remains a faithful aggregate while the
 * batches stay authoritative.
 */
export async function recalculateProductStock(
  db: SQLiteDatabase,
  productId: number,
  ownerId = getActiveOwnerId(),
): Promise<void> {
  await db.runAsync(
    `UPDATE products
     SET stock_quantity = COALESCE((
           SELECT SUM(current_quantity)
           FROM stock_batches
           WHERE product_id = products.id AND owner_id = products.owner_id
         ), 0),
         updated_at = datetime('now')
     WHERE id = ? AND owner_id = ?`,
    productId,
    ownerId,
  );
}


