import type { SQLiteDatabase } from "expo-sqlite";

import { toBsDate } from "@/shared/utils/date";
import { logger } from "@/shared/utils/logger";

type BackfillRow = {
  id: number | string;
  source_date: string | null;
};

type BackfillTarget = {
  table: "sales_entries" | "purchase_entries" | "local_udaaro_ledger";
  dateColumn: "sold_at" | "purchased_at" | "transaction_date";
};

async function backfillTable(
  db: SQLiteDatabase,
  { table, dateColumn }: BackfillTarget,
): Promise<void> {
  const rows = await db.getAllAsync<BackfillRow>(
    `SELECT id, ${dateColumn} AS source_date
     FROM ${table}
     WHERE bs_date IS NULL`,
  );

  for (const row of rows) {
    if (!row.source_date) {
      logger.warn(`Skipped bs_date backfill for ${table} row ${row.id}`);
      continue;
    }

    let bsDate: string;
    try {
      bsDate = toBsDate(row.source_date);
    } catch (error) {
      // Keep the row and all other data intact if a historic date is outside
      // the converter's supported BS range. Database write failures below
      // must propagate so the migration does not commit with missing backfill.
      logger.warn(`Skipped bs_date backfill for ${table} row ${row.id}`, error);
      continue;
    }

    await db.runAsync(
      `UPDATE ${table} SET bs_date = ? WHERE id = ? AND bs_date IS NULL`,
      bsDate,
      row.id,
    );
  }
}

/**
 * Backfills BS dates for rows that existed before schema v8. Sales and
 * purchases store UTC timestamps, while ledger transaction dates are local
 * date-only values; `toBsDate` handles both input forms without rewriting the
 * original date columns.
 */
export async function backfillBsDate(db: SQLiteDatabase): Promise<void> {
  await backfillTable(db, {
    table: "sales_entries",
    dateColumn: "sold_at",
  });
  await backfillTable(db, {
    table: "purchase_entries",
    dateColumn: "purchased_at",
  });
  await backfillTable(db, {
    table: "local_udaaro_ledger",
    dateColumn: "transaction_date",
  });
}
