import type {
  BatchAuditEntry,
  CorrectionReason,
  RemovalReason,
} from "@/database/batches";
import { formatBsDate, formatDate, toBsDate } from "@/shared/utils/date";
import { formatCurrency } from "@/shared/utils/formatter";

import type { StockDeliveryItem } from "../types";

export type BatchDeliveryGroup = {
  key: string;
  deliveryId: number | null;
  dateLabel: string;
  supplier: string | null;
  lines: StockDeliveryItem[];
  totalQuantity: number;
  totalAmount: number;
};

export const CORRECTION_REASON_LABELS: Record<CorrectionReason, string> = {
  typing_mistake: "Typing mistake",
  miscounted: "Miscounted",
  wrong_bill: "Wrong bill",
  other: "Other",
};

export const REMOVAL_REASON_LABELS: Record<RemovalReason, string> = {
  damaged: "Damaged",
  lost_or_stolen: "Lost or stolen",
  returned_to_supplier: "Returned to supplier",
  other: "Other",
};

export function correctionReasonLabel(reason: string): string {
  return CORRECTION_REASON_LABELS[reason as CorrectionReason] ?? reason;
}

export function removalReasonLabel(reason: string): string {
  return REMOVAL_REASON_LABELS[reason as RemovalReason] ?? reason;
}

export function auditReasonLabel(
  action: BatchAuditEntry["action"],
  reason: string,
): string {
  return action === "stock_removal" ?
      removalReasonLabel(reason)
    : correctionReasonLabel(reason);
}

export function auditActionLabel(action: BatchAuditEntry["action"]): string {
  switch (action) {
    case "cost_correction":
      return "Cost corrected";
    case "quantity_correction":
      return "Quantity corrected";
    case "stock_removal":
      return "Stock removed";
    default:
      return action;
  }
}

/** Prefers a stored BS date and falls back to the UTC timestamp. */
export function formatBsDateOrFallback(
  bsDate: string | null | undefined,
  fallbackTimestamp: string,
): string {
  if (bsDate) return formatBsDate(bsDate);
  try {
    return formatDate(fallbackTimestamp);
  } catch {
    return fallbackTimestamp;
  }
}

export function formatBatchReceivedDate(createdAt: string): string {
  try {
    return formatBsDate(toBsDate(createdAt));
  } catch {
    return createdAt;
  }
}

export function formatAuditDate(
  entry: Pick<BatchAuditEntry, "bsDate" | "changedAt">,
): string {
  return formatBsDateOrFallback(entry.bsDate, entry.changedAt);
}

export function formatAuditValue(
  action: BatchAuditEntry["action"],
  value: number | null,
): string {
  if (value === null) return "—";
  if (action === "cost_correction") return formatCurrency(value);
  return String(value);
}

export function formatAuditChange(
  entry: Pick<BatchAuditEntry, "action" | "oldValue" | "newValue">,
): string {
  return `${formatAuditValue(entry.action, entry.oldValue)} → ${formatAuditValue(entry.action, entry.newValue)}`;
}

/**
 * Groups one batch's purchase lines by delivery so the batch history shows
 * every delivery (not only the recent delivery list's cap), with the BS date
 * label, supplier, line items, and totals for this batch.
 */
export function groupBatchDeliveries(
  purchases: readonly StockDeliveryItem[],
): BatchDeliveryGroup[] {
  const groups: BatchDeliveryGroup[] = [];
  const byKey = new Map<string, BatchDeliveryGroup>();

  for (const line of purchases) {
    const key =
      line.deliveryId !== null ?
        `delivery-${line.deliveryId}`
      : `purchase-${line.id}`;
    let group = byKey.get(key);
    if (!group) {
      group = {
        key,
        deliveryId: line.deliveryId,
        dateLabel: formatBsDateOrFallback(line.bsDate, line.purchasedAt),
        supplier: line.supplier,
        lines: [],
        totalQuantity: 0,
        totalAmount: 0,
      };
      byKey.set(key, group);
      groups.push(group);
    }
    group.lines.push(line);
    group.totalQuantity += line.quantity;
    group.totalAmount += line.amount;
  }

  return groups;
}
