import type { SQLiteDatabase } from "expo-sqlite";

async function getColumnNames(
  db: SQLiteDatabase,
  table: "stock_batches" | "purchase_entries",
): Promise<Set<string>> {
  const rows = await db.getAllAsync<{ name: string }>(
    `PRAGMA table_info(${table})`,
  );
  return new Set(rows.map((row) => row.name));
}

/**
 * Devices that ran the first v10 build have tables without the split
 * post-sale correction counters: `stock_batches.post_sale_corrections`
 * instead of `post_sale_cost_corrections`, and no
 * `purchase_entries.post_sale_quantity_corrections`. Repair both in place
 * while preserving existing rows.
 */
export async function repairPostSaleCorrectionColumns(
  db: SQLiteDatabase,
): Promise<void> {
  const batchColumns = await getColumnNames(db, "stock_batches");
  if (!batchColumns.has("post_sale_cost_corrections")) {
    if (batchColumns.has("post_sale_corrections")) {
      await db.execAsync(
        `ALTER TABLE stock_batches
         RENAME COLUMN post_sale_corrections TO post_sale_cost_corrections`,
      );
    } else {
      await db.execAsync(
        `ALTER TABLE stock_batches
         ADD COLUMN post_sale_cost_corrections INTEGER NOT NULL DEFAULT 0
           CHECK (post_sale_cost_corrections BETWEEN 0 AND 2)`,
      );
    }
  }

  const purchaseColumns = await getColumnNames(db, "purchase_entries");
  if (!purchaseColumns.has("post_sale_quantity_corrections")) {
    await db.execAsync(
      `ALTER TABLE purchase_entries
       ADD COLUMN post_sale_quantity_corrections INTEGER NOT NULL DEFAULT 0
         CHECK (post_sale_quantity_corrections BETWEEN 0 AND 2)`,
    );
  }
}
