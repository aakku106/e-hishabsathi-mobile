import type { Batch } from "@/database/batches";
import { formatBsDate, toBsDate } from "@/shared/utils/date";
import { normalizeProductName } from "@/shared/utils/productNames";

/**
 * Batch data exposed to the sale screen. Cost is intentionally omitted so the
 * sale UI and recent-sale output can never display it.
 */
export type SalesBatchOption = {
  id: number;
  productId: number;
  name: string;
  category: string | null;
  supplier: string | null;
  sellingPrice: number;
  currentQuantity: number;
  createdAt: string;
};

export function toSalesBatchOption(batch: Batch): SalesBatchOption {
  return {
    id: batch.id,
    productId: batch.productId,
    name: batch.name,
    category: batch.category,
    supplier: batch.supplier,
    sellingPrice: batch.sellingPrice,
    currentQuantity: batch.currentQuantity,
    createdAt: batch.createdAt,
  };
}

/** Oldest delivery first, with id as the deterministic tie-breaker. */
export function compareBatchesOldest(
  a: SalesBatchOption,
  b: SalesBatchOption,
): number {
  const byDate = a.createdAt.localeCompare(b.createdAt);
  return byDate !== 0 ? byDate : a.id - b.id;
}

export function countInStockBatchesByName(
  batches: readonly SalesBatchOption[],
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const batch of batches) {
    if (batch.currentQuantity <= 0) continue;
    const key = normalizeProductName(batch.name);
    if (!key) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

export function findInStockBatchesByName(
  batches: readonly SalesBatchOption[],
  name: string,
): SalesBatchOption[] {
  const key = normalizeProductName(name);
  if (!key) return [];
  return batches
    .filter(
      (batch) =>
        batch.currentQuantity > 0 && normalizeProductName(batch.name) === key,
    )
    .sort(compareBatchesOldest);
}

export function pickOldestBatchForName(
  batches: readonly SalesBatchOption[],
  name: string,
): SalesBatchOption | null {
  return findInStockBatchesByName(batches, name)[0] ?? null;
}

/**
 * Resolves a typed/voice product name to one batch only when the name belongs
 * to a single catalog product. Same-named products in different categories are
 * ambiguous and must be chosen explicitly rather than guessed by name.
 */
export function resolveOldestBatchForTypedName(
  batches: readonly SalesBatchOption[],
  name: string,
): SalesBatchOption | null {
  const matches = findInStockBatchesByName(batches, name);
  if (matches.length === 0) return null;
  const productIds = new Set(matches.map((batch) => batch.productId));
  if (productIds.size > 1) return null;
  return matches[0];
}

export function findNextBatchForSplit(
  batches: readonly SalesBatchOption[],
  name: string,
  currentBatchId: number | null,
  usedBatchIds: readonly number[] = [],
): SalesBatchOption | null {
  const currentProductId = batches.find(
    (batch) => batch.id === currentBatchId,
  )?.productId;
  return (
    findInStockBatchesByName(batches, name).find(
      (batch) =>
        batch.id !== currentBatchId &&
        !usedBatchIds.includes(batch.id) &&
        (currentProductId == null || batch.productId === currentProductId),
    ) ?? null
  );
}

export type BatchSplitPlan = {
  currentQuantity: number;
  remainingQuantity: number;
  nextBatch: SalesBatchOption | null;
};

/**
 * Explicitly plans the offer to split an over-stock line: the chosen batch
 * keeps what it has and the remaining quantity is offered on another batch.
 * Never called automatically; the seller must tap the action.
 */
export function planBatchSplit({
  batches,
  productName,
  currentBatchId,
  requestedQuantity,
  availableQuantity,
  usedBatchIds = [],
}: {
  batches: readonly SalesBatchOption[];
  productName: string;
  currentBatchId: number | null;
  requestedQuantity: number;
  availableQuantity: number;
  usedBatchIds?: readonly number[];
}): BatchSplitPlan | null {
  if (
    !Number.isFinite(requestedQuantity) ||
    !Number.isFinite(availableQuantity) ||
    availableQuantity <= 0 ||
    requestedQuantity <= availableQuantity
  ) {
    return null;
  }
  return {
    currentQuantity: availableQuantity,
    remainingQuantity: requestedQuantity - availableQuantity,
    nextBatch: findNextBatchForSplit(
      batches,
      productName,
      currentBatchId,
      usedBatchIds,
    ),
  };
}

export function formatBatchReceivedDate(createdAt: string): string {
  try {
    return formatBsDate(toBsDate(createdAt));
  } catch {
    return createdAt;
  }
}

/**
 * The price cell on the sale form is either filled from the selected batch's
 * selling price or typed by the seller. Tracking which one lets a batch change
 * refresh an automatic price while never overwriting a price the seller typed.
 */
export type SalesPriceState = {
  price: string;
  priceAutoFilled: boolean;
};

export function markPriceManual(price: string): SalesPriceState {
  return { price, priceAutoFilled: false };
}

/** A non-empty price the seller typed, which batch changes must preserve. */
export function isManualPrice(state: SalesPriceState): boolean {
  return !state.priceAutoFilled && state.price.trim() !== "";
}

/** Fill the price from a batch only when it was not manually typed. */
export function applyBatchSellingPrice(
  state: SalesPriceState,
  sellingPrice: number,
): SalesPriceState {
  if (isManualPrice(state)) return state;
  return { price: String(sellingPrice), priceAutoFilled: true };
}

/**
 * Called when a typed name no longer matches the selected batch and resolves
 * to no batch: an automatic price is cleared, a manually typed one is kept.
 */
export function clearAutoFilledPrice(
  state: SalesPriceState,
): SalesPriceState {
  if (!state.priceAutoFilled) return state;
  return { price: "", priceAutoFilled: true };
}
