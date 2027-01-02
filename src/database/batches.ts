import dayjs from "dayjs";
import type { SQLiteDatabase } from "expo-sqlite";

import {
  ENTITY_TYPE,
  enqueueRecord,
} from "@/database/edge";
import { withExclusiveTransaction } from "@/database/helpers/transactions";
import { getActiveOwnerId } from "@/database/ownership";
import {
  findOrCreateProduct,
  normalizeOptionalText,
  recalculateProductStock,
} from "@/database/products";
import {
  findStockInPriceConflictIndexes,
  STOCK_IN_PRICE_CONFLICT_MESSAGE,
} from "@/database/stockInRules";
import {
  formatLocalDate,
  toBsDate,
  toSqliteTimestamp,
} from "@/shared/utils/date";
import { generateUuid } from "@/shared/utils/uuid";

export const CORRECTION_REASONS = [
  "typing_mistake",
  "miscounted",
  "wrong_bill",
  "other",
] as const;

export const REMOVAL_REASONS = [
  "damaged",
  "lost_or_stolen",
  "returned_to_supplier",
  "other",
] as const;

export const MAX_POST_SALE_CORRECTIONS = 2;

export type CorrectionReason = (typeof CORRECTION_REASONS)[number];
export type RemovalReason = (typeof REMOVAL_REASONS)[number];

export type Batch = {
  id: number;
  productId: number;
  name: string;
  category: string | null;
  supplier: string | null;
  costPrice: number | null;
  sellingPrice: number;
  receivedQuantity: number;
  currentQuantity: number;
  removedQuantity: number;
  firstSaleAt: string | null;
  postSaleCostCorrections: number;
  createdAt: string;
  updatedAt: string;
};

export type BatchRow = {
  id: number;
  owner_id: string;
  product_id: number;
  name: string;
  category: string | null;
  supplier: string | null;
  cost_price: number | null;
  selling_price: number;
  received_quantity: number;
  current_quantity: number;
  removed_quantity: number;
  first_sale_at: string | null;
  post_sale_cost_corrections: number;
  created_at: string;
  updated_at: string;
};

export type StockInRowInput = {
  name: string;
  category?: string | null;
  quantity: number;
  costPrice: number | null;
  sellingPrice: number;
  /**
   * When a matching batch already exists with a different selling price, an
   * explicit `true` allows updating it. Otherwise the existing price is kept.
   */
  updateExistingSellingPrice?: boolean;
};

export type StockInInput = {
  supplier?: string | null;
  rows: StockInRowInput[];
};

export type StockInPreviewRow = {
  index: number;
  name: string;
  category: string | null;
  supplier: string | null;
  matchedBatchId: number | null;
  existingSellingPrice: number | null;
  incomingSellingPrice: number;
  sellingPriceMismatch: boolean;
};

export type BatchCorrectionInput = {
  costPrice?: number;
  quantity?: {
    purchaseId?: number;
    deliveryId?: number;
    quantity: number;
  };
  reason: CorrectionReason;
  reasonNote?: string | null;
};

export type StockRemovalInput = {
  quantity: number;
  reason: RemovalReason;
  reasonNote?: string | null;
};

export type BatchAuditEntry = {
  id: number;
  batchId: number;
  operationId: string;
  action: "cost_correction" | "quantity_correction" | "stock_removal";
  field: string;
  oldValue: number | null;
  newValue: number | null;
  reason: string;
  reasonNote: string | null;
  changedAt: string;
  bsDate: string | null;
};

type BatchMatchCandidate = {
  name: string;
  category: string | null;
  supplier: string | null;
  costPrice: number | null;
};

export function mapBatchRow(row: BatchRow): Batch {
  return {
    id: row.id,
    productId: row.product_id,
    name: row.name,
    category: row.category,
    supplier: row.supplier,
    costPrice: row.cost_price,
    sellingPrice: row.selling_price,
    receivedQuantity: row.received_quantity,
    currentQuantity: row.current_quantity,
    removedQuantity: row.removed_quantity,
    firstSaleAt: row.first_sale_at,
    postSaleCostCorrections: row.post_sale_cost_corrections,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function assertValidQuantity(value: number, field: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${field} must be greater than zero`);
  }
}

function assertNonNegative(value: number, field: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${field} must be zero or more`);
  }
}

