import dayjs from "dayjs";

import {
  fetchBatchRowById,
  type BatchRow,
} from "@/database/batches";
import { withExclusiveTransaction } from "@/database/helpers";
import { getActiveOwnerId } from "@/database/ownership";
import { recalculateProductStock } from "@/database/products";
import { getDatabase } from "@/database/sqlite";
import {
  ENTITY_TYPE,
  createLedgerEntry,
  enqueueRecord,
  findOrCreateCustomer,
} from "@/database/edge";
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
  batch_id: number | null;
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
  category: string | null;
};

export async function fetchSalesEntries(): Promise<SalesEntry[]> {
  const db = getDatabase();
  if (!db) return [];

  const rows = await db.getAllAsync<SalesRow>(
    `SELECT s.id, s.product, s.product_id, s.batch_id, s.quantity, s.price,
            s.amount, s.customer, s.cost_price, s.extra_detail, s.extra_value,
            s.color, s.client_batch_id, s.sold_at, s.bs_date,
            COALESCE(b.category, p.category) AS category
     FROM sales_entries s
     LEFT JOIN stock_batches b
       ON b.id = s.batch_id AND b.owner_id = s.owner_id
     LEFT JOIN products p
       ON p.id = s.product_id AND p.owner_id = s.owner_id
     WHERE s.owner_id = ?
     ORDER BY s.sold_at DESC, s.id DESC
     LIMIT 10`,
    getActiveOwnerId(),
  );

  return rows.map((row) => ({
    id: row.id,
    product: row.product,
    productId: row.product_id,
    batchId: row.batch_id,
    category: row.category,
    quantity: row.quantity,
    price: row.price,
    amount: row.amount,
    customer: row.customer,
    costPrice: row.cost_price,
    extraDetail: row.extra_detail,
    extraValue: row.extra_value,
    color: row.color,
    clientBatchId: row.client_batch_id,
    soldAt: row.sold_at,
    bsDate: row.bs_date,
  }));
}

async function findOldestInStockBatchForProduct(
  txn: import("expo-sqlite").SQLiteDatabase,
  productId: number,
  ownerId: string,
): Promise<BatchRow | null> {
  const row = await txn.getFirstAsync<BatchRow>(
    `SELECT *
     FROM stock_batches
     WHERE owner_id = ? AND product_id = ? AND current_quantity > 0
     ORDER BY created_at ASC, id ASC
     LIMIT 1`,
    ownerId,
    productId,
  );
  return row ?? null;
}



async function nameHasStock(
  txn: import("expo-sqlite").SQLiteDatabase,
  name: string,
  ownerId: string,
): Promise<boolean> {
  const row = await txn.getFirstAsync<{ found: number }>(
    `SELECT 1 AS found
     FROM stock_batches
     WHERE owner_id = ?
       AND lower(trim(name)) = lower(trim(?))
       AND current_quantity > 0
     LIMIT 1`,
    ownerId,
    name,
  );
  return !!row;
}

