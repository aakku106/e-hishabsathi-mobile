import type { SQLiteDatabase } from "expo-sqlite";

import { withExclusiveTransaction } from "@/database/helpers";
import {
  getSetting,
  setSetting,
} from "@/database/helpers/settings";
import { GUEST_OWNER_ID } from "@/database/ownership";
import { recalculateProductStock } from "@/database/products";
import { getDatabase } from "@/database/sqlite";

import type { GuestDataCounts } from "../types";

export const GUEST_IMPORT_PROMPTED_PREFIX = "guestImport.prompted.";

export const EMPTY_GUEST_DATA_COUNTS: GuestDataCounts = {
  sales: 0,
  purchases: 0,
  products: 0,
  udharoCustomers: 0,
  udharoEntries: 0,
};

const GUEST_IMPORT_TABLES = [
  "sales_entries",
  "purchase_entries",
  "stock_batches",
  "stock_deliveries",
  "batch_audit_log",
  "products",
  "udharo_entries",
  "local_udaaro_customers",
  "local_udaaro_ledger",
  "local_sync_queue",
  "local_udaaro_backup_log",
  "businesses",
] as const;

type NamedGuestRow = {
  id: number | string;
  name: string;
};

type RenamePlan = {
  id: number | string;
  nextName: string;
};

type ImportCollisionCheck = {
  table: string;
  column: string;
  requireGuestValue: boolean;
};

const COLLISION_CHECKS: ImportCollisionCheck[] = [
  {
    table: "local_sync_queue",
    column: "client_entry_id",
    requireGuestValue: false,
  },
  {
    table: "sales_entries",
    column: "client_uuid",
    requireGuestValue: true,
  },
  {
    table: "purchase_entries",
    column: "client_uuid",
    requireGuestValue: true,
  },
];

export function guestImportPromptedKey(accountId: string): string {
  return `${GUEST_IMPORT_PROMPTED_PREFIX}${accountId}`;
}

function validateAccountId(accountId: string): string {
  const trimmed = accountId.trim();
  if (!trimmed || trimmed === GUEST_OWNER_ID) {
    throw new Error("Guest import requires a non-guest account id");
  }
  return trimmed;
}

export async function fetchGuestDataCounts(): Promise<GuestDataCounts> {
  const db = getDatabase();
  if (!db) return { ...EMPTY_GUEST_DATA_COUNTS };

  const row = await db.getFirstAsync<GuestDataCounts>(
    `SELECT
       (SELECT COUNT(*) FROM sales_entries WHERE owner_id = ?) AS sales,
       (SELECT COUNT(*) FROM purchase_entries WHERE owner_id = ?) AS purchases,
       (SELECT COUNT(*) FROM products WHERE owner_id = ?) AS products,
       (SELECT COUNT(*) FROM local_udaaro_customers WHERE owner_id = ?) AS udharoCustomers,
       (SELECT COUNT(*) FROM udharo_entries WHERE owner_id = ?) AS udharoEntries`,
    GUEST_OWNER_ID,
    GUEST_OWNER_ID,
    GUEST_OWNER_ID,
    GUEST_OWNER_ID,
    GUEST_OWNER_ID,
  );

  if (!row) return { ...EMPTY_GUEST_DATA_COUNTS };
  return {
    sales: Number(row.sales ?? 0),
    purchases: Number(row.purchases ?? 0),
    products: Number(row.products ?? 0),
    udharoCustomers: Number(row.udharoCustomers ?? 0),
    udharoEntries: Number(row.udharoEntries ?? 0),
  };
}

export async function isGuestImportPrompted(
  accountId: string,
): Promise<boolean> {
  const key = guestImportPromptedKey(validateAccountId(accountId));
  return (await getSetting(key)) === "true";
}

export async function markGuestImportPrompted(
  accountId: string,
): Promise<void> {
  const key = guestImportPromptedKey(validateAccountId(accountId));
  await setSetting(key, "true");
}

async function assertNoImportCollisions(
  txn: SQLiteDatabase,
  targetAccountId: string,
): Promise<void> {
  for (const check of COLLISION_CHECKS) {
    const guestValueCondition =
      check.requireGuestValue ? `AND g.${check.column} IS NOT NULL` : "";
    const conflict = await txn.getFirstAsync<{ found: number }>(
      `SELECT 1 AS found
       FROM ${check.table} g
       JOIN ${check.table} a
         ON a.owner_id = ?
        AND a.${check.column} = g.${check.column}
       WHERE g.owner_id = ?
         ${guestValueCondition}
       LIMIT 1`,
      targetAccountId,
      GUEST_OWNER_ID,
    );
    if (conflict) {
      throw new Error(
        `Guest import collision in ${check.table}.${check.column}`,
      );
    }
  }
}

