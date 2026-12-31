import {
  fetchBatchRowById,
  fetchBatchSoldQuantity,
  runStockIn,
} from "@/database/batches";
import { withExclusiveTransaction } from "@/database/helpers";
import { getActiveOwnerId } from "@/database/ownership";
import { getDatabase } from "@/database/sqlite";

import type {
  CreatePurchaseEntryInput,
  PurchaseEntry,
} from "../types";

type PurchaseRow = {
  id: number;
  product: string;
  product_id: number | null;
  batch_id: number | null;
  delivery_id: number | null;
  post_sale_quantity_corrections: number;
  quantity: number;
  price: number;
  amount: number;
  purchased_at: string;
  bs_date: string | null;
};

export async function fetchPurchaseEntries(): Promise<PurchaseEntry[]> {
  const db = getDatabase();
  if (!db) return [];

  const rows = await db.getAllAsync<PurchaseRow>(
    `SELECT id, product, product_id, batch_id, delivery_id,
            post_sale_quantity_corrections, quantity, price, amount,
            purchased_at, bs_date
     FROM purchase_entries
     WHERE owner_id = ?
     ORDER BY purchased_at DESC, id DESC
     LIMIT 10`,
    getActiveOwnerId(),
  );

  return rows.map((row) => ({
    id: row.id,
    product: row.product,
    productId: row.product_id,
    batchId: row.batch_id,
    deliveryId: row.delivery_id,
    postSaleQuantityCorrections: row.post_sale_quantity_corrections,
    quantity: row.quantity,
    price: row.price,
    amount: row.amount,
    purchasedAt: row.purchased_at,
    bsDate: row.bs_date,
  }));
}

/**
 * Compatibility entry point for the old single-row Buy form. New stock comes
 * through `submitStockIn`, which runs the same batch-matching transaction
 * across all rows of a delivery.
 */
export async function createPurchaseEntry(
  input: CreatePurchaseEntryInput,
): Promise<void> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");
  const ownerId = getActiveOwnerId();

  let category: string | null = null;
  let sellingPrice = input.price;
  if (input.productId != null) {
    const product = await db.getFirstAsync<{
      id: number;
      category: string | null;
      price: number;
    }>(
      "SELECT id, category, price FROM products WHERE id = ? AND owner_id = ?",
      input.productId,
      ownerId,
    );
    if (!product) {
      throw new Error(`"${input.product}" is no longer in inventory`);
    }
    category = product.category;
    if (product.price > 0) sellingPrice = product.price;
  }

  await runStockIn(
    db,
    {
      supplier: null,
      rows: [
        {
          name: input.product,
          category,
          quantity: input.quantity,
          costPrice: input.price,
          sellingPrice,
          updateExistingSellingPrice: false,
        },
      ],
    },
    ownerId,
  );
}

export async function deletePurchaseEntry(id: number): Promise<void> {
  const db = getDatabase();
  if (!db) return;
  const ownerId = getActiveOwnerId();

  await withExclusiveTransaction(db, async (txn) => {
    const row = await txn.getFirstAsync<{
      product_id: number | null;
      batch_id: number | null;
      delivery_id: number | null;
      quantity: number;
    }>(
      `SELECT product_id, batch_id, delivery_id, quantity
       FROM purchase_entries
       WHERE id = ? AND owner_id = ?`,
      id,
      ownerId,
    );
    if (!row) return;

    if (row.batch_id != null) {
      const batch = await fetchBatchRowById(txn, row.batch_id, ownerId);
      if (!batch) {
        throw new Error("Batch not found");
      }
      if (batch.first_sale_at !== null) {
        throw new Error(
          "Cannot delete a purchase after the batch has sales. Use a quantity correction instead.",
        );
      }

      const sold = await fetchBatchSoldQuantity(txn, row.batch_id, ownerId);
      const nextReceived = batch.received_quantity - row.quantity;
      const nextCurrent = batch.current_quantity - row.quantity;
      const floor = sold + batch.removed_quantity;

      if (nextReceived < floor || nextCurrent < 0) {
        throw new Error(
          "Cannot delete purchase because some stock has already been sold or removed",
        );
      }

      await txn.runAsync(
        "DELETE FROM purchase_entries WHERE id = ? AND owner_id = ?",
        id,
        ownerId,
      );

      const remainingPurchases = await txn.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) AS count
         FROM purchase_entries
         WHERE owner_id = ? AND batch_id = ?`,
        ownerId,
        row.batch_id,
      );
      const auditCount = await txn.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) AS count
         FROM batch_audit_log
         WHERE owner_id = ? AND batch_id = ?`,
        ownerId,
        row.batch_id,
      );

      const deleteEmptyBatch =
        nextReceived === 0 &&
        nextCurrent === 0 &&
        batch.removed_quantity === 0 &&
        sold === 0 &&
        (remainingPurchases?.count ?? 0) === 0 &&
        (auditCount?.count ?? 0) === 0;

      if (deleteEmptyBatch) {
        await txn.runAsync(
          "DELETE FROM stock_batches WHERE id = ? AND owner_id = ?",
          row.batch_id,
          ownerId,
        );
      } else {
        await txn.runAsync(
          `UPDATE stock_batches
           SET received_quantity = ?,
               current_quantity = ?,
               updated_at = datetime('now')
           WHERE id = ? AND owner_id = ?`,
          nextReceived,
          nextCurrent,
          row.batch_id,
          ownerId,
        );
      }

      if (row.product_id != null) {
        await txn.runAsync(
          `UPDATE products
           SET stock_quantity = COALESCE((
                 SELECT SUM(current_quantity)
                 FROM stock_batches
                 WHERE product_id = products.id AND owner_id = products.owner_id
               ), 0),
               updated_at = datetime('now')
           WHERE id = ? AND owner_id = ?`,
          row.product_id,
          ownerId,
        );
      }
    } else {
      // Clean v10 rows always belong to a batch. Keep a safe fallback for
      // manually inserted rows: stock is batch-driven, so just remove the row.
      await txn.runAsync(
        "DELETE FROM purchase_entries WHERE id = ? AND owner_id = ?",
        id,
        ownerId,
      );
    }

    if (row.delivery_id != null) {
      const remaining = await txn.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) AS count
         FROM purchase_entries
         WHERE owner_id = ? AND delivery_id = ?`,
        ownerId,
        row.delivery_id,
      );
      if ((remaining?.count ?? 0) === 0) {
        await txn.runAsync(
          "DELETE FROM stock_deliveries WHERE id = ? AND owner_id = ?",
          row.delivery_id,
          ownerId,
        );
      }
    }
  });
}

export async function fetchPurchaseSummary(): Promise<{
  totalAmount: number;
  totalQuantity: number;
  entryCount: number;
}> {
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
     FROM purchase_entries
     WHERE owner_id = ?`,
    getActiveOwnerId(),
  );

  return {
    totalAmount: row?.totalAmount ?? 0,
    totalQuantity: row?.totalQuantity ?? 0,
    entryCount: row?.entryCount ?? 0,
  };
}