/**
 * Records one or more sale lines as a single checkout.
 *
 * A line sold from a batch identifies it by `batchId`, which the sales picker
 * and voice entry resolve by ID. Legacy product-based callers are resolved to
 * that product's oldest in-stock batch for compatibility. Free-text lines
 * (when inventory is not required) never create a product or batch, are
 * rejected when the typed name has stock, and store a null cost (profit treats
 * unknown cost as zero).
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

  const batchUuid = generateUuid();
  const now = dayjs();
  const entryDate = formatLocalDate(now.toDate());
  const bsDate = toBsDate(entryDate);
  const soldAt = toSqliteTimestamp(now);

  const ownerId = getActiveOwnerId();
  await withExclusiveTransaction(db, async (txn) => {
    let batchTotal = 0;
    const affectedProductIds = new Set<number>();

    for (const item of input.items) {
      const quantity = Number(item.quantity);
      if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new Error("Quantity must be greater than zero");
      }
      const requestedProduct = item.product.trim();
      if (!requestedProduct) {
        throw new Error("Product name is required");
      }

      let batch: BatchRow | null = null;

      if (item.batchId != null) {
        batch = await fetchBatchRowById(txn, item.batchId, ownerId);
        if (!batch) {
          throw new Error(`"${requestedProduct}" is no longer in inventory`);
        }
        if (batch.current_quantity < quantity) {
          throw new Error(
            `Only ${batch.current_quantity} in stock for "${batch.name}"`,
          );
        }
      } else if (item.productId != null) {
        const product = await txn.getFirstAsync<{
          id: number;
        }>(
          "SELECT id FROM products WHERE id = ? AND owner_id = ?",
          item.productId,
          ownerId,
        );
        if (!product) {
          throw new Error(`"${requestedProduct}" is no longer in inventory`);
        }
        batch = await findOldestInStockBatchForProduct(
          txn,
          item.productId,
          ownerId,
        );
        if (!batch) {
          if (input.requireInventory) {
            throw new Error(`"${requestedProduct}" is not in inventory`);
          }
          if (await nameHasStock(txn, requestedProduct, ownerId)) {
            throw new Error(
              `"${requestedProduct}" has stock; choose its batch instead of a free-text sale`,
            );
          }
        }
      } else if (input.requireInventory) {
        throw new Error(`"${requestedProduct}" is not in inventory`);
      } else if (await nameHasStock(txn, requestedProduct, ownerId)) {
        throw new Error(
          `"${requestedProduct}" has stock; choose its batch instead of a free-text sale`,
        );
      }

      const clientUuid = generateUuid();
      let storedProduct = requestedProduct;
      let storedProductId: number | null = null;
      let storedBatchId: number | null = null;
      let costPrice: number | null = null;

      if (batch) {
        if (batch.current_quantity < quantity) {
          throw new Error(
            `Only ${batch.current_quantity} in stock for "${batch.name}"`,
          );
        }

        const update = await txn.runAsync(
          `UPDATE stock_batches
           SET current_quantity = current_quantity - ?,
               first_sale_at = COALESCE(first_sale_at, ?),
               updated_at = datetime('now')
           WHERE id = ? AND owner_id = ? AND current_quantity >= ?`,
          quantity,
          soldAt,
          batch.id,
          ownerId,
          quantity,
        );
        if ((update.changes ?? 0) === 0) {
          throw new Error(
            `Only ${batch.current_quantity} in stock for "${batch.name}"`,
          );
        }

        storedProduct = batch.name;
        storedProductId = batch.product_id;
        storedBatchId = batch.id;
        costPrice = batch.cost_price;
        affectedProductIds.add(batch.product_id);
      }

      await txn.runAsync(
        `INSERT INTO sales_entries (
           owner_id, product, product_id, batch_id, quantity, price, amount,
           customer, cost_price, extra_detail, extra_value, color, client_uuid,
           client_batch_id, sold_at, bs_date
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ownerId,
        storedProduct,
        storedProductId,
        storedBatchId,
        quantity,
        item.price,
        item.amount,
        customerName,
        costPrice,
        item.extraDetail ?? null,
        item.extraValue ?? null,
        item.color ?? null,
        clientUuid,
        batchUuid,
        soldAt,
        bsDate,
      );

      await enqueueRecord(
        {
          clientEntryId: clientUuid,
          entityType: ENTITY_TYPE.BATCH_SALE_ITEM,
          payloadJson: JSON.stringify({
            product: storedProduct,
            productId: storedProductId,
            quantity,
            price: item.price,
            amount: item.amount,
            customer: customerName,
            costPrice,
            extraDetail: item.extraDetail ?? null,
            extraValue: item.extraValue ?? null,
            color: item.color ?? null,
            clientBatchId: batchUuid,
          }),
          entryDate,
        },
        txn,
        ownerId,
      );

      batchTotal += item.amount;
    }

    for (const productId of affectedProductIds) {
      await recalculateProductStock(txn, productId, ownerId);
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
        batchUuid,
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
  await withExclusiveTransaction(db, async (txn) => {
    const row = await txn.getFirstAsync<{
      product_id: number | null;
      batch_id: number | null;
      quantity: number;
    }>(
      `SELECT product_id, batch_id, quantity
       FROM sales_entries
       WHERE id = ? AND owner_id = ?`,
      id,
      ownerId,
    );
    if (!row) return;

    await txn.runAsync(
      "DELETE FROM sales_entries WHERE id = ? AND owner_id = ?",
      id,
      ownerId,
    );

    if (row.batch_id != null) {
      const batch = await fetchBatchRowById(txn, row.batch_id, ownerId);
      if (batch) {
        // Restoring stock must not clear first_sale_at or correction counts:
        // deleting a sale does not reset the post-sale correction rules.
        await txn.runAsync(
          `UPDATE stock_batches
           SET current_quantity = current_quantity + ?,
               updated_at = datetime('now')
           WHERE id = ? AND owner_id = ?`,
          row.quantity,
          batch.id,
          ownerId,
        );
        await recalculateProductStock(txn, batch.product_id, ownerId);
      }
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
