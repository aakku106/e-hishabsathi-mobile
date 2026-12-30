import dayjs from "dayjs";
import type { SQLiteDatabase } from "expo-sqlite";

import { getDatabase } from "@/database/sqlite";
import { mapCamelCase } from "@/database/helpers";
import { getActiveOwnerId } from "@/database/ownership";
import { generateUuid } from "@/shared/utils/uuid";

import type {
  EntityType,
  LocalSyncQueueEntry,
  SyncStatus,
} from "./types";

type EnqueueInput = {
  clientEntryId: string;
  entityType: EntityType;
  payloadJson: string;
  entryDate: string;
};

type SyncQueueRow = {
  id: string;
  client_entry_id: string;
  entity_type: string;
  payload_json: string;
  sync_status: string;
  retry_count: number;
  entry_date: string;
  last_attempt_at: string | null;
  created_at: string;
};

export async function enqueueRecord(
  input: EnqueueInput,
  database?: SQLiteDatabase,
  ownerId = getActiveOwnerId(),
): Promise<void> {
  const db = database ?? getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  await db.runAsync(
    `INSERT INTO local_sync_queue (owner_id, id, client_entry_id, entity_type, payload_json, entry_date)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (owner_id, client_entry_id) DO NOTHING`,
    ownerId,
    generateUuid(),
    input.clientEntryId,
    input.entityType,
    input.payloadJson,
    input.entryDate,
  );
}

export async function fetchQueueEntries(
  status?: SyncStatus,
): Promise<LocalSyncQueueEntry[]> {
  const db = getDatabase();
  if (!db) return [];

  const ownerId = getActiveOwnerId();
  const rows = await db.getAllAsync<SyncQueueRow>(
    status
      ? "SELECT * FROM local_sync_queue WHERE owner_id = ? AND sync_status = ? ORDER BY created_at ASC"
      : "SELECT * FROM local_sync_queue WHERE owner_id = ? ORDER BY created_at ASC",
    ...(status ? [ownerId, status] : [ownerId]),
  );

  return rows.map((row) =>
    mapCamelCase<LocalSyncQueueEntry>(
      row as unknown as Record<string, unknown>,
    ),
  );
}

export async function markSyncing(ids: string[]): Promise<void> {
  const db = getDatabase();
  if (!db) return;

  const ownerId = getActiveOwnerId();
  for (const id of ids) {
    await db.runAsync(
      `UPDATE local_sync_queue
       SET sync_status = 'SYNCING', last_attempt_at = datetime('now')
       WHERE id = ? AND owner_id = ?`,
      id,
      ownerId,
    );
  }
}

export async function markSynced(ids: string[]): Promise<void> {
  const db = getDatabase();
  if (!db) return;

  const ownerId = getActiveOwnerId();
  for (const id of ids) {
    await db.runAsync(
      "UPDATE local_sync_queue SET sync_status = 'SYNCED' WHERE id = ? AND owner_id = ?",
      id,
      ownerId,
    );
  }
}

export async function markFailed(ids: string[]): Promise<void> {
  const db = getDatabase();
  if (!db) return;

  const ownerId = getActiveOwnerId();
  for (const id of ids) {
    await db.runAsync(
      `UPDATE local_sync_queue
       SET sync_status = 'FAILED', retry_count = retry_count + 1, last_attempt_at = datetime('now')
       WHERE id = ? AND owner_id = ?`,
      id,
      ownerId,
    );
  }
}

/**
 * Retention rule: a local row is deleted only once it is BOTH `SYNCED`
 * AND older than its 7-day edit window. `entry_date` is a local calendar date
 * (`YYYY-MM-DD`), so the cutoff is computed in local time too. Comparing a
 * local date with a UTC `date('now')` shifts the window by up to a day in
 * non-UTC timezones.
 */
export async function purgeSyncedOlderThan(days = 7): Promise<number> {
  const db = getDatabase();
  if (!db) return 0;

  const cutoff = dayjs().subtract(days, "day").format("YYYY-MM-DD");
  const result = await db.runAsync(
    `DELETE FROM local_sync_queue
     WHERE owner_id = ?
       AND sync_status = 'SYNCED'
       AND entry_date < ?`,
    getActiveOwnerId(),
    cutoff,
  );
  return result.changes ?? 0;
}
