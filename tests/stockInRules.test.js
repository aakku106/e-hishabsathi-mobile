import { expect, test } from "bun:test";

import {
  findStockInPriceConflictIndexes,
  STOCK_IN_PRICE_CONFLICT_MESSAGE,
} from "../src/database/stockInRules.ts";

const baseRow = {
  name: "Sugar",
  category: "Grocery",
  costPrice: 90,
  sellingPrice: 120,
};

test("stock in price conflict detection flags duplicate batch identities with different selling prices", () => {
  expect(
    findStockInPriceConflictIndexes(
      [
        baseRow,
        {
          ...baseRow,
          name: "  sugar ",
          category: " GROCERY ",
          sellingPrice: 130,
        },
      ],
      " Acme Traders ",
    ),
  ).toEqual([0, 1]);

  expect(STOCK_IN_PRICE_CONFLICT_MESSAGE).toContain(
    "must have the same selling price",
  );
});

test("stock in price conflict detection allows matching prices and distinct batches", () => {
  expect(
    findStockInPriceConflictIndexes(
      [
        baseRow,
        {
          ...baseRow,
          name: " sugar ",
          category: "grocery",
          sellingPrice: 120,
        },
      ],
      "Acme",
    ),
  ).toEqual([]);

  expect(
    findStockInPriceConflictIndexes(
      [
        baseRow,
        { ...baseRow, costPrice: 95, sellingPrice: 130 },
        { ...baseRow, category: "Baking", sellingPrice: 140 },
        { ...baseRow, category: null, costPrice: null, sellingPrice: 150 },
        {
          ...baseRow,
          category: "   ",
          costPrice: null,
          sellingPrice: 150,
        },
      ],
      "Acme",
    ),
  ).toEqual([]);
});

test("stock in price conflict detection handles empty category and null cost as batch identity", () => {
  expect(
    findStockInPriceConflictIndexes(
      [
        { ...baseRow, category: null, costPrice: null, sellingPrice: 100 },
        { ...baseRow, category: "  ", costPrice: null, sellingPrice: 110 },
      ],
      "",
    ),
  ).toEqual([0, 1]);

  expect(
    findStockInPriceConflictIndexes(
      [
        { ...baseRow, category: null, costPrice: null, sellingPrice: 100 },
        { ...baseRow, category: null, costPrice: 0, sellingPrice: 110 },
      ],
      "",
    ),
  ).toEqual([]);
});

test("stock in price conflict detection flags every row in a conflicting group", () => {
  expect(
    findStockInPriceConflictIndexes(
      [
        baseRow,
        { ...baseRow, sellingPrice: 130 },
        { ...baseRow, sellingPrice: 120 },
        { ...baseRow, name: "Rice", sellingPrice: 200 },
      ],
      "Acme",
    ),
  ).toEqual([0, 1, 2]);
});
