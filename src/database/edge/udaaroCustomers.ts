import type { SQLiteDatabase } from "expo-sqlite";

import { getDatabase } from "@/database/sqlite";
import { mapCamelCase } from "@/database/helpers";
import { getActiveOwnerId } from "@/database/ownership";
import { generateUuid } from "@/shared/utils/uuid";

import type { LocalUdaaroCustomer } from "./types";

type CustomerRow = {
  id: string;
  full_name: string;
  phone_number: string | null;
  address: string | null;
  created_at: string;
};

export type CreateCustomerInput = {
  fullName: string;
  phoneNumber?: string | null;
  address?: string | null;
};

export async function createCustomer(
  input: CreateCustomerInput,
  database?: SQLiteDatabase,
  ownerId = getActiveOwnerId(),
): Promise<string> {
  const db = database ?? getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  const id = generateUuid();
  await db.runAsync(
    `INSERT INTO local_udaaro_customers (owner_id, id, full_name, phone_number, address)
     VALUES (?, ?, ?, ?, ?)`,
    ownerId,
    id,
    input.fullName,
    input.phoneNumber ?? null,
    input.address ?? null,
  );
  return id;
}

/**
 * Finds a customer by name (case-insensitive) or creates one. Used by the
 * udharo screen and by credit sales, so both paths share a single customer
 * identity instead of duplicating names.
 */
export async function findOrCreateCustomer(
  input: CreateCustomerInput,
  database?: SQLiteDatabase,
  ownerId = getActiveOwnerId(),
): Promise<string> {
  const db = database ?? getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  const existing = await db.getFirstAsync<{ id: string }>(
    `SELECT id FROM local_udaaro_customers
     WHERE owner_id = ? AND full_name = ? COLLATE NOCASE
     ORDER BY created_at ASC, id ASC
     LIMIT 1`,
    ownerId,
    input.fullName.trim(),
  );

  if (existing) {
    if (input.phoneNumber) {
      await db.runAsync(
        "UPDATE local_udaaro_customers SET phone_number = ? WHERE id = ? AND owner_id = ?",
        input.phoneNumber,
        existing.id,
        ownerId,
      );
    }
    return existing.id;
  }

  return createCustomer(
    { ...input, fullName: input.fullName.trim() },
    db,
    ownerId,
  );
}

export async function fetchCustomers(): Promise<LocalUdaaroCustomer[]> {
  const db = getDatabase();
  if (!db) return [];

  const rows = await db.getAllAsync<CustomerRow>(
    `SELECT * FROM local_udaaro_customers
     WHERE owner_id = ?
     ORDER BY full_name COLLATE NOCASE ASC`,
    getActiveOwnerId(),
  );

  return rows.map((row) =>
    mapCamelCase<LocalUdaaroCustomer>(row as unknown as Record<string, unknown>),
  );
}

export async function fetchCustomerById(
  id: string,
): Promise<LocalUdaaroCustomer | null> {
  const db = getDatabase();
  if (!db) return null;

  const row = await db.getFirstAsync<CustomerRow>(
    "SELECT * FROM local_udaaro_customers WHERE id = ? AND owner_id = ?",
    id,
    getActiveOwnerId(),
  );
  if (!row) return null;

  return mapCamelCase<LocalUdaaroCustomer>(
    row as unknown as Record<string, unknown>,
  );
}

export async function updateCustomer(
  id: string,
  input: Partial<CreateCustomerInput>,
): Promise<void> {
  const db = getDatabase();
  if (!db) return;

  // Only assign the fields that were actually provided. An omitted field
  // keeps its stored value; an explicit `null` still clears it.
  const assignments: string[] = [];
  const params: (string | null)[] = [];

  if (input.fullName !== undefined) {
    assignments.push("full_name = ?");
    params.push(input.fullName);
  }
  if (input.phoneNumber !== undefined) {
    assignments.push("phone_number = ?");
    params.push(input.phoneNumber);
  }
  if (input.address !== undefined) {
    assignments.push("address = ?");
    params.push(input.address);
  }

  if (assignments.length === 0) return;

  params.push(id, getActiveOwnerId());
  await db.runAsync(
    `UPDATE local_udaaro_customers
     SET ${assignments.join(", ")}
     WHERE id = ? AND owner_id = ?`,
    ...params,
  );
}

export async function deleteCustomer(id: string): Promise<void> {
  const db = getDatabase();
  if (!db) return;

  await db.runAsync(
    "DELETE FROM local_udaaro_customers WHERE id = ? AND owner_id = ?",
    id,
    getActiveOwnerId(),
  );
}
