export type StockInPriceRuleRow = {
  name: string;
  category?: string | null;
  costPrice: number | null;
  sellingPrice: number;
};

export const STOCK_IN_PRICE_CONFLICT_MESSAGE =
  "Rows with the same product, category, supplier and cost must have the same selling price";

function normalizeText(value: string | null | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

function samePrice(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-9;
}

/**
 * Returns the indexes of rows in one delivery that share the same batch
 * identity (trimmed, case-insensitive name/category/supplier and exact cost)
 * while using different selling prices.
 */
export function findStockInPriceConflictIndexes(
  rows: readonly StockInPriceRuleRow[],
  supplier?: string | null,
): number[] {
  const normalizedSupplier = normalizeText(supplier);
  const groups = new Map<
    string,
    { indexes: number[]; prices: number[] }
  >();

  rows.forEach((row, index) => {
    const key = JSON.stringify([
      normalizeText(row.name),
      normalizeText(row.category),
      normalizedSupplier,
      row.costPrice,
    ]);
    const group = groups.get(key) ?? { indexes: [], prices: [] };
    group.indexes.push(index);
    group.prices.push(row.sellingPrice);
    groups.set(key, group);
  });

  const conflicts = new Set<number>();
  for (const group of groups.values()) {
    if (group.indexes.length < 2) continue;
    const firstPrice = group.prices[0];
    if (group.prices.some((price) => !samePrice(price, firstPrice))) {
      for (const index of group.indexes) conflicts.add(index);
    }
  }

  return [...conflicts].sort((a, b) => a - b);
}