function sameNumber(a: number | null, b: number | null): boolean {
  if (a === null || b === null) return a === b;
  return Math.abs(a - b) < 1e-9;
}

function normalizeStockInRow(row: StockInRowInput): {
  name: string;
  category: string | null;
  quantity: number;
  costPrice: number | null;
  sellingPrice: number;
  updateExistingSellingPrice: boolean;
} {
  const name = row.name.trim();
  if (!name) throw new Error("Product name is required");
  assertValidQuantity(row.quantity, "Quantity");
  if (row.costPrice !== null) {
    assertNonNegative(row.costPrice, "Cost price");
  }
  assertNonNegative(row.sellingPrice, "Selling price");
  return {
    name,
    category: normalizeOptionalText(row.category),
    quantity: row.quantity,
    costPrice: row.costPrice,
    sellingPrice: row.sellingPrice,
    updateExistingSellingPrice: row.updateExistingSellingPrice === true,
  };
}

/**
 * Batch identity: trimmed case-insensitive name/category/supplier and exact
 * cost price. Empty category/supplier are stored as NULL and compare equal.
 */
export async function findMatchingBatch(
  db: SQLiteDatabase,
  candidate: BatchMatchCandidate,
  ownerId = getActiveOwnerId(),
): Promise<BatchRow | null> {
  const row = await db.getFirstAsync<BatchRow>(
    `SELECT *
     FROM stock_batches
     WHERE owner_id = ?
       AND lower(trim(name)) = lower(trim(?))
       AND lower(trim(COALESCE(category, ''))) = lower(trim(?))
       AND lower(trim(COALESCE(supplier, ''))) = lower(trim(?))
       AND cost_price IS ?
     ORDER BY created_at ASC, id ASC
     LIMIT 1`,
    ownerId,
    candidate.name,
    candidate.category ?? "",
    candidate.supplier ?? "",
    candidate.costPrice,
  );
  return row ?? null;
}

export async function fetchBatchRowById(
  db: SQLiteDatabase,
  batchId: number,
  ownerId = getActiveOwnerId(),
): Promise<BatchRow | null> {
  const row = await db.getFirstAsync<BatchRow>(
    "SELECT * FROM stock_batches WHERE id = ? AND owner_id = ?",
    batchId,
    ownerId,
  );
  return row ?? null;
}

export async function fetchBatchSoldQuantity(
  db: SQLiteDatabase,
  batchId: number,
  ownerId = getActiveOwnerId(),
): Promise<number> {
  const row = await db.getFirstAsync<{ sold: number }>(
    `SELECT COALESCE(SUM(quantity), 0) AS sold
     FROM sales_entries
     WHERE owner_id = ? AND batch_id = ?`,
    ownerId,
    batchId,
  );
  return Number(row?.sold ?? 0);
}

export async function previewStockInMatches(
  db: SQLiteDatabase,
  input: StockInInput,
  ownerId = getActiveOwnerId(),
): Promise<StockInPreviewRow[]> {
  const supplier = normalizeOptionalText(input.supplier);
  const rows = input.rows.map(normalizeStockInRow);
  if (findStockInPriceConflictIndexes(rows, supplier).length > 0) {
    throw new Error(STOCK_IN_PRICE_CONFLICT_MESSAGE);
  }
  const preview: StockInPreviewRow[] = [];

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    const match = await findMatchingBatch(
      db,
      {
        name: row.name,
        category: row.category,
        supplier,
        costPrice: row.costPrice,
      },
      ownerId,
    );
    preview.push({
      index,
      name: row.name,
      category: row.category,
      supplier,
      matchedBatchId: match?.id ?? null,
      existingSellingPrice: match?.selling_price ?? null,
      incomingSellingPrice: row.sellingPrice,
      sellingPriceMismatch:
        match !== null && !sameNumber(match.selling_price, row.sellingPrice),
    });
  }

  return preview;
}