function planGuestNameRenames(
  guestRows: NamedGuestRow[],
  accountNames: string[],
): RenamePlan[] {
  const accountNameSet = new Set(accountNames.map((name) => name.toLowerCase()));
  const reservedNames = new Set(accountNameSet);

  // Guest rows that do not collide with an account keep their names; reserve
  // those names too so a renamed collision never takes a kept guest name.
  for (const row of guestRows) {
    const lowered = row.name.toLowerCase();
    if (!accountNameSet.has(lowered)) {
      reservedNames.add(lowered);
    }
  }

  const renames: RenamePlan[] = [];
  for (const row of guestRows) {
    if (!accountNameSet.has(row.name.toLowerCase())) continue;

    const baseName = `${row.name} (guest)`;
    let nextName = baseName;
    if (reservedNames.has(nextName.toLowerCase())) {
      let suffix = 2;
      while (reservedNames.has(`${baseName} ${suffix}`.toLowerCase())) {
        suffix += 1;
      }
      nextName = `${baseName} ${suffix}`;
    }

    reservedNames.add(nextName.toLowerCase());
    renames.push({ id: row.id, nextName });
  }

  return renames;
}

type BatchIdentityRow = {
  product_id?: number;
  name: string;
  category: string | null;
  supplier: string | null;
  cost_price: number | null;
};

function batchIdentityKey(row: BatchIdentityRow): string {
  const normalize = (value: string | null | undefined) =>
    (value ?? "").trim().toLowerCase();
  return JSON.stringify([
    normalize(row.name),
    normalize(row.category),
    normalize(row.supplier),
    row.cost_price === null ? null : Number(row.cost_price),
  ]);
}

type ProductIdentityRow = {
  id: number;
  name: string;
  category: string | null;
};

function productIdentityKey(row: {
  name: string;
  category: string | null;
}): string {
  const normalize = (value: string | null | undefined) =>
    (value ?? "").trim().toLowerCase();
  return JSON.stringify([normalize(row.name), normalize(row.category)]);
}

/**
 * Guest and account products with the same trimmed, case-insensitive name and
 * category are duplicates. When none of their batches share a full batch
 * identity, move the guest product's batches, purchases, and sales to the
 * account product, delete the duplicate guest product, and report the account
 * products whose stock needs recalculating.
 *
 * When any guest batch collides with an account batch on full identity
 * (name/category/supplier/cost), keep the guest product separate and rename it
 * with the " (guest)" suffix instead.
 */
async function mergeDuplicateGuestProductsAndRenameCollisions(
  txn: SQLiteDatabase,
  targetAccountId: string,
): Promise<number[]> {
  const guestRows = await txn.getAllAsync<ProductIdentityRow>(
    `SELECT id, name, category
     FROM products
     WHERE owner_id = ?
     ORDER BY created_at ASC, id ASC`,
    GUEST_OWNER_ID,
  );
  if (guestRows.length === 0) return [];

  const accountRows = await txn.getAllAsync<ProductIdentityRow>(
    `SELECT id, name, category
     FROM products
     WHERE owner_id = ?
     ORDER BY created_at ASC, id ASC`,
    targetAccountId,
  );

  const accountBatches = await txn.getAllAsync<BatchIdentityRow>(
    `SELECT name, category, supplier, cost_price
     FROM stock_batches
     WHERE owner_id = ?`,
    targetAccountId,
  );
  const accountBatchKeys = new Set(accountBatches.map(batchIdentityKey));
  const guestBatches = await txn.getAllAsync<
    BatchIdentityRow & { product_id: number }
  >(
    `SELECT product_id, name, category, supplier, cost_price
     FROM stock_batches
     WHERE owner_id = ?`,
    GUEST_OWNER_ID,
  );
  const collidingProductIds = new Set<number>();
  for (const batch of guestBatches) {
    if (accountBatchKeys.has(batchIdentityKey(batch))) {
      collidingProductIds.add(batch.product_id);
    }
  }

  if (collidingProductIds.size > 0) {
    const reservedNames = new Set<string>();
    for (const row of accountRows) {
      reservedNames.add(row.name.toLowerCase());
    }
    for (const row of guestRows) {
      if (!collidingProductIds.has(row.id)) {
        reservedNames.add(row.name.toLowerCase());
      }
    }

    for (const row of guestRows) {
      if (!collidingProductIds.has(row.id)) continue;
      const baseName = `${row.name} (guest)`;
      let nextName = baseName;
      if (reservedNames.has(nextName.toLowerCase())) {
        let suffix = 2;
        while (reservedNames.has(`${baseName} ${suffix}`.toLowerCase())) {
          suffix += 1;
        }
        nextName = `${baseName} ${suffix}`;
      }
      reservedNames.add(nextName.toLowerCase());

      await txn.runAsync(
        "UPDATE products SET name = ? WHERE id = ? AND owner_id = ?",
        nextName,
        row.id,
        GUEST_OWNER_ID,
      );
      await txn.runAsync(
        "UPDATE stock_batches SET name = ? WHERE product_id = ? AND owner_id = ?",
        nextName,
        row.id,
        GUEST_OWNER_ID,
      );
    }
  }

  const accountProductByKey = new Map<string, ProductIdentityRow>();
  for (const row of accountRows) {
    const key = productIdentityKey(row);
    if (!accountProductByKey.has(key)) {
      accountProductByKey.set(key, row);
    }
  }

  const mergedAccountProductIds = new Set<number>();
  for (const row of guestRows) {
    if (collidingProductIds.has(row.id)) continue;
    const match = accountProductByKey.get(productIdentityKey(row));
    if (!match) continue;

    await txn.runAsync(
      `UPDATE stock_batches
       SET product_id = ?
       WHERE product_id = ? AND owner_id = ?`,
      match.id,
      row.id,
      GUEST_OWNER_ID,
    );
    await txn.runAsync(
      `UPDATE purchase_entries
       SET product_id = ?
       WHERE product_id = ? AND owner_id = ?`,
      match.id,
      row.id,
      GUEST_OWNER_ID,
    );
    await txn.runAsync(
      `UPDATE sales_entries
       SET product_id = ?
       WHERE product_id = ? AND owner_id = ?`,
      match.id,
      row.id,
      GUEST_OWNER_ID,
    );
    await txn.runAsync(
      "DELETE FROM products WHERE id = ? AND owner_id = ?",
      row.id,
      GUEST_OWNER_ID,
    );
    mergedAccountProductIds.add(match.id);
  }

  return [...mergedAccountProductIds];
}

