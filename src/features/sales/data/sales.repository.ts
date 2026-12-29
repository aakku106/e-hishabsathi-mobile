import dayjs from "dayjs";

import { getDatabase } from "@/database/sqlite";
import { mapCamelCase, withExclusiveTransaction } from "@/database/helpers";
import { getActiveOwnerId } from "@/database/ownership";
import {
  ENTITY_TYPE,
  createLedgerEntry,
  enqueueRecord,
  findOrCreateCustomer,
} from "@/database/edge";
import {
  applyStockDelta,
  findOrCreateProduct,
  findProductIdByName,
} from "@/database/products";
import {
  formatLocalDate,
  toBsDate,
  toSqliteTimestamp,
} from "@/shared/utils/date";
import { generateUuid } from "@/shared/utils/uuid";

import type {
  CreateSalesBatchInput,
  CreateSalesEntryInput,
  SalesEntry,
  SalesSummary,
} from "../types";

type SalesRow = {
  id: number;
  product: string;
  product_id: number | null;
  quantity: number;
  price: number;
  amount: number;
  customer: string | null;
  cost_price: number | null;
  extra_detail: string | null;
  extra_value: string | null;
  color: string | null;
  client_batch_id: string | null;
  sold_at: string;
  bs_date: string | null;
};

export async function fetchSalesEntries(): Promise<SalesEntry[]> {
  const db = getDatabase();
  if (!db) return [];

  const rows = await db.getAllAsync<SalesRow>(
    `SELECT id, product, product_id, quantity, price, amount, customer, cost_price,
            extra_detail, extra_value, color, client_batch_id, sold_at, bs_date
     FROM sales_entries
     WHERE owner_id = ?
     ORDER BY sold_at DESC, id DESC
     LIMIT 100`,
    getActiveOwnerId(),
  );

  return rows.map((row) =>
    mapCamelCase<SalesEntry>(row as unknown as Record<string, unknown>),
  );
}

/**
 * Records one or more sale lines as a single checkout.
 *
 * Every line is linked to an inventory product and decrements its stock. When
 * `paymentType` is `udharo`, the checkout also creates one receivable for the
 * customer (and the matching ledger credit) for the batch total, so a credit
 * sale moves inventory and udharo together.
 */
