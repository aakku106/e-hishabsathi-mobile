import {
  correctBatch as runCorrectBatch,
  fetchBatchAuditEntries,
  fetchBatchRowById,
  fetchBatchSoldQuantity,
  mapBatchRow,
  previewStockInMatches,
  removeStockFromBatch,
  runStockIn,
  setBatchSellingPrice,
  type BatchCorrectionInput,
  type BatchRow,
  type StockInInput,
  type StockInPreviewRow,
  type StockRemovalInput,
} from "@/database/batches";
import { getActiveOwnerId } from "@/database/ownership";
import { getDatabase } from "@/database/sqlite";

import type {
  Batch,
  BatchAuditEntry,
  BatchHistory,
  StockDelivery,
  StockDeliveryItem,
} from "../types";

type PurchaseItemRow = {
  id: number;
  product: string;
  category: string | null;
  product_id: number | null;
  batch_id: number | null;
  delivery_id: number | null;
  supplier: string | null;
  post_sale_quantity_corrections: number;
  quantity: number;
  price: number;
  amount: number;
  purchased_at: string;
  bs_date: string | null;
};

function mapDeliveryItem(row: PurchaseItemRow): StockDeliveryItem {
  return {
    id: row.id,
    product: row.product,
    category: row.category,
    productId: row.product_id,
    batchId: row.batch_id,
    deliveryId: row.delivery_id,
    supplier: row.supplier,
    postSaleQuantityCorrections: row.post_sale_quantity_corrections,
    quantity: row.quantity,
    price: row.price,
    amount: row.amount,
    purchasedAt: row.purchased_at,
    bsDate: row.bs_date,
  };
}

export async function previewStockIn(
  input: StockInInput,
): Promise<StockInPreviewRow[]> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");
  return previewStockInMatches(db, input, getActiveOwnerId());
}

export async function submitStockIn(input: StockInInput): Promise<{
  deliveryId: number;
  batchIds: number[];
  purchaseIds: number[];
}> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");
  return runStockIn(db, input, getActiveOwnerId());
}

export async function fetchBatchesForProduct(
  productId?: number,
): Promise<Batch[]> {
  const db = getDatabase();
  if (!db) return [];
  const ownerId = getActiveOwnerId();
  const rows =
    productId === undefined ?
      await db.getAllAsync<BatchRow>(
        `SELECT *
         FROM stock_batches
         WHERE owner_id = ?
         ORDER BY name COLLATE NOCASE ASC, created_at ASC, id ASC`,
        ownerId,
      )
    : await db.getAllAsync<BatchRow>(
        `SELECT *
         FROM stock_batches
         WHERE owner_id = ? AND product_id = ?
         ORDER BY created_at ASC, id ASC`,
        ownerId,
        productId,
      );
  return rows.map(mapBatchRow);
}

export async function fetchInStockBatches(): Promise<Batch[]> {
  const db = getDatabase();
  if (!db) return [];
  const rows = await db.getAllAsync<BatchRow>(
    `SELECT *
     FROM stock_batches
     WHERE owner_id = ? AND current_quantity > 0
     ORDER BY name COLLATE NOCASE ASC, created_at ASC, id ASC`,
    getActiveOwnerId(),
  );
  return rows.map(mapBatchRow);
}

export async function updateBatchSellingPrice(
  batchId: number,
  sellingPrice: number,
): Promise<void> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");
  await setBatchSellingPrice(
    db,
    batchId,
    sellingPrice,
    getActiveOwnerId(),
  );
}

export async function correctBatch(
  batchId: number,
  input: BatchCorrectionInput,
): Promise<void> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");
  await runCorrectBatch(db, batchId, input, getActiveOwnerId());
}

export async function removeStock(
  batchId: number,
  input: StockRemovalInput,
): Promise<void> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");
  await removeStockFromBatch(db, batchId, input, getActiveOwnerId());
}

