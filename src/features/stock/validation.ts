import { z } from "zod";

import {
  findStockInPriceConflictIndexes,
  STOCK_IN_PRICE_CONFLICT_MESSAGE,
} from "@/database/stockInRules";

import type { StockInInput } from "./types";

export {
  findStockInPriceConflictIndexes,
  STOCK_IN_PRICE_CONFLICT_MESSAGE,
};

const numericString = (message: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .refine((value) => {
      const parsed = Number(value);
      return Number.isFinite(parsed);
    }, "Enter a valid number");

/** Optional cost: blank means the batch has no known cost yet. */
const optionalCostString = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      (Number.isFinite(Number(value)) && Number(value) >= 0),
    "Cost price must be zero or more",
  );

export const StockInRowFormSchema = z.object({
  name: z.string().trim().min(1, "Product name is required"),
  category: z.string().trim().optional().nullable(),
  quantity: numericString("Enter a quantity").refine(
    (value) => Number(value) > 0,
    "Quantity must be greater than zero",
  ),
  costPrice: optionalCostString,
  sellingPrice: numericString("Enter a selling price").refine(
    (value) => Number(value) >= 0,
    "Selling price must be zero or more",
  ),
});

export const StockInFormSchema = z.object({
  supplier: z.string().trim().optional().nullable(),
  rows: z.array(StockInRowFormSchema).min(1),
});

export type StockInRowFormValues = z.infer<typeof StockInRowFormSchema>;

export function buildStockInInput(
  supplier: string,
  rows: StockInRowFormValues[],
): StockInInput {
  const trimmedSupplier = supplier.trim();
  return {
    supplier: trimmedSupplier.length > 0 ? trimmedSupplier : null,
    rows: rows.map((row) => ({
      name: row.name.trim(),
      category: row.category?.trim() || null,
      quantity: Number(row.quantity),
      costPrice: row.costPrice === "" ? null : Number(row.costPrice),
      sellingPrice: Number(row.sellingPrice),
    })),
  };
}
