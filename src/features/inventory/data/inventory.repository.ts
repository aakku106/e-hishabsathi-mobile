import { getDatabase } from "@/database/sqlite";
import { getActiveOwnerId } from "@/database/ownership";
import {
  normalizeOptionalText,
} from "@/database/products";
import { withExclusiveTransaction } from "@/database/helpers";

import type {
  CreateProductInput,
  Product,
  ProductSummary,
} from "../types";

type ProductRow = {
  id: number;
  name: string;
  category: string | null;
  price: number;
  cost_price: number | null;
  stock_quantity: number;
  batch_count: number;
  created_at: string;
  updated_at: string;
};

const LOW_STOCK_THRESHOLD = 10;
export const PRODUCTS_PAGE_SIZE = 50;

const PRODUCT_SELECT = `
  SELECT
    p.id,
    p.name,
    p.category,
    COALESCE((
      SELECT b.selling_price
      FROM stock_batches b
      WHERE b.product_id = p.id AND b.owner_id = p.owner_id
      ORDER BY b.created_at DESC, b.id DESC
      LIMIT 1
    ), p.price) AS price,
    COALESCE((
      SELECT b.cost_price
      FROM stock_batches b
      WHERE b.product_id = p.id AND b.owner_id = p.owner_id
      ORDER BY b.created_at DESC, b.id DESC
      LIMIT 1
    ), p.cost_price) AS cost_price,
    COALESCE((
      SELECT SUM(b.current_quantity)
      FROM stock_batches b
      WHERE b.product_id = p.id AND b.owner_id = p.owner_id
    ), 0) AS stock_quantity,
    (
      SELECT COUNT(*)
      FROM stock_batches b
      WHERE b.product_id = p.id AND b.owner_id = p.owner_id
    ) AS batch_count,
    p.created_at,
    p.updated_at
  FROM products p
`;

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: row.price,
    costPrice: row.cost_price,
    stockQuantity: row.stock_quantity,
    batchCount: row.batch_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Normalized names that belong to more than one catalog product. Displays use
 * this to show a category only when two products share a name.
 */
export async function fetchDuplicateProductNames(): Promise<string[]> {
  const db = getDatabase();
  if (!db) return [];

  const rows = await db.getAllAsync<{ name_key: string }>(
    `SELECT lower(trim(name)) AS name_key
     FROM products
     WHERE owner_id = ?
     GROUP BY lower(trim(name))
     HAVING COUNT(*) > 1`,
    getActiveOwnerId(),
  );
  return rows.map((row) => row.name_key);
}

export async function fetchProducts(): Promise<Product[]> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  const rows = await db.getAllAsync<ProductRow>(
    `${PRODUCT_SELECT}
     WHERE p.owner_id = ?
     ORDER BY p.name COLLATE NOCASE ASC, p.id ASC`,
    getActiveOwnerId(),
  );
  return rows.map(mapProduct);
}

export async function fetchProductsPage(
  limit: number,
  offset: number,
  search?: string,
): Promise<Product[]> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  const query = search?.trim();
  const rows = query
    ? await db.getAllAsync<ProductRow>(
        `${PRODUCT_SELECT}
         WHERE p.owner_id = ?
           AND (
             lower(p.name) LIKE lower(?)
             OR lower(COALESCE(p.category, '')) LIKE lower(?)
             OR EXISTS (
               SELECT 1 FROM stock_batches b
               WHERE b.product_id = p.id AND b.owner_id = p.owner_id
                 AND (
                   lower(b.name) LIKE lower(?)
                   OR lower(COALESCE(b.category, '')) LIKE lower(?)
                   OR lower(COALESCE(b.supplier, '')) LIKE lower(?)
                 )
             )
           )
         ORDER BY p.name COLLATE NOCASE ASC, p.id ASC
         LIMIT ? OFFSET ?`,
        getActiveOwnerId(),
        `%${query}%`,
        `%${query}%`,
        `%${query}%`,
        `%${query}%`,
        `%${query}%`,
        limit,
        offset,
      )
    : await db.getAllAsync<ProductRow>(
        `${PRODUCT_SELECT}
         WHERE p.owner_id = ?
         ORDER BY p.name COLLATE NOCASE ASC, p.id ASC
         LIMIT ? OFFSET ?`,
        getActiveOwnerId(),
        limit,
        offset,
      );
  return rows.map(mapProduct);
}

export async function fetchProductSummary(): Promise<ProductSummary> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  const row = await db.getFirstAsync<ProductSummary>(
    `SELECT COUNT(*) AS productCount,
            COALESCE(SUM(COALESCE((
              SELECT SUM(b.current_quantity)
              FROM stock_batches b
              WHERE b.product_id = p.id AND b.owner_id = p.owner_id
            ), 0)), 0) AS totalUnits,
            COALESCE(SUM(COALESCE((
              SELECT SUM(COALESCE(b.cost_price, 0) * b.current_quantity)
              FROM stock_batches b
              WHERE b.product_id = p.id AND b.owner_id = p.owner_id
            ), 0)), 0) AS totalStockValue,
            COALESCE(SUM(CASE WHEN COALESCE((
              SELECT SUM(b.current_quantity)
              FROM stock_batches b
              WHERE b.product_id = p.id AND b.owner_id = p.owner_id
            ), 0) < ? THEN 1 ELSE 0 END), 0) AS lowStockCount
     FROM products p
     WHERE p.owner_id = ?`,
    LOW_STOCK_THRESHOLD,
    getActiveOwnerId(),
  );

  if (!row) throw new Error("Inventory summary query returned no result");
  return row;
}