export async function runStockIn(
  db: SQLiteDatabase,
  input: StockInInput,
  ownerId = getActiveOwnerId(),
): Promise<{
  deliveryId: number;
  batchIds: number[];
  purchaseIds: number[];
}> {
  if (input.rows.length === 0) {
    throw new Error("Add at least one product to the delivery");
  }

  const supplier = normalizeOptionalText(input.supplier);
  const rows = input.rows.map(normalizeStockInRow);
  if (findStockInPriceConflictIndexes(rows, supplier).length > 0) {
    throw new Error(STOCK_IN_PRICE_CONFLICT_MESSAGE);
  }

  const now = dayjs();
  const entryDate = formatLocalDate(now.toDate());
  const purchasedAt = toSqliteTimestamp(now);
  const bsDate = toBsDate(entryDate);

  let deliveryId = 0;
  const batchIds: number[] = [];
  const purchaseIds: number[] = [];

  await withExclusiveTransaction(db, async (txn) => {
    const delivery = await txn.runAsync(
      `INSERT INTO stock_deliveries (owner_id, supplier, purchased_at, bs_date, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      ownerId,
      supplier,
      purchasedAt,
      bsDate,
      purchasedAt,
    );
    deliveryId = delivery.lastInsertRowId;

    const affectedProductIds = new Set<number>();

    for (const row of rows) {
      const match = await findMatchingBatch(
        txn,
        {
          name: row.name,
          category: row.category,
          supplier,
          costPrice: row.costPrice,
        },
        ownerId,
      );

      let batchId: number;
      let productId: number;
      let storedName: string;
      let storedCategory: string | null;
      let storedSupplier: string | null;
      let storedCostPrice: number | null;

      if (match) {
        batchId = match.id;
        productId = match.product_id;
        storedName = match.name;
        storedCategory = match.category;
        storedSupplier = match.supplier;
        storedCostPrice = match.cost_price;

        const shouldUpdateSellingPrice =
          row.updateExistingSellingPrice &&
          !sameNumber(match.selling_price, row.sellingPrice);

        await txn.runAsync(
          `UPDATE stock_batches
           SET received_quantity = received_quantity + ?,
               current_quantity = current_quantity + ?,
               selling_price = CASE WHEN ? = 1 THEN ? ELSE selling_price END,
               updated_at = datetime('now')
           WHERE id = ? AND owner_id = ?`,
          row.quantity,
          row.quantity,
          shouldUpdateSellingPrice ? 1 : 0,
          row.sellingPrice,
          batchId,
          ownerId,
        );
      } else {
        productId = await findOrCreateProduct(
          txn,
          row.name,
          {
            category: row.category,
            price: row.sellingPrice,
            costPrice: row.costPrice,
          },
          ownerId,
        );
        storedName = row.name;
        storedCategory = row.category;
        storedSupplier = supplier;
        storedCostPrice = row.costPrice;

        const batch = await txn.runAsync(
          `INSERT INTO stock_batches (
             owner_id, product_id, name, category, supplier, cost_price,
             selling_price, received_quantity, current_quantity, removed_quantity,
             created_at, updated_at
           )
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
          ownerId,
          productId,
          storedName,
          storedCategory,
          storedSupplier,
          storedCostPrice,
          row.sellingPrice,
          row.quantity,
          row.quantity,
          purchasedAt,
          purchasedAt,
        );
        batchId = batch.lastInsertRowId;
      }

      const clientUuid = generateUuid();
      const purchase = await txn.runAsync(
        `INSERT INTO purchase_entries (
           owner_id, product, product_id, batch_id, delivery_id, quantity,
           price, amount, client_uuid, purchased_at, bs_date
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ownerId,
        storedName,
        productId,
        batchId,
        deliveryId,
        row.quantity,
        storedCostPrice ?? 0,
        row.quantity * (storedCostPrice ?? 0),
        clientUuid,
        purchasedAt,
        bsDate,
      );

      await enqueueRecord(
        {
          clientEntryId: clientUuid,
          entityType: ENTITY_TYPE.PURCHASE_BATCH,
          payloadJson: JSON.stringify({
            product: storedName,
            productId,
            quantity: row.quantity,
            price: storedCostPrice ?? 0,
            amount: row.quantity * (storedCostPrice ?? 0),
          }),
          entryDate,
        },
        txn,
        ownerId,
      );

      batchIds.push(batchId);
      purchaseIds.push(purchase.lastInsertRowId);
      affectedProductIds.add(productId);
    }

    for (const productId of affectedProductIds) {
      await recalculateProductStock(txn, productId, ownerId);
    }
  });

  return { deliveryId, batchIds, purchaseIds };
}

export async function setBatchSellingPrice(
  db: SQLiteDatabase,
  batchId: number,
  sellingPrice: number,
  ownerId = getActiveOwnerId(),
): Promise<void> {
  assertNonNegative(sellingPrice, "Selling price");

  const result = await db.runAsync(
    `UPDATE stock_batches
     SET selling_price = ?, updated_at = datetime('now')
     WHERE id = ? AND owner_id = ?`,
    sellingPrice,
    batchId,
    ownerId,
  );
  if ((result.changes ?? 0) === 0) {
    throw new Error("Batch not found");
  }
}

export async function correctBatch(
  db: SQLiteDatabase,
  batchId: number,
  input: BatchCorrectionInput,
  ownerId = getActiveOwnerId(),
): Promise<void> {
  if (!CORRECTION_REASONS.includes(input.reason)) {
    throw new Error("Choose a correction reason");
  }
  const reasonNote = normalizeOptionalText(input.reasonNote);
  if (input.reason === "other" && !reasonNote) {
    throw new Error("Describe the reason for Other");
  }
  if (input.costPrice === undefined && input.quantity === undefined) {
    throw new Error("Enter a corrected cost or quantity");
  }
  if (input.costPrice !== undefined) {
    assertNonNegative(input.costPrice, "Cost price");
  }
  if (input.quantity !== undefined) {
    assertNonNegative(input.quantity.quantity, "Quantity");
    if (
      input.quantity.purchaseId === undefined &&
      input.quantity.deliveryId === undefined
    ) {
      throw new Error("Choose a delivery to correct");
    }
  }

  const now = dayjs();
  const entryDate = formatLocalDate(now.toDate());
  const changedAt = toSqliteTimestamp(now);
  const bsDate = toBsDate(entryDate);

  await withExclusiveTransaction(db, async (txn) => {
    const batch = await fetchBatchRowById(txn, batchId, ownerId);
    if (!batch) throw new Error("Batch not found");

    const oldCostPrice = batch.cost_price;
    const costChanged =
      input.costPrice !== undefined &&
      !sameNumber(oldCostPrice, input.costPrice);
    const enteringMissingCost = costChanged && oldCostPrice === null;

    const sold = await fetchBatchSoldQuantity(txn, batchId, ownerId);
    const oldReceived = batch.received_quantity;
    const oldCurrent = batch.current_quantity;
    const oldRemoved = batch.removed_quantity;

    let quantityTarget: {
      id: number;
      quantity: number;
      price: number;
      post_sale_quantity_corrections: number;
    } | null = null;
    let newQuantity = 0;
    let quantityChanged = false;

    if (input.quantity !== undefined) {
      const quantityInput = input.quantity;
      let purchase: {
        id: number;
        quantity: number;
        price: number;
        post_sale_quantity_corrections: number;
      } | null;
      if (quantityInput.purchaseId !== undefined) {
        purchase = await txn.getFirstAsync<{
          id: number;
          quantity: number;
          price: number;
          post_sale_quantity_corrections: number;
        }>(
          `SELECT id, quantity, price, post_sale_quantity_corrections
           FROM purchase_entries
           WHERE id = ? AND batch_id = ? AND owner_id = ?`,
          quantityInput.purchaseId,
          batchId,
          ownerId,
        );
      } else {
        purchase = await txn.getFirstAsync<{
          id: number;
          quantity: number;
          price: number;
          post_sale_quantity_corrections: number;
        }>(
          `SELECT id, quantity, price, post_sale_quantity_corrections
           FROM purchase_entries
           WHERE delivery_id = ? AND batch_id = ? AND owner_id = ?
           ORDER BY id ASC
           LIMIT 1`,
          quantityInput.deliveryId ?? null,
          batchId,
          ownerId,
        );
      }

      if (!purchase) {
        throw new Error("Delivery line not found for this batch");
      }
      newQuantity = quantityInput.quantity;
      quantityChanged = newQuantity !== purchase.quantity;
      quantityTarget = purchase;

      if (quantityChanged) {
        const nextReceived =
          oldReceived - purchase.quantity + newQuantity;
        const floor = sold + oldRemoved;
        if (nextReceived < floor) {
          throw new Error(
            "Received quantity cannot drop below sold and removed stock",
          );
        }
        if (nextReceived < 0) {
          throw new Error("Received quantity cannot be negative");
        }
      }
    }

    if (!costChanged && !quantityChanged) {
      throw new Error("No changes to save");
    }

    const isAfterFirstSale = batch.first_sale_at !== null;
    let nextCostCorrectionCount = batch.post_sale_cost_corrections;
    let nextQuantityCorrectionCount =
      quantityTarget?.post_sale_quantity_corrections ?? 0;

    if (isAfterFirstSale) {
      if (costChanged && !enteringMissingCost) {
        if (batch.post_sale_cost_corrections >= MAX_POST_SALE_CORRECTIONS) {
          throw new Error(
            "This batch has already used both cost corrections",
          );
        }
        nextCostCorrectionCount = batch.post_sale_cost_corrections + 1;
      }
      if (quantityChanged && quantityTarget) {
        if (
          quantityTarget.post_sale_quantity_corrections >=
          MAX_POST_SALE_CORRECTIONS
        ) {
          throw new Error(
            "This delivery line has already used both quantity corrections",
          );
        }
        nextQuantityCorrectionCount =
          quantityTarget.post_sale_quantity_corrections + 1;
      }
    }

    const operationId = generateUuid();

    if (costChanged && input.costPrice !== undefined) {
      await txn.runAsync(
        `UPDATE purchase_entries
         SET price = ?, amount = quantity * ?
         WHERE owner_id = ? AND batch_id = ?`,
        input.costPrice,
        input.costPrice,
        ownerId,
        batchId,
      );
      await txn.runAsync(
        `UPDATE sales_entries
         SET cost_price = ?
         WHERE owner_id = ? AND batch_id = ?`,
        input.costPrice,
        ownerId,
        batchId,
      );
    }

    let nextReceived = oldReceived;
    let nextCurrent = oldCurrent;

    if (quantityChanged && quantityTarget) {
      nextReceived = oldReceived - quantityTarget.quantity + newQuantity;
      nextCurrent = oldCurrent - quantityTarget.quantity + newQuantity;
      const unitPrice =
        costChanged && input.costPrice !== undefined ?
          input.costPrice
        : quantityTarget.price;

      const quantityUpdate = await txn.runAsync(
        `UPDATE purchase_entries
         SET quantity = ?, amount = ?, post_sale_quantity_corrections = ?
         WHERE id = ? AND owner_id = ?`,
        newQuantity,
        newQuantity * unitPrice,
        nextQuantityCorrectionCount,
        quantityTarget.id,
        ownerId,
      );
      if ((quantityUpdate.changes ?? 0) === 0) {
        throw new Error("Delivery line not found for this batch");
      }
    }

    if (costChanged || quantityChanged) {
      if (nextCurrent < 0) {
        throw new Error(
          "Received quantity cannot drop below sold and removed stock",
        );
      }
      const batchUpdate = await txn.runAsync(
        `UPDATE stock_batches
         SET cost_price = CASE WHEN ? = 1 THEN ? ELSE cost_price END,
             received_quantity = ?,
             current_quantity = ?,
             post_sale_cost_corrections = ?,
             updated_at = datetime('now')
         WHERE id = ? AND owner_id = ?`,
        costChanged ? 1 : 0,
        input.costPrice ?? oldCostPrice ?? 0,
        nextReceived,
        nextCurrent,
        nextCostCorrectionCount,
        batchId,
        ownerId,
      );
      if ((batchUpdate.changes ?? 0) === 0) {
        throw new Error("Batch not found");
      }
    }

    if (costChanged && input.costPrice !== undefined) {
      await txn.runAsync(
        `INSERT INTO batch_audit_log (
           owner_id, batch_id, operation_id, action, field,
           old_value, new_value, reason, reason_note, changed_at, bs_date
         )
         VALUES (?, ?, ?, 'cost_correction', 'cost_price', ?, ?, ?, ?, ?, ?)`,
        ownerId,
        batchId,
        operationId,
        oldCostPrice,
        input.costPrice,
        input.reason,
        reasonNote,
        changedAt,
        bsDate,
      );
    }

    if (quantityChanged && quantityTarget) {
      await txn.runAsync(
        `INSERT INTO batch_audit_log (
           owner_id, batch_id, operation_id, action, field,
           old_value, new_value, reason, reason_note, changed_at, bs_date
         )
         VALUES (?, ?, ?, 'quantity_correction', 'received_quantity', ?, ?, ?, ?, ?, ?)`,
        ownerId,
        batchId,
        operationId,
        quantityTarget.quantity,
        newQuantity,
        input.reason,
        reasonNote,
        changedAt,
        bsDate,
      );
    }

    if (quantityChanged) {
      await recalculateProductStock(txn, batch.product_id, ownerId);
    }
  });
}

export async function removeStockFromBatch(
  db: SQLiteDatabase,
  batchId: number,
  input: StockRemovalInput,
  ownerId = getActiveOwnerId(),
): Promise<void> {
  if (!REMOVAL_REASONS.includes(input.reason)) {
    throw new Error("Choose a removal reason");
  }
  const reasonNote = normalizeOptionalText(input.reasonNote);
  if (input.reason === "other" && !reasonNote) {
    throw new Error("Describe the reason for Other");
  }
  assertValidQuantity(input.quantity, "Quantity");

  const now = dayjs();
  const entryDate = formatLocalDate(now.toDate());
  const changedAt = toSqliteTimestamp(now);
  const bsDate = toBsDate(entryDate);
  const operationId = generateUuid();

  await withExclusiveTransaction(db, async (txn) => {
    const batch = await fetchBatchRowById(txn, batchId, ownerId);
    if (!batch) throw new Error("Batch not found");

    const nextCurrent = batch.current_quantity - input.quantity;
    if (nextCurrent < 0) {
      throw new Error("Cannot remove more than the current stock");
    }

    const update = await txn.runAsync(
      `UPDATE stock_batches
       SET current_quantity = ?,
           removed_quantity = removed_quantity + ?,
           updated_at = datetime('now')
       WHERE id = ? AND owner_id = ? AND current_quantity >= ?`,
      nextCurrent,
      input.quantity,
      batchId,
      ownerId,
      input.quantity,
    );
    if ((update.changes ?? 0) === 0) {
      throw new Error("Cannot remove more than the current stock");
    }

    await recalculateProductStock(txn, batch.product_id, ownerId);

    await txn.runAsync(
      `INSERT INTO batch_audit_log (
         owner_id, batch_id, operation_id, action, field,
         old_value, new_value, reason, reason_note, changed_at, bs_date
       )
       VALUES (?, ?, ?, 'stock_removal', 'current_quantity', ?, ?, ?, ?, ?, ?)`,
      ownerId,
      batchId,
      operationId,
      batch.current_quantity,
      nextCurrent,
      input.reason,
      reasonNote,
      changedAt,
      bsDate,
    );
  });
}

export async function fetchBatchAuditEntries(
  db: SQLiteDatabase,
  batchId: number,
  ownerId = getActiveOwnerId(),
): Promise<BatchAuditEntry[]> {
  const rows = await db.getAllAsync<{
    id: number;
    batch_id: number;
    operation_id: string;
    action: "cost_correction" | "quantity_correction" | "stock_removal";
    field: string;
    old_value: number | null;
    new_value: number | null;
    reason: string;
    reason_note: string | null;
    changed_at: string;
    bs_date: string | null;
  }>(
    `SELECT id, batch_id, operation_id, action, field, old_value, new_value,
            reason, reason_note, changed_at, bs_date
     FROM batch_audit_log
     WHERE owner_id = ? AND batch_id = ?
     ORDER BY changed_at DESC, id DESC`,
    ownerId,
    batchId,
  );

  return rows.map((row) => ({
    id: row.id,
    batchId: row.batch_id,
    operationId: row.operation_id,
    action: row.action,
    field: row.field,
    oldValue: row.old_value,
    newValue: row.new_value,
    reason: row.reason,
    reasonNote: row.reason_note,
    changedAt: row.changed_at,
    bsDate: row.bs_date,
  }));
}
