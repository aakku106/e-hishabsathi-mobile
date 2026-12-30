import { getDatabase } from "@/database/sqlite";
import { getActiveOwnerId } from "@/database/ownership";
import { bsMonthDateRange, lastMonths } from "@/shared/utils/date";

import { VAT_RATE, type TaxSummary } from "../types";

export function taxMonthOptions(count = 12): { label: string; value: string }[] {
  return lastMonths(count).map(({ label, month }) => ({
    label: `${label} ${month.slice(0, 4)}`,
    value: month,
  }));
}

export async function fetchTaxSummary(month: string): Promise<TaxSummary> {
  const db = getDatabase();
  // `month` is a BS month key (`YYYY-MM`); `bs_date` stores the local BS
  // date (`YYYY-MM-DD`), so the range comparison needs no UTC conversion.
  const { start, endExclusive } = bsMonthDateRange(month);

  if (!db) {
    return {
      month,
      taxableSales: 0,
      saleCount: 0,
      inputPurchases: 0,
      purchaseCount: 0,
      outputVat: 0,
      inputVat: 0,
      netVatPayable: 0,
    };
  }

  const ownerId = getActiveOwnerId();
  const sales = await db.getFirstAsync<{
    amount: number;
    count: number;
  }>(
    `SELECT COALESCE(SUM(amount), 0) as amount, COUNT(*) as count
     FROM sales_entries
     WHERE owner_id = ? AND bs_date >= ? AND bs_date < ?`,
    ownerId,
    start,
    endExclusive,
  );

  const purchases = await db.getFirstAsync<{
    amount: number;
    count: number;
  }>(
    `SELECT COALESCE(SUM(amount), 0) as amount, COUNT(*) as count
     FROM purchase_entries
     WHERE owner_id = ? AND bs_date >= ? AND bs_date < ?`,
    ownerId,
    start,
    endExclusive,
  );

  const taxableSales = sales?.amount ?? 0;
  const inputPurchases = purchases?.amount ?? 0;
  const outputVat = taxableSales * VAT_RATE;
  const inputVat = inputPurchases * VAT_RATE;

  return {
    month,
    taxableSales,
    saleCount: sales?.count ?? 0,
    inputPurchases,
    purchaseCount: purchases?.count ?? 0,
    outputVat,
    inputVat,
    netVatPayable: outputVat - inputVat,
  };
}