async function renameCollidingGuestCustomers(
  txn: SQLiteDatabase,
  targetAccountId: string,
): Promise<void> {
  const guestRows = await txn.getAllAsync<{
    id: string;
    name: string;
  }>(
    `SELECT id, full_name AS name
     FROM local_udaaro_customers
     WHERE owner_id = ?
     ORDER BY created_at ASC, id ASC`,
    GUEST_OWNER_ID,
  );
  if (guestRows.length === 0) return;

  const accountRows = await txn.getAllAsync<{ name: string }>(
    "SELECT full_name AS name FROM local_udaaro_customers WHERE owner_id = ?",
    targetAccountId,
  );
  const renames = planGuestNameRenames(
    guestRows,
    accountRows.map((row) => row.name),
  );

  for (const rename of renames) {
    await txn.runAsync(
      `UPDATE local_udaaro_customers
       SET full_name = ?
       WHERE id = ? AND owner_id = ?`,
      rename.nextName,
      rename.id,
      GUEST_OWNER_ID,
    );
    await txn.runAsync(
      `UPDATE udharo_entries
       SET name = ?
       WHERE customer_id = ? AND owner_id = ?`,
      rename.nextName,
      rename.id,
      GUEST_OWNER_ID,
    );
  }
}

/**
 * Moves every guest-owned business row to the target account in one
 * transaction. Duplicate guest products with the same name and category merge
 * into the matching account product unless any batch identity collides; those
 * colliding products and colliding customer names rename only the imported
 * guest record, and linked guest udharo entries follow their customer's new
 * name. IDs, links, batches, balances, timestamps, and app settings stay
 * untouched, except duplicate guest products are removed and the matching
 * account product's aggregate stock is recalculated. Repeated calls become
 * no-ops after the first successful move.
 */
export async function importGuestDataToAccount(
  accountId: string,
): Promise<void> {
  const targetAccountId = validateAccountId(accountId);
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  await withExclusiveTransaction(db, async (txn) => {
    await assertNoImportCollisions(txn, targetAccountId);
    const mergedAccountProductIds =
      await mergeDuplicateGuestProductsAndRenameCollisions(
        txn,
        targetAccountId,
      );
    await renameCollidingGuestCustomers(txn, targetAccountId);

    for (const table of GUEST_IMPORT_TABLES) {
      await txn.runAsync(
        `UPDATE ${table}
         SET owner_id = ?
         WHERE owner_id = ?`,
        targetAccountId,
        GUEST_OWNER_ID,
      );
    }

    for (const productId of mergedAccountProductIds) {
      await recalculateProductStock(txn, productId, targetAccountId);
    }
  });
}