export async function fetchBatchHistory(
  batchId: number,
): Promise<BatchHistory | null> {
  const db = getDatabase();
  if (!db) return null;
  const ownerId = getActiveOwnerId();
  const row = await fetchBatchRowById(db, batchId, ownerId);
  if (!row) return null;

  const soldQuantity = await fetchBatchSoldQuantity(db, batchId, ownerId);
  const purchases = await db.getAllAsync<PurchaseItemRow>(
    `SELECT p.id, p.product, b.category AS category, p.product_id, p.batch_id,
            p.delivery_id, d.supplier AS supplier, p.post_sale_quantity_corrections,
            p.quantity, p.price, p.amount, p.purchased_at, p.bs_date
     FROM purchase_entries p
     LEFT JOIN stock_batches b ON b.id = p.batch_id AND b.owner_id = p.owner_id
     LEFT JOIN stock_deliveries d
       ON d.id = p.delivery_id AND d.owner_id = p.owner_id
     WHERE p.owner_id = ? AND p.batch_id = ?
     ORDER BY p.purchased_at DESC, p.id DESC`,
    ownerId,
    batchId,
  );
  const audit = await fetchBatchAuditEntries(db, batchId, ownerId);

  return {
    batch: mapBatchRow(row),
    soldQuantity,
    purchases: purchases.map(mapDeliveryItem),
    audit,
  };
}

export async function fetchBatchAuditLog(
  batchId: number,
): Promise<BatchAuditEntry[]> {
  const db = getDatabase();
  if (!db) return [];
  return fetchBatchAuditEntries(db, batchId, getActiveOwnerId());
}

export async function fetchStockDeliveries(
  limit = 10,
): Promise<StockDelivery[]> {
  const db = getDatabase();
  if (!db) return [];
  const ownerId = getActiveOwnerId();
  const deliveries = await db.getAllAsync<{
    id: number;
    supplier: string | null;
    purchased_at: string;
    bs_date: string | null;
    created_at: string;
  }>(
    `SELECT id, supplier, purchased_at, bs_date, created_at
     FROM stock_deliveries
     WHERE owner_id = ?
     ORDER BY purchased_at DESC, id DESC
     LIMIT ?`,
    ownerId,
    limit,
  );

  if (deliveries.length === 0) return [];

  const items = await db.getAllAsync<PurchaseItemRow>(
    `SELECT p.id, p.product, b.category AS category, p.product_id, p.batch_id,
            p.delivery_id, d.supplier AS supplier, p.post_sale_quantity_corrections,
            p.quantity, p.price, p.amount, p.purchased_at, p.bs_date
     FROM purchase_entries p
     JOIN stock_deliveries d ON d.id = p.delivery_id AND d.owner_id = p.owner_id
     LEFT JOIN stock_batches b ON b.id = p.batch_id AND b.owner_id = p.owner_id
     WHERE p.owner_id = ?
       AND p.delivery_id IN (${deliveries.map(() => "?").join(", ")})
     ORDER BY p.id ASC`,
    ownerId,
    ...deliveries.map((delivery) => delivery.id),
  );

  const itemsByDelivery = new Map<number, StockDeliveryItem[]>();
  for (const item of items) {
    const deliveryId = item.delivery_id;
    if (deliveryId === null) continue;
    const list = itemsByDelivery.get(deliveryId) ?? [];
    list.push(mapDeliveryItem(item));
    itemsByDelivery.set(deliveryId, list);
  }

  return deliveries.map((delivery) => {
    const deliveryItems = itemsByDelivery.get(delivery.id) ?? [];
    return {
      id: delivery.id,
      supplier: delivery.supplier,
      purchasedAt: delivery.purchased_at,
      bsDate: delivery.bs_date,
      createdAt: delivery.created_at,
      items: deliveryItems,
      totalQuantity: deliveryItems.reduce(
        (sum, item) => sum + item.quantity,
        0,
      ),
      totalAmount: deliveryItems.reduce((sum, item) => sum + item.amount, 0),
    };
  });
}
