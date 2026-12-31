import { SETTING_KEYS } from "@/database/helpers/settings";
import { getDatabase } from "@/database/sqlite";
import { getActiveOwnerId } from "@/database/ownership";

const ACCOUNT_DATA_TABLES = [
  "batch_audit_log",
  "local_udaaro_ledger",
  "local_udaaro_backup_log",
  "local_sync_queue",
  "udharo_entries",
  "sales_entries",
  "purchase_entries",
  "stock_batches",
  "stock_deliveries",
  "products",
  "local_udaaro_customers",
  "businesses",
] as const;

export async function deleteAllAccountData(): Promise<void> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  const ownerId = getActiveOwnerId();
  await db.withTransactionAsync(async () => {
    for (const table of ACCOUNT_DATA_TABLES) {
      await db.runAsync(`DELETE FROM ${table} WHERE owner_id = ?`, ownerId);
    }
    await db.runAsync(
      "DELETE FROM app_settings WHERE key = ?",
      SETTING_KEYS.authSession,
    );
  });
}
