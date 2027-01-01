import type { SQLiteDatabase } from "expo-sqlite";

import { logger } from "@/shared/utils/logger";
import { MIGRATIONS } from "../schema";
import { repairPostSaleCorrectionColumns } from "./repairPostSaleCorrectionColumns";

const MIGRATION_RUNNERS: Record<
  number,
  (db: SQLiteDatabase) => Promise<void>
> = {
  11: repairPostSaleCorrectionColumns,
};

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  const currentVersion = row?.user_version ?? 0;
  const latestVersion = MIGRATIONS[MIGRATIONS.length - 1]?.version ?? 0;

  if (currentVersion > latestVersion) {
    logger.warn(
      `Database version ${currentVersion} is newer than the app schema (${latestVersion}). Skipping migrations.`,
    );
    return;
  }

  const pending = MIGRATIONS.filter((m) => m.version > currentVersion);

  for (const migration of pending) {
    try {
      await db.withTransactionAsync(async () => {
        if (migration.sql.trim()) await db.execAsync(migration.sql);
        const runner = MIGRATION_RUNNERS[migration.version];
        if (runner) await runner(db);
        await db.execAsync(`PRAGMA user_version = ${migration.version}`);
      });
      logger.info(
        `Applied migration v${migration.version} (${migration.name})`,
      );
    } catch (error) {
      logger.error(
        `Migration v${migration.version} (${migration.name}) failed`,
        error,
      );
      throw error;
    }
  }
}