export async function createProduct(input: CreateProductInput): Promise<void> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  const name = input.name.trim();
  if (!name) throw new Error("Product name is required");
  const stockQuantity = input.stockQuantity ?? 0;
  if (!Number.isFinite(stockQuantity) || stockQuantity < 0) {
    throw new Error("Stock cannot be negative");
  }
  const category = normalizeOptionalText(input.category);
  const ownerId = getActiveOwnerId();

  await withExclusiveTransaction(db, async (txn) => {
    const result = await txn.runAsync(
      `INSERT INTO products (owner_id, name, category, price, cost_price, stock_quantity, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      ownerId,
      name,
      category,
      input.price,
      input.costPrice ?? null,
      stockQuantity,
    );

    // Compatibility for the old product form's "initial stock" field. New
    // Stock UI creates catalog products only and puts stock in via Stock In.
    if (stockQuantity > 0) {
      await txn.runAsync(
        `INSERT INTO stock_batches (
           owner_id, product_id, name, category, supplier, cost_price,
           selling_price, received_quantity, current_quantity, removed_quantity,
           created_at, updated_at
         )
         VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?, 0, datetime('now'), datetime('now'))`,
        ownerId,
        result.lastInsertRowId,
        name,
        category,
        input.costPrice ?? null,
        input.price,
        stockQuantity,
        stockQuantity,
      );
    }
  });
}

export async function updateProduct(
  id: number,
  input: Partial<CreateProductInput>,
): Promise<void> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");
  const ownerId = getActiveOwnerId();

  await withExclusiveTransaction(db, async (txn) => {
    const existing = await txn.getFirstAsync<{
      name: string;
      category: string | null;
      price: number;
      cost_price: number | null;
    }>(
      `SELECT name, category, price, cost_price
       FROM products
       WHERE id = ? AND owner_id = ?`,
      id,
      ownerId,
    );
    if (!existing) return;

    const nextName =
      input.name !== undefined ? input.name.trim() : existing.name;
    if (!nextName) throw new Error("Product name is required");
    const nextCategory =
      input.category !== undefined ?
        normalizeOptionalText(input.category)
      : existing.category;
    const nextPrice = input.price ?? existing.price;
    const nextCostPrice =
      input.costPrice !== undefined ?
        input.costPrice
      : existing.cost_price;
    const nameChanged = nextName !== existing.name;
    const categoryChanged = nextCategory !== existing.category;

    if (nameChanged || categoryChanged) {
      const collision = await txn.getFirstAsync<{ id: number }>(
        `SELECT id FROM products
         WHERE owner_id = ?
           AND id != ?
           AND lower(trim(name)) = lower(trim(?))
           AND lower(trim(COALESCE(category, ''))) = lower(trim(?))
         LIMIT 1`,
        ownerId,
        id,
        nextName,
        nextCategory ?? "",
      );
      if (collision) {
        throw new Error(
          `A product named "${nextName}" already exists in this category`,
        );
      }
    }

    await txn.runAsync(
      `UPDATE products
       SET name = ?,
           category = ?,
           price = ?,
           cost_price = ?,
           updated_at = datetime('now')
       WHERE id = ? AND owner_id = ?`,
      nextName,
      nextCategory,
      nextPrice,
      nextCostPrice,
      id,
      ownerId,
    );

    // Propagate only the fields that actually changed: renaming a product
    // must never overwrite the categories stored on its batches.
    if (nameChanged) {
      await txn.runAsync(
        `UPDATE stock_batches
         SET name = ?, updated_at = datetime('now')
         WHERE product_id = ? AND owner_id = ?`,
        nextName,
        id,
        ownerId,
      );
    }
    if (categoryChanged) {
      await txn.runAsync(
        `UPDATE stock_batches
         SET category = ?, updated_at = datetime('now')
         WHERE product_id = ? AND owner_id = ?`,
        nextCategory,
        id,
        ownerId,
      );
    }
  });
}

export async function deleteProduct(id: number): Promise<void> {
  const db = getDatabase();
  if (!db) return;
  const ownerId = getActiveOwnerId();

  await withExclusiveTransaction(db, async (txn) => {
    const product = await txn.getFirstAsync<{ id: number }>(
      "SELECT id FROM products WHERE id = ? AND owner_id = ?",
      id,
      ownerId,
    );
    if (!product) return;

    const history = await txn.getFirstAsync<{ found: number }>(
      `SELECT 1 AS found
       WHERE EXISTS (
         SELECT 1 FROM stock_batches WHERE product_id = ? AND owner_id = ?
       )
       OR EXISTS (
         SELECT 1 FROM sales_entries WHERE product_id = ? AND owner_id = ?
       )
       OR EXISTS (
         SELECT 1 FROM purchase_entries WHERE product_id = ? AND owner_id = ?
       )
       OR EXISTS (
         SELECT 1 FROM sales_entries
         WHERE batch_id IN (
           SELECT id FROM stock_batches WHERE product_id = ? AND owner_id = ?
         )
         AND owner_id = ?
       )
       OR EXISTS (
         SELECT 1 FROM purchase_entries
         WHERE batch_id IN (
           SELECT id FROM stock_batches WHERE product_id = ? AND owner_id = ?
         )
         AND owner_id = ?
       )
       LIMIT 1`,
      id,
      ownerId,
      id,
      ownerId,
      id,
      ownerId,
      id,
      ownerId,
      ownerId,
      id,
      ownerId,
      ownerId,
    );

    if (history) {
      throw new Error(
        "Cannot delete a product with sales or stock history",
      );
    }

    await txn.runAsync(
      "DELETE FROM products WHERE id = ? AND owner_id = ?",
      id,
      ownerId,
    );
  });
}

export async function adjustProductStock(
  _id: number,
  _delta: number,
): Promise<void> {
  throw new Error(
    "Direct stock adjustments are not available. Use Stock In, a correction, or Remove stock.",
  );
}
