import dayjs from "dayjs";

import { getDatabase } from "@/database/sqlite";
import { mapCamelCase } from "@/database/helpers";
import { getActiveOwnerId } from "@/database/ownership";
import { createLedgerEntry, findOrCreateCustomer } from "@/database/edge";
import { formatLocalDate, toSqliteTimestamp } from "@/shared/utils/date";

import type {
  CreateUdharoEntryInput,
  UdharoEntry,
  UdharoStatus,
  UdharoSummary,
} from "../types";

type UdharoRow = {
  id: number;
  name: string;
  amount: number;
  due_date: string | null;
  status: string;
  customer_id: string | null;
  phone_number: string | null;
  created_at: string;
};

function toStatus(value: string): UdharoStatus {
  if (value === "overdue" || value === "paid") return value;
  return "on_track";
}

/**
 * Single definition of an entry's effective status, shared by the list query
 * and the summary aggregate so the badge and the counts cannot disagree.
 *
 * A stored `paid` is authoritative. Otherwise overdue is derived from the
 * date-only `due_date` compared with the local date: `<` (not `<=`) keeps an
 * entry due today on track, and paid entries are never overdue.
 */
const EFFECTIVE_STATUS_SQL = `CASE
    WHEN status = 'paid' THEN 'paid'
    WHEN due_date IS NOT NULL AND due_date < date('now', 'localtime') THEN 'overdue'
    ELSE 'on_track'
  END`;

export async function fetchUdharoEntries(): Promise<UdharoEntry[]> {
  const db = getDatabase();
  if (!db) return [];

  const rows = await db.getAllAsync<UdharoRow>(
    `SELECT u.id, u.name, u.amount, u.due_date,
            ${EFFECTIVE_STATUS_SQL} AS status,
            u.customer_id, u.created_at,
            c.phone_number
     FROM udharo_entries u
     LEFT JOIN local_udaaro_customers c
       ON c.id = u.customer_id AND c.owner_id = u.owner_id
     WHERE u.owner_id = ?
     ORDER BY u.created_at DESC, u.id DESC LIMIT 100`,
    getActiveOwnerId(),
  );

  return rows.map((row) => {
    const entry = mapCamelCase<Omit<UdharoEntry, "status">>(
      row as unknown as Record<string, unknown>,
    );
    return { ...entry, status: toStatus(row.status) };
  });
}

export async function createUdharoEntry(
  input: CreateUdharoEntryInput,
): Promise<void> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  const now = dayjs();
  const entryDate = formatLocalDate(now.toDate());
  const createdAt = toSqliteTimestamp(now);

  const ownerId = getActiveOwnerId();
  await db.withTransactionAsync(async () => {
    // One customer row per name, shared with credit sales.
    const customerId = await findOrCreateCustomer(
      {
        fullName: input.name,
        phoneNumber: input.phoneNumber ?? null,
      },
      db,
      ownerId,
    );

    const entry = await db.runAsync(
      `INSERT INTO udharo_entries (owner_id, name, amount, due_date, status, customer_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ownerId,
      input.name,
      input.amount,
      input.dueDate ?? null,
      input.status ?? "on_track",
      customerId,
      createdAt,
    );

    await createLedgerEntry(
      {
        customerId,
        transactionType: "CREDIT_GIVEN",
        amount: input.amount,
        transactionDate: entryDate,
        udharoEntryId: entry.lastInsertRowId,
      },
      db,
      ownerId,
    );

    if (input.status === "paid") {
      await createLedgerEntry(
        {
          customerId,
          transactionType: "PAYMENT_RECEIVED",
          amount: input.amount,
          transactionDate: entryDate,
          udharoEntryId: entry.lastInsertRowId,
        },
        db,
        ownerId,
      );
    }
  });
}

export async function deleteUdharoEntry(id: number): Promise<void> {
  const db = getDatabase();
  if (!db) return;

  const ownerId = getActiveOwnerId();
  await db.withTransactionAsync(async () => {
    // The ledger rows belong to this entry, so they go with it.
    await db.runAsync(
      "DELETE FROM local_udaaro_ledger WHERE owner_id = ? AND udharo_entry_id = ?",
      ownerId,
      id,
    );
    await db.runAsync(
      "DELETE FROM udharo_entries WHERE owner_id = ? AND id = ?",
      ownerId,
      id,
    );
  });
}

export async function fetchUdharoSummary(): Promise<UdharoSummary> {
  const db = getDatabase();
  if (!db) {
    return { totalAmount: 0, entryCount: 0, overdueCount: 0 };
  }

  const row = await db.getFirstAsync<{
    totalAmount: number;
    entryCount: number;
    overdueCount: number;
  }>(
    `SELECT
       COALESCE(
         SUM(CASE WHEN ${EFFECTIVE_STATUS_SQL} = 'paid' THEN 0 ELSE amount END),
         0
       ) as totalAmount,
       COUNT(*) as entryCount,
       COALESCE(
         SUM(CASE WHEN ${EFFECTIVE_STATUS_SQL} = 'overdue' THEN 1 ELSE 0 END),
         0
       ) as overdueCount
     FROM udharo_entries
     WHERE owner_id = ?`,
    getActiveOwnerId(),
  );

  return {
    totalAmount: row?.totalAmount ?? 0,
    entryCount: row?.entryCount ?? 0,
    overdueCount: row?.overdueCount ?? 0,
  };
}