export async function createSalesBatch(
  input: CreateSalesBatchInput,
): Promise<void> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");
  if (input.items.length === 0) return;

  const customerName = input.customer?.trim() || null;
  if (input.paymentType === "udharo" && !customerName) {
    throw new Error("Customer name is required for an udharo sale");
  }

  const batchId = generateUuid();
  const now = dayjs();
  const entryDate = formatLocalDate(now.toDate());
  const bsDate = toBsDate(entryDate);
  const soldAt = toSqliteTimestamp(now);

  const ownerId = getActiveOwnerId();
  await withExclusiveTransaction(db, async (txn) => {
    let batchTotal = 0;

    for (const item of input.items) {
      // Resolve the inventory row first so the sale can move its stock and
      // inherit the cost price that profit is calculated from.
      let productId = item.productId;

      // The Sales page setting can forbid selling anything that isn't already
      // in inventory, in which case an unknown name aborts the batch.
      if (productId == null && input.requireInventory) {
        productId = await findProductIdByName(txn, item.product, ownerId);
        if (productId == null) {
          throw new Error(`"${item.product}" is not in inventory`);
        }
      }

      if (productId == null) {
        productId = await findOrCreateProduct(
          txn,
          item.product,
          { price: item.price },
          ownerId,
        );
      }

      const product = await txn.getFirstAsync<{ cost_price: number | null }>(
        "SELECT cost_price FROM products WHERE id = ? AND owner_id = ?",
        productId,
        ownerId,
      );
      if (product == null) {
        // The exclusive connection runs without foreign-key enforcement, so a
        // stale productId would otherwise commit a sale that moves no stock.
        throw new Error(`"${item.product}" is no longer in inventory`);
      }
      const costPrice = item.costPrice ?? product.cost_price ?? null;
      const clientUuid = generateUuid();

      await txn.runAsync(
        `INSERT INTO sales_entries (owner_id, product, product_id, quantity, price, amount, customer, cost_price, extra_detail, extra_value, color, client_uuid, client_batch_id, sold_at, bs_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ownerId,
        item.product,
        productId,
        item.quantity,
        item.price,
        item.amount,
        customerName,
        costPrice,
        item.extraDetail ?? null,
        item.extraValue ?? null,
        item.color ?? null,
        clientUuid,
        batchId,
        soldAt,
        bsDate,
      );

      await applyStockDelta(txn, productId, -item.quantity, ownerId);

      await enqueueRecord(
        {
          clientEntryId: clientUuid,
          entityType: ENTITY_TYPE.BATCH_SALE_ITEM,
          payloadJson: JSON.stringify({
            product: item.product,
            productId,
            quantity: item.quantity,
            price: item.price,
            amount: item.amount,
            customer: customerName,
            costPrice,
            extraDetail: item.extraDetail ?? null,
            extraValue: item.extraValue ?? null,
            color: item.color ?? null,
            clientBatchId: batchId,
          }),
          entryDate,
        },
        txn,
        ownerId,
      );

      batchTotal += item.amount;
    }

    if (input.paymentType === "udharo" && customerName) {
      const customerId = await findOrCreateCustomer(
        { fullName: customerName },
        txn,
        ownerId,
      );

      const receivable = await txn.runAsync(
        `INSERT INTO udharo_entries (owner_id, name, amount, due_date, status, customer_id, client_batch_id, created_at)
         VALUES (?, ?, ?, ?, 'on_track', ?, ?, ?)`,
        ownerId,
        customerName,
        batchTotal,
        input.dueDate ?? null,
        customerId,
        batchId,
        soldAt,
      );

      await createLedgerEntry(
        {
          customerId,
          transactionType: "CREDIT_GIVEN",
          amount: batchTotal,
          transactionDate: entryDate,
          udharoEntryId: receivable.lastInsertRowId,
        },
        txn,
        ownerId,
      );
    }
  });
}

export async function createSalesEntry(
  input: CreateSalesEntryInput,
): Promise<void> {
  await createSalesBatch({ items: [input] });
}

export async function deleteSalesEntry(id: number): Promise<void> {
  const db = getDatabase();
  if (!db) return;

  const ownerId = getActiveOwnerId();
  await db.withTransactionAsync(async () => {
    const row = await db.getFirstAsync<{
      product_id: number | null;
      quantity: number;
    }>(
      "SELECT product_id, quantity FROM sales_entries WHERE id = ? AND owner_id = ?",
      id,
      ownerId,
    );

    await db.runAsync(
      "DELETE FROM sales_entries WHERE id = ? AND owner_id = ?",
      id,
      ownerId,
    );

    // Removing a sale puts the goods back on the shelf.
    if (row?.product_id) {
      await applyStockDelta(db, row.product_id, row.quantity, ownerId);
    }
  });
}

export async function fetchSalesSummary(): Promise<SalesSummary> {
  const db = getDatabase();
  if (!db) {
    return { totalAmount: 0, totalQuantity: 0, entryCount: 0 };
  }

  const row = await db.getFirstAsync<{
    totalAmount: number;
    totalQuantity: number;
    entryCount: number;
  }>(
    `SELECT COALESCE(SUM(amount), 0) as totalAmount,
            COALESCE(SUM(quantity), 0) as totalQuantity,
            COUNT(*) as entryCount
     FROM sales_entries
     WHERE owner_id = ?`,
    getActiveOwnerId(),
  );

  return {
    totalAmount: row?.totalAmount ?? 0,
    totalQuantity: row?.totalQuantity ?? 0,
    entryCount: row?.entryCount ?? 0,
  };
}