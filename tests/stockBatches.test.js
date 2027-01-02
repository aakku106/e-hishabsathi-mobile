import { afterEach, expect, mock, test } from "bun:test";

import { createSqliteTestAdapter } from "./helpers/sqliteTestAdapter.js";

let currentAdapter = null;
let uuidCounter = 0;
let activeAdapter = null;
globalThis.__DEV__ = false;

mock.module("expo-sqlite", () => ({
  openDatabaseAsync: async () => {
    if (!currentAdapter) throw new Error("No SQLite test adapter is active");
    return currentAdapter;
  },
}));
mock.module("expo-crypto", () => ({
  randomUUID: () => `uuid-${String(++uuidCounter).padStart(6, "0")}`,
}));
// Bun shares module mocks across test files; keep react-native's export shape complete.
mock.module("react-native", () => ({
  Platform: { OS: "ios" },
  AccessibilityInfo: {
    isReduceTransparencyEnabled: async () => false,
    addEventListener: () => {},
  },
}));
mock.module("expo-constants", () => ({
  default: { expoConfig: { name: "E-HishabSathi", version: "test" } },
}));

const sqlite = await import("../src/database/sqlite.ts");
const ownership = await import("../src/database/ownership.ts");
const syncQueue = await import("../src/database/edge/syncQueue.ts");
const stockRepo = await import(
  "../src/features/stock/data/stock.repository.ts"
);
const inventoryRepo = await import(
  "../src/features/inventory/data/inventory.repository.ts"
);
const purchaseRepo = await import(
  "../src/features/purchase/data/purchase.repository.ts"
);
const salesRepo = await import(
  "../src/features/sales/data/sales.repository.ts"
);
const dashboardRepo = await import(
  "../src/features/dashboard/data/dashboard.repository.ts"
);
const taxRepo = await import("../src/features/tax/data/tax.repository.ts");
const dateUtils = await import("../src/shared/utils/date.ts");
const salesBatchUtils = await import("../src/features/sales/utils/batches.ts");
const batchHistoryUtils = await import(
  "../src/features/stock/utils/batchHistory.ts"
);
const productNameUtils = await import("../src/shared/utils/productNames.ts");

async function freshDatabase() {
  if (sqlite.getDatabase()) await sqlite.closeDatabase();
  currentAdapter = createSqliteTestAdapter();
  activeAdapter = currentAdapter;
  uuidCounter = 0;
  ownership.resetActiveOwnerId();
  await sqlite.initDatabase();
  ownership.setActiveOwnerId("account-a");
}

function todayBsDate() {
  return dateUtils.toBsDate(dateUtils.formatLocalDate(new Date()));
}

async function submitStockIn(rows, supplier = null) {
  return stockRepo.submitStockIn({ supplier, rows });
}

async function getBatch(id) {
  const batches = await stockRepo.fetchBatchesForProduct();
  return batches.find((batch) => batch.id === id);
}

async function getRawBatch(id) {
  return activeAdapter.getFirstAsync(
    "SELECT * FROM stock_batches WHERE id = ?",
    id,
  );
}

async function countRows(table, ownerId = "account-a") {
  const row = await activeAdapter.getFirstAsync(
    `SELECT COUNT(*) AS count FROM ${table} WHERE owner_id = ?`,
    ownerId,
  );
  return row.count;
}

afterEach(async () => {
  if (sqlite.getDatabase()) await sqlite.closeDatabase();
  currentAdapter = null;
  activeAdapter = null;
  ownership.resetActiveOwnerId();
});

test("stock in creates product/batch, trims display values, and records delivery, purchase, sync, and BS dates", async () => {
  await freshDatabase();

  const preview = await stockRepo.previewStockIn({
    supplier: "  Acme Traders ",
    rows: [
      {
        name: "  Sugar ",
        category: "  Grocery ",
        quantity: 5,
        costPrice: 90,
        sellingPrice: 120,
      },
    ],
  });
  expect(preview).toEqual([
    {
      index: 0,
      name: "Sugar",
      category: "Grocery",
      supplier: "Acme Traders",
      matchedBatchId: null,
      existingSellingPrice: null,
      incomingSellingPrice: 120,
      sellingPriceMismatch: false,
    },
  ]);

  const result = await submitStockIn(
    [
      {
        name: "  Sugar ",
        category: "  Grocery ",
        quantity: 5,
        costPrice: 90,
        sellingPrice: 120,
      },
    ],
    "  Acme Traders ",
  );
  expect(result.deliveryId).toBeGreaterThan(0);
  expect(result.batchIds).toHaveLength(1);
  expect(result.purchaseIds).toHaveLength(1);

  const batch = await getBatch(result.batchIds[0]);
  expect(batch).toMatchObject({
    id: result.batchIds[0],
    name: "Sugar",
    category: "Grocery",
    supplier: "Acme Traders",
    costPrice: 90,
    sellingPrice: 120,
    receivedQuantity: 5,
    currentQuantity: 5,
    removedQuantity: 0,
    firstSaleAt: null,
    postSaleCostCorrections: 0,
  });

  const products = await inventoryRepo.fetchProducts();
  expect(products).toHaveLength(1);
  expect(products[0]).toMatchObject({
    id: batch.productId,
    name: "Sugar",
    category: "Grocery",
    price: 120,
    costPrice: 90,
    stockQuantity: 5,
  });
  const rawProduct = await activeAdapter.getFirstAsync(
    "SELECT stock_quantity FROM products WHERE id = ?",
    batch.productId,
  );
  expect(rawProduct.stock_quantity).toBe(5);

  const purchases = await purchaseRepo.fetchPurchaseEntries();
  expect(purchases).toEqual([
    expect.objectContaining({
      id: result.purchaseIds[0],
      product: "Sugar",
      productId: batch.productId,
      batchId: batch.id,
      deliveryId: result.deliveryId,
      quantity: 5,
      price: 90,
      amount: 450,
      bsDate: todayBsDate(),
    }),
  ]);

  const deliveries = await stockRepo.fetchStockDeliveries();
  expect(deliveries).toHaveLength(1);
  expect(deliveries[0]).toMatchObject({
    id: result.deliveryId,
    supplier: "Acme Traders",
    bsDate: todayBsDate(),
    totalQuantity: 5,
    totalAmount: 450,
  });
  expect(deliveries[0].items).toEqual([
    expect.objectContaining({
      id: result.purchaseIds[0],
      product: "Sugar",
      productId: batch.productId,
      batchId: batch.id,
      quantity: 5,
      price: 90,
      amount: 450,
      bsDate: todayBsDate(),
    }),
  ]);

  const queue = await syncQueue.fetchQueueEntries();
  expect(queue).toHaveLength(1);
  expect(queue[0]).toMatchObject({
    entityType: "PURCHASE_BATCH",
    syncStatus: "NOT_SYNCED",
    entryDate: dateUtils.formatLocalDate(new Date()),
  });
  expect(JSON.parse(queue[0].payloadJson)).toMatchObject({
    product: "Sugar",
    productId: batch.productId,
    quantity: 5,
    price: 90,
    amount: 450,
  });
});

test("bulk stock in saves all rows in one delivery transaction and rolls back invalid batches", async () => {
  await freshDatabase();

  const result = await submitStockIn(
    [
      {
        name: "Rice",
        category: "Grain",
        quantity: 4,
        costPrice: 50,
        sellingPrice: 70,
      },
      {
        name: "Oil",
        category: "Grocery",
        quantity: 2,
        costPrice: 180,
        sellingPrice: 220,
      },
      {
        name: "rice",
        category: " Grain ",
        quantity: 1,
        costPrice: 50,
        sellingPrice: 70,
      },
    ],
    "Shared Supplier",
  );

  expect(result.batchIds).toHaveLength(3);
  expect(result.purchaseIds).toHaveLength(3);
  expect(new Set(result.batchIds).size).toBe(2);

  const deliveries = await stockRepo.fetchStockDeliveries();
  expect(deliveries).toHaveLength(1);
  expect(deliveries[0]).toMatchObject({
    supplier: "Shared Supplier",
    totalQuantity: 7,
    totalAmount: 4 * 50 + 2 * 180 + 1 * 50,
  });
  expect(deliveries[0].items).toHaveLength(3);
  expect(deliveries[0].items.every((item) => item.product === "Rice" || item.product === "Oil")).toBe(true);

  const riceBatches = (await stockRepo.fetchInStockBatches()).filter(
    (batch) => batch.name === "Rice",
  );
  expect(riceBatches).toHaveLength(1);
  expect(riceBatches[0]).toMatchObject({
    supplier: "Shared Supplier",
    receivedQuantity: 5,
    currentQuantity: 5,
    costPrice: 50,
  });
  const riceProduct = (await inventoryRepo.fetchProducts()).find(
    (product) => product.name === "Rice",
  );
  expect(riceProduct.stockQuantity).toBe(5);

  const before = {
    deliveries: await countRows("stock_deliveries"),
    batches: await countRows("stock_batches"),
    products: await countRows("products"),
    purchases: await countRows("purchase_entries"),
  };

  // Invalid second row aborts the whole delivery before anything is written.
  await expect(
    submitStockIn([
      {
        name: "New Item",
        quantity: 2,
        costPrice: 10,
        sellingPrice: 20,
      },
      {
        name: "Bad Row",
        quantity: 0,
        costPrice: 10,
        sellingPrice: 20,
      },
    ]),
  ).rejects.toThrow("Quantity must be greater than zero");
  await expect(
    submitStockIn([
      {
        name: "New Item",
        quantity: 2,
        costPrice: 10,
        sellingPrice: 20,
      },
      {
        name: "Bad Cost",
        quantity: 1,
        costPrice: -5,
        sellingPrice: 20,
      },
    ]),
  ).rejects.toThrow("Cost price must be zero or more");
  await expect(submitStockIn([])).rejects.toThrow(
    "Add at least one product to the delivery",
  );
  expect({
    deliveries: await countRows("stock_deliveries"),
    batches: await countRows("stock_batches"),
    products: await countRows("products"),
    purchases: await countRows("purchase_entries"),
  }).toEqual(before);
});

test("batch matching trims text, ignores case, requires exact cost, and never silently overwrites cost or selling price", async () => {
  await freshDatabase();

  const first = await submitStockIn(
    [
      {
        name: "Sugar",
        category: "Grocery",
        quantity: 5,
        costPrice: 90,
        sellingPrice: 120,
      },
    ],
    "Acme Traders",
  );
  const batchId = first.batchIds[0];
  const productId = (await getBatch(batchId)).productId;

  const mismatchPreview = await stockRepo.previewStockIn({
    supplier: " ACME TRADERS ",
    rows: [
      {
        name: " SUGAR ",
        category: " grocery ",
        quantity: 3,
        costPrice: 90,
        sellingPrice: 130,
      },
    ],
  });
  expect(mismatchPreview[0]).toMatchObject({
    matchedBatchId: batchId,
    existingSellingPrice: 120,
    incomingSellingPrice: 130,
    sellingPriceMismatch: true,
  });

  const samePricePreview = await stockRepo.previewStockIn({
    supplier: "acme traders",
    rows: [
      {
        name: "sugar",
        category: "GROCERY",
        quantity: 3,
        costPrice: 90,
        sellingPrice: 120,
      },
    ],
  });
  expect(samePricePreview[0]).toMatchObject({
    matchedBatchId: batchId,
    sellingPriceMismatch: false,
  });

  // Unconfirmed mismatch keeps the existing selling price and stores a new
  // purchase row under the same batch without touching its cost.
  const matched = await submitStockIn(
    [
      {
        name: " sugar ",
        category: " GROCERY ",
        quantity: 3,
        costPrice: 90,
        sellingPrice: 130,
      },
    ],
    "acme traders",
  );
  expect(matched.batchIds).toEqual([batchId]);
  expect(matched.deliveryId).not.toBe(first.deliveryId);
  expect(await getBatch(batchId)).toMatchObject({
    costPrice: 90,
    sellingPrice: 120,
    receivedQuantity: 8,
    currentQuantity: 8,
  });
  const purchasesAfterMatch = await purchaseRepo.fetchPurchaseEntries();
  expect(purchasesAfterMatch).toHaveLength(2);
  expect(purchasesAfterMatch.every((row) => row.batchId === batchId)).toBe(true);
  expect(purchasesAfterMatch.every((row) => row.price === 90)).toBe(true);
  expect(await countRows("stock_deliveries")).toBe(2);

  // Confirmed mismatch updates only the selling price, never the cost.
  const confirmed = await submitStockIn(
    [
      {
        name: "Sugar",
        category: "Grocery",
        quantity: 2,
        costPrice: 90,
        sellingPrice: 135,
        updateExistingSellingPrice: true,
      },
    ],
    "Acme Traders",
  );
  expect(confirmed.batchIds).toEqual([batchId]);
  expect(await getBatch(batchId)).toMatchObject({
    costPrice: 90,
    sellingPrice: 135,
    receivedQuantity: 10,
    currentQuantity: 10,
  });

  // Different cost, supplier, or category creates a separate batch for the
  // same catalog product instead of overwriting the existing batch.
  const differentCost = await submitStockIn(
    [
      {
        name: "Sugar",
        category: "Grocery",
        quantity: 4,
        costPrice: 91,
        sellingPrice: 140,
      },
    ],
    "Acme Traders",
  );
  expect(differentCost.batchIds[0]).not.toBe(batchId);
  expect(await getBatch(differentCost.batchIds[0])).toMatchObject({
    productId,
    costPrice: 91,
    sellingPrice: 140,
    receivedQuantity: 4,
    currentQuantity: 4,
  });
  expect(await getBatch(batchId)).toMatchObject({
    costPrice: 90,
    receivedQuantity: 10,
  });

  const differentSupplier = await submitStockIn(
    [
      {
        name: "Sugar",
        category: "Grocery",
        quantity: 1,
        costPrice: 90,
        sellingPrice: 120,
      },
    ],
    "Other Supplier",
  );
  expect(differentSupplier.batchIds[0]).not.toBe(batchId);

  const differentCategory = await submitStockIn(
    [
      {
        name: "Sugar",
        category: "Baking",
        quantity: 1,
        costPrice: 90,
        sellingPrice: 120,
      },
    ],
    "Acme Traders",
  );
  expect(differentCategory.batchIds[0]).not.toBe(batchId);
  // Same name but a different category is a distinct catalog product.
  const differentCategoryBatch = await getBatch(
    differentCategory.batchIds[0],
  );
  expect(differentCategoryBatch.productId).not.toBe(productId);
  expect(differentCategoryBatch.category).toBe("Baking");
  expect(
    (await stockRepo.fetchBatchesForProduct(differentCategoryBatch.productId)).map(
      (batch) => batch.id,
    ),
  ).toEqual([differentCategory.batchIds[0]]);

  // Empty strings and missing category/supplier are both NULL for matching.
  const emptyFirst = await submitStockIn(
    [
      {
        name: "Salt",
        category: "",
        quantity: 2,
        costPrice: 20,
        sellingPrice: 30,
      },
    ],
    "   ",
  );
  const emptySecond = await submitStockIn(
    [
      {
        name: "  salt ",
        category: "   ",
        quantity: 3,
        costPrice: 20,
        sellingPrice: 30,
      },
    ],
    null,
  );
  expect(emptySecond.batchIds).toEqual(emptyFirst.batchIds);
  expect(await getBatch(emptyFirst.batchIds[0])).toMatchObject({
    category: null,
    supplier: null,
    receivedQuantity: 5,
    currentQuantity: 5,
  });

  // A missing cost (NULL) matches another NULL-cost batch and stays NULL.
  const missingCostFirst = await submitStockIn([
    { name: "Loose Tea", quantity: 2, costPrice: null, sellingPrice: 50 },
  ]);
  const missingCostSecond = await submitStockIn([
    { name: "loose tea", quantity: 1, costPrice: null, sellingPrice: 50 },
  ]);
  expect(missingCostSecond.batchIds).toEqual(missingCostFirst.batchIds);
  expect(await getRawBatch(missingCostFirst.batchIds[0])).toMatchObject({
    cost_price: null,
    received_quantity: 3,
    current_quantity: 3,
  });
  const nullCostPurchases = (await purchaseRepo.fetchPurchaseEntries()).filter(
    (row) => row.product === "Loose Tea",
  );
  expect(nullCostPurchases).toHaveLength(2);
  expect(nullCostPurchases.every((row) => row.price === 0 && row.amount === 0)).toBe(true);

  // Product stock is the sum of its own batches only; the same-named product
  // in another category keeps its own stock.
  const sugarProducts = (await inventoryRepo.fetchProducts()).filter(
    (row) => row.name === "Sugar",
  );
  expect(sugarProducts).toHaveLength(2);
  const product = sugarProducts.find((row) => row.id === productId);
  expect(product.stockQuantity).toBe(10 + 4 + 1);
  expect(
    sugarProducts.find((row) => row.category === "Baking").stockQuantity,
  ).toBe(1);
});

test("product catalog rules: no direct stock editing, rename/category propagates to batches, delete blocked by history", async () => {
  await freshDatabase();

  await inventoryRepo.createProduct({
    name: "Soap",
    category: "Home",
    price: 40,
    costPrice: 25,
  });
  let product = (await inventoryRepo.fetchProducts()).find(
    (row) => row.id === 1,
  );
  expect(product).toMatchObject({
    name: "Soap",
    category: "Home",
    price: 40,
    costPrice: 25,
    stockQuantity: 0,
  });
  expect(await stockRepo.fetchBatchesForProduct()).toEqual([]);

  await expect(inventoryRepo.adjustProductStock(product.id, 1)).rejects.toThrow(
    "Direct stock adjustments are not available",
  );
  await expect(
    inventoryRepo.createProduct({
      name: "Negative",
      price: 10,
      stockQuantity: -1,
    }),
  ).rejects.toThrow("Stock cannot be negative");

  const stocked = await submitStockIn([
    {
      name: "Soap",
      category: "Home",
      quantity: 4,
      costPrice: 25,
      sellingPrice: 40,
    },
  ]);
  const batchId = stocked.batchIds[0];

  await inventoryRepo.updateProduct(product.id, {
    name: "Bathing Soap",
    category: "Personal Care",
    price: 45,
    costPrice: 30,
  });
  product = (await inventoryRepo.fetchProducts()).find(
    (row) => row.id === product.id,
  );
  expect(product).toMatchObject({
    name: "Bathing Soap",
    category: "Personal Care",
    // Batch price/cost remain authoritative.
    price: 40,
    costPrice: 25,
    stockQuantity: 4,
  });
  expect(await getBatch(batchId)).toMatchObject({
    name: "Bathing Soap",
    category: "Personal Care",
    costPrice: 25,
    sellingPrice: 40,
  });

  // A name-only edit must never overwrite the category stored on batches.
  await activeAdapter.runAsync(
    "UPDATE stock_batches SET category = 'Legacy Category' WHERE id = ?",
    batchId,
  );
  await inventoryRepo.updateProduct(product.id, { name: "Bath Soap" });
  product = (await inventoryRepo.fetchProducts()).find(
    (row) => row.id === product.id,
  );
  expect(product).toMatchObject({
    name: "Bath Soap",
    category: "Personal Care",
    price: 40,
    costPrice: 25,
    stockQuantity: 4,
  });
  expect(await getBatch(batchId)).toMatchObject({
    name: "Bath Soap",
    category: "Legacy Category",
    costPrice: 25,
    sellingPrice: 40,
  });

  await expect(inventoryRepo.deleteProduct(product.id)).rejects.toThrow(
    "Cannot delete a product with sales or stock history",
  );

  // Renaming onto another product with the same name and category is blocked.
  await inventoryRepo.createProduct({
    name: "Rice",
    category: "Grain",
    price: 50,
  });
  await inventoryRepo.createProduct({
    name: "Flour",
    category: "Grain",
    price: 40,
  });
  let products = await inventoryRepo.fetchProducts();
  const rice = products.find((row) => row.name === "Rice");
  const flour = products.find((row) => row.name === "Flour");
  await expect(
    inventoryRepo.updateProduct(flour.id, { name: " rice " }),
  ).rejects.toThrow('A product named "rice" already exists in this category');
  expect(
    (await inventoryRepo.fetchProducts()).find((row) => row.id === flour.id),
  ).toMatchObject({ name: "Flour", category: "Grain" });

  // The same name in a different category remains a distinct product.
  await inventoryRepo.updateProduct(flour.id, {
    name: "Rice",
    category: "Bakery",
  });
  products = await inventoryRepo.fetchProducts();
  expect(
    products.find((row) => row.name === "Rice" && row.category === "Bakery"),
  ).toMatchObject({ id: flour.id });
  expect(
    products.find((row) => row.name === "Rice" && row.category === "Grain"),
  ).toMatchObject({ id: rice.id });

  // A category-only change that collides with the same-named product in the
  // target category is blocked and leaves the product untouched.
  await expect(
    inventoryRepo.updateProduct(flour.id, { category: " grain " }),
  ).rejects.toThrow('A product named "Rice" already exists in this category');
  expect(
    (await inventoryRepo.fetchProducts()).find((row) => row.id === flour.id),
  ).toMatchObject({ name: "Rice", category: "Bakery" });

  // A catalog product without batches or transactions can still be deleted.
  await inventoryRepo.createProduct({ name: "Temporary", price: 5 });
  const temporary = (await inventoryRepo.fetchProducts()).find(
    (row) => row.name === "Temporary",
  );
  await inventoryRepo.deleteProduct(temporary.id);
  expect(
    (await inventoryRepo.fetchProducts()).find(
      (row) => row.id === temporary.id,
    ),
  ).toBeUndefined();

  // A sales row alone (even without an active batch) blocks product deletion.
  await inventoryRepo.createProduct({ name: "With Sale", price: 10 });
  const withSale = (await inventoryRepo.fetchProducts()).find(
    (row) => row.name === "With Sale",
  );
  await activeAdapter.runAsync(
    `INSERT INTO sales_entries (owner_id, product, product_id, quantity, price, amount)
     VALUES ('account-a', 'With Sale', ?, 1, 10, 10)`,
    withSale.id,
  );
  await expect(inventoryRepo.deleteProduct(withSale.id)).rejects.toThrow(
    "Cannot delete a product with sales or stock history",
  );
});

test("sales select a batch by ID, snapshot cost, reject overselling atomically, and hide sold-out batches only from in-stock lists", async () => {
  await freshDatabase();

  const first = await submitStockIn(
    [
      {
        name: "Tea",
        category: "Beverage",
        quantity: 2,
        costPrice: 100,
        sellingPrice: 150,
      },
    ],
    "Old Supplier",
  );
  const second = await submitStockIn(
    [
      {
        name: "Tea",
        category: "Beverage",
        quantity: 3,
        costPrice: 120,
        sellingPrice: 180,
      },
    ],
    "New Supplier",
  );
  const oldBatchId = first.batchIds[0];
  const newBatchId = second.batchIds[0];
  const productId = (await getBatch(oldBatchId)).productId;

  let inStock = await stockRepo.fetchInStockBatches();
  expect(inStock.map((batch) => batch.id)).toEqual([oldBatchId, newBatchId]);
  expect((await getBatch(oldBatchId)).productId).toBe(productId);

  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Tea",
        batchId: newBatchId,
        quantity: 2,
        price: 180,
        amount: 360,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });

  expect(await getBatch(newBatchId)).toMatchObject({
    currentQuantity: 1,
    firstSaleAt: expect.any(String),
  });
  expect(await getBatch(oldBatchId)).toMatchObject({
    currentQuantity: 2,
    firstSaleAt: null,
  });
  expect((await getBatch(newBatchId)).firstSaleAt).not.toBeNull();

  let sales = await salesRepo.fetchSalesEntries();
  expect(sales).toHaveLength(1);
  expect(sales[0]).toMatchObject({
    product: "Tea",
    productId,
    batchId: newBatchId,
    quantity: 2,
    price: 180,
    amount: 360,
    costPrice: 120,
  });
  const product = (await inventoryRepo.fetchProducts()).find(
    (row) => row.id === productId,
  );
  expect(product.stockQuantity).toBe(3);

  // Overselling is rejected without changing stock.
  await expect(
    salesRepo.createSalesBatch({
      items: [
        {
          product: "Tea",
          batchId: newBatchId,
          quantity: 2,
          price: 180,
          amount: 360,
        },
      ],
      paymentType: "cash",
      requireInventory: true,
    }),
  ).rejects.toThrow("Only 1 in stock");
  expect((await getBatch(newBatchId)).currentQuantity).toBe(1);

  // A later failing line rolls back the whole batch sale.
  await expect(
    salesRepo.createSalesBatch({
      items: [
        {
          product: "Tea",
          batchId: oldBatchId,
          quantity: 1,
          price: 150,
          amount: 150,
        },
        {
          product: "Tea",
          batchId: newBatchId,
          quantity: 2,
          price: 180,
          amount: 360,
        },
      ],
      paymentType: "cash",
      requireInventory: true,
    }),
  ).rejects.toThrow("Only 1 in stock");
  expect(await getBatch(oldBatchId)).toMatchObject({ currentQuantity: 2 });
  expect(await getBatch(newBatchId)).toMatchObject({ currentQuantity: 1 });
  expect(await salesRepo.fetchSalesEntries()).toHaveLength(1);
  expect((await salesRepo.fetchSalesSummary()).entryCount).toBe(1);

  // Selling the last unit removes the batch from in-stock choices but keeps
  // its history and blocks further sales.
  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Tea",
        batchId: newBatchId,
        quantity: 1,
        price: 180,
        amount: 180,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  inStock = await stockRepo.fetchInStockBatches();
  expect(inStock.map((batch) => batch.id)).toEqual([oldBatchId]);
  expect((await stockRepo.fetchBatchesForProduct(productId)).map((batch) => batch.id)).toEqual([
    oldBatchId,
    newBatchId,
  ]);
  const history = await stockRepo.fetchBatchHistory(newBatchId);
  expect(history.batch).toMatchObject({
    id: newBatchId,
    currentQuantity: 0,
    removedQuantity: 0,
  });
  expect(history.soldQuantity).toBe(3);
  expect(history.purchases).toHaveLength(1);

  await expect(
    salesRepo.createSalesBatch({
      items: [
        {
          product: "Tea",
          batchId: newBatchId,
          quantity: 1,
          price: 180,
          amount: 180,
        },
      ],
      paymentType: "cash",
      requireInventory: true,
    }),
  ).rejects.toThrow("Only 0 in stock");

  // Changing selling price affects only later sales, not past rows or cost.
  await stockRepo.updateBatchSellingPrice(oldBatchId, 160);
  expect(await getBatch(oldBatchId)).toMatchObject({
    sellingPrice: 160,
    costPrice: 100,
  });
  sales = await salesRepo.fetchSalesEntries();
  expect(sales.find((row) => row.batchId === newBatchId).price).toBe(180);
  expect((await salesRepo.fetchSalesEntries()).every((row) => row.costPrice === 120)).toBe(true);
  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Tea",
        batchId: oldBatchId,
        quantity: 1,
        price: 160,
        amount: 160,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  sales = await salesRepo.fetchSalesEntries();
  const newSale = sales.find((row) => row.batchId === oldBatchId);
  expect(newSale).toMatchObject({ price: 160, costPrice: 100 });
  expect((await getBatch(oldBatchId)).currentQuantity).toBe(1);

  // Deleting a sale restores the batch and never clears first_sale_at.
  const firstSale = sales.find(
    (row) => row.batchId === newBatchId && row.quantity === 2,
  );
  await salesRepo.deleteSalesEntry(firstSale.id);
  expect(await getBatch(newBatchId)).toMatchObject({
    currentQuantity: 2,
    firstSaleAt: expect.any(String),
  });
  expect((await getBatch(newBatchId)).firstSaleAt).not.toBeNull();
  expect(await stockRepo.fetchBatchHistory(newBatchId)).toMatchObject({
    soldQuantity: 1,
  });

  // Legacy productId callers resolve to the oldest in-stock batch.
  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Tea",
        productId,
        quantity: 1,
        price: 150,
        amount: 150,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  expect(await getBatch(oldBatchId)).toMatchObject({ currentQuantity: 0 });
  expect(await getBatch(newBatchId)).toMatchObject({ currentQuantity: 2 });
});

test("free-text sales when strict inventory is off create no product or batch and treat unknown cost as zero", async () => {
  await freshDatabase();

  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Mystery Box",
        quantity: 2,
        price: 30,
        amount: 60,
      },
    ],
    paymentType: "cash",
    requireInventory: false,
  });

  let sales = await salesRepo.fetchSalesEntries();
  expect(sales).toEqual([
    expect.objectContaining({
      product: "Mystery Box",
      productId: null,
      batchId: null,
      quantity: 2,
      price: 30,
      amount: 60,
      costPrice: null,
    }),
  ]);
  expect((await dashboardRepo.fetchDashboardData("today")).unknownCostCount).toBe(1);
  expect(await countRows("products")).toBe(0);
  expect(await countRows("stock_batches")).toBe(0);
  expect(await countRows("stock_deliveries")).toBe(0);
  expect(await countRows("purchase_entries")).toBe(0);
  expect(await dashboardRepo.fetchProfitSummary()).toEqual({
    totalSales: 60,
    totalCost: 0,
    profit: 60,
    unknownCostCount: 1,
  });

  await expect(
    salesRepo.createSalesBatch({
      items: [
        { product: "Unknown", quantity: 1, price: 10, amount: 10 },
      ],
      paymentType: "cash",
      requireInventory: true,
    }),
  ).rejects.toThrow('"Unknown" is not in inventory');
  expect(await salesRepo.fetchSalesEntries()).toHaveLength(1);

  const stocked = await submitStockIn([
    {
      name: "Rice",
      category: "Grain",
      quantity: 5,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);

  // A free-text sale may not bypass a batch that has stock.
  await expect(
    salesRepo.createSalesBatch({
      items: [
        { product: " rice ", quantity: 1, price: 20, amount: 20 },
      ],
      paymentType: "cash",
      requireInventory: false,
    }),
  ).rejects.toThrow("has stock; choose its batch");
  expect(await salesRepo.fetchSalesEntries()).toHaveLength(1);
  expect(await getBatch(stocked.batchIds[0])).toMatchObject({
    currentQuantity: 5,
  });

  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Rice",
        batchId: stocked.batchIds[0],
        quantity: 2,
        price: 20,
        amount: 40,
      },
    ],
    paymentType: "cash",
    requireInventory: false,
  });
  sales = await salesRepo.fetchSalesEntries();
  expect(sales).toHaveLength(2);
  expect(await dashboardRepo.fetchProfitSummary()).toEqual({
    totalSales: 100,
    totalCost: 20,
    profit: 80,
    unknownCostCount: 1,
  });
});

test("corrections are unlimited before first sale, limited to two after, and combined saves count once", async () => {
  await freshDatabase();

  const stocked = await submitStockIn([
    {
      name: "Sugar",
      category: "Grocery",
      quantity: 5,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  const batchId = stocked.batchIds[0];
  const purchaseId = stocked.purchaseIds[0];

  const beforeSale1 = await stockRepo.previewStockIn({
    rows: [
      {
        name: "Sugar",
        category: "Grocery",
        quantity: 1,
        costPrice: 10,
        sellingPrice: 20,
      },
    ],
  });
  expect(beforeSale1[0].matchedBatchId).toBe(batchId);

  // Before any sale there is no limit and no counter increment.
  await stockRepo.correctBatch(batchId, {
    costPrice: 11,
    reason: "typing_mistake",
  });
  await stockRepo.correctBatch(batchId, {
    quantity: { purchaseId, quantity: 6 },
    reason: "miscounted",
  });
  await stockRepo.correctBatch(batchId, {
    costPrice: 12,
    quantity: { deliveryId: stocked.deliveryId, quantity: 7 },
    reason: "wrong_bill",
  });
  await stockRepo.correctBatch(batchId, {
    costPrice: 10,
    reason: "typing_mistake",
  });

  let batch = await getBatch(batchId);
  expect(batch).toMatchObject({
    costPrice: 10,
    receivedQuantity: 7,
    currentQuantity: 7,
    postSaleCostCorrections: 0,
    firstSaleAt: null,
  });
  let purchases = await purchaseRepo.fetchPurchaseEntries();
  expect(purchases[0]).toMatchObject({
    id: purchaseId,
    quantity: 7,
    price: 10,
    amount: 70,
    postSaleQuantityCorrections: 0,
  });
  let audit = await stockRepo.fetchBatchAuditLog(batchId);
  expect(audit).toHaveLength(5);
  expect(audit.every((entry) => entry.bsDate === todayBsDate())).toBe(true);

  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Sugar",
        batchId,
        quantity: 2,
        price: 20,
        amount: 40,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  batch = await getBatch(batchId);
  expect(batch.firstSaleAt).not.toBeNull();
  expect(batch).toMatchObject({ currentQuantity: 5, postSaleCostCorrections: 0 });

  await expect(
    stockRepo.correctBatch(batchId, {
      reason: "other",
      reasonNote: "   ",
      costPrice: 12,
    }),
  ).rejects.toThrow("Describe the reason for Other");
  await expect(
    stockRepo.correctBatch(batchId, {
      reason: "bogus",
      costPrice: 12,
    }),
  ).rejects.toThrow("Choose a correction reason");
  await expect(
    stockRepo.correctBatch(batchId, {
      reason: "typing_mistake",
    }),
  ).rejects.toThrow("Enter a corrected cost or quantity");
  await expect(
    stockRepo.correctBatch(batchId, {
      reason: "typing_mistake",
      costPrice: -1,
    }),
  ).rejects.toThrow("Cost price must be zero or more");
  await expect(
    stockRepo.correctBatch(batchId, {
      reason: "typing_mistake",
      quantity: { quantity: 8 },
    }),
  ).rejects.toThrow("Choose a delivery to correct");
  await expect(
    stockRepo.correctBatch(batchId, {
      reason: "typing_mistake",
      costPrice: 10,
    }),
  ).rejects.toThrow("No changes to save");

  // First post-sale save changes both values and counts as one correction.
  await stockRepo.correctBatch(batchId, {
    costPrice: 13,
    quantity: { purchaseId, quantity: 8 },
    reason: "other",
    reasonNote: "Supplier bill corrected",
  });
  batch = await getBatch(batchId);
  expect(batch).toMatchObject({
    costPrice: 13,
    receivedQuantity: 8,
    currentQuantity: 6,
    postSaleCostCorrections: 1,
  });
  purchases = await purchaseRepo.fetchPurchaseEntries();
  expect(purchases[0]).toMatchObject({
    quantity: 8,
    price: 13,
    amount: 104,
    postSaleQuantityCorrections: 1,
  });
  const saleBefore = (await salesRepo.fetchSalesEntries())[0];
  expect(saleBefore.costPrice).toBe(13);
  audit = await stockRepo.fetchBatchAuditLog(batchId);
  expect(audit).toHaveLength(7);
  const combinedEntries = audit.slice(0, 2);
  expect(combinedEntries.map((entry) => entry.action).sort()).toEqual([
    "cost_correction",
    "quantity_correction",
  ]);
  expect(combinedEntries[0].operationId).toBe(combinedEntries[1].operationId);
  expect(
    combinedEntries.find((entry) => entry.action === "cost_correction"),
  ).toMatchObject({
    oldValue: 10,
    newValue: 13,
    reason: "other",
    reasonNote: "Supplier bill corrected",
  });
  expect(
    combinedEntries.find((entry) => entry.action === "quantity_correction"),
  ).toMatchObject({
    oldValue: 7,
    newValue: 8,
    reason: "other",
    reasonNote: "Supplier bill corrected",
  });

  // A second cost-only correction uses the batch's second cost allowance and
  // does not touch the purchase line's quantity-correction allowance.
  await stockRepo.correctBatch(batchId, {
    costPrice: 14,
    reason: "wrong_bill",
  });
  expect(await getBatch(batchId)).toMatchObject({
    costPrice: 14,
    postSaleCostCorrections: 2,
  });
  purchases = await purchaseRepo.fetchPurchaseEntries();
  expect(purchases[0].postSaleQuantityCorrections).toBe(1);
  expect((await salesRepo.fetchSalesEntries())[0].costPrice).toBe(14);
  const auditCountAfterSecond = (await stockRepo.fetchBatchAuditLog(batchId))
    .length;

  // A third cost correction is blocked, whether cost-only or combined.
  await expect(
    stockRepo.correctBatch(batchId, {
      costPrice: 15,
      reason: "typing_mistake",
    }),
  ).rejects.toThrow("This batch has already used both cost corrections");
  await expect(
    stockRepo.correctBatch(batchId, {
      costPrice: 15,
      quantity: { purchaseId, quantity: 6 },
      reason: "typing_mistake",
    }),
  ).rejects.toThrow("This batch has already used both cost corrections");
  expect(await getBatch(batchId)).toMatchObject({
    costPrice: 14,
    receivedQuantity: 8,
    postSaleCostCorrections: 2,
  });
  expect((await stockRepo.fetchBatchAuditLog(batchId)).length).toBe(
    auditCountAfterSecond,
  );

  // The purchase line still has its own second quantity-correction slot, and
  // the following quantity-only save leaves the cost count alone.
  await stockRepo.correctBatch(batchId, {
    quantity: { purchaseId, quantity: 9 },
    reason: "miscounted",
  });
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 9,
    currentQuantity: 7,
    postSaleCostCorrections: 2,
  });
  purchases = await purchaseRepo.fetchPurchaseEntries();
  expect(purchases[0]).toMatchObject({
    quantity: 9,
    postSaleQuantityCorrections: 2,
  });
  const auditCountAfterQuantityLimit = (
    await stockRepo.fetchBatchAuditLog(batchId)
  ).length;

  // The purchase line's third quantity correction is blocked.
  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { purchaseId, quantity: 10 },
      reason: "miscounted",
    }),
  ).rejects.toThrow(
    "This delivery line has already used both quantity corrections",
  );

  // Deleting the sale does not reset the first-sale flag or either limit.
  const sale = (await salesRepo.fetchSalesEntries())[0];
  await salesRepo.deleteSalesEntry(sale.id);
  expect(await getBatch(batchId)).toMatchObject({
    currentQuantity: 9,
    postSaleCostCorrections: 2,
    firstSaleAt: expect.any(String),
  });
  expect((await purchaseRepo.fetchPurchaseEntries())[0]).toMatchObject({
    quantity: 9,
    postSaleQuantityCorrections: 2,
  });
  await expect(
    stockRepo.correctBatch(batchId, {
      costPrice: 15,
      reason: "typing_mistake",
    }),
  ).rejects.toThrow("This batch has already used both cost corrections");
  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { purchaseId, quantity: 10 },
      reason: "typing_mistake",
    }),
  ).rejects.toThrow(
    "This delivery line has already used both quantity corrections",
  );
  expect((await stockRepo.fetchBatchAuditLog(batchId)).length).toBe(
    auditCountAfterQuantityLimit,
  );
});

test("entering a missing cost for the first time after a sale does not use a correction", async () => {
  await freshDatabase();

  const stocked = await submitStockIn([
    {
      name: "Loose Tea",
      quantity: 5,
      costPrice: null,
      sellingPrice: 20,
    },
  ]);
  const batchId = stocked.batchIds[0];

  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Loose Tea",
        batchId,
        quantity: 1,
        price: 20,
        amount: 20,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  expect((await salesRepo.fetchSalesEntries())[0].costPrice).toBeNull();
  const unknownCostProfit = await dashboardRepo.fetchProfitSummary();
  expect(unknownCostProfit.totalCost).toBe(0);
  expect(unknownCostProfit.unknownCostCount).toBe(1);
  expect((await dashboardRepo.fetchDashboardData("today")).unknownCostCount).toBe(1);

  const purchaseId = stocked.purchaseIds[0];
  await stockRepo.correctBatch(batchId, {
    costPrice: 7,
    quantity: { purchaseId, quantity: 6 },
    reason: "typing_mistake",
  });
  let batch = await getBatch(batchId);
  expect(batch).toMatchObject({
    costPrice: 7,
    receivedQuantity: 6,
    currentQuantity: 5,
    postSaleCostCorrections: 0,
  });
  expect((await dashboardRepo.fetchProfitSummary()).unknownCostCount).toBe(0);
  expect((await dashboardRepo.fetchDashboardData("today")).unknownCostCount).toBe(0);
  expect((await salesRepo.fetchSalesEntries())[0].costPrice).toBe(7);
  expect((await purchaseRepo.fetchPurchaseEntries())[0]).toMatchObject({
    quantity: 6,
    price: 7,
    amount: 42,
    postSaleQuantityCorrections: 1,
  });

  // Two subsequent normal cost corrections are still available.
  await stockRepo.correctBatch(batchId, {
    costPrice: 8,
    reason: "miscounted",
  });
  await stockRepo.correctBatch(batchId, {
    costPrice: 9,
    reason: "wrong_bill",
  });
  batch = await getBatch(batchId);
  expect(batch).toMatchObject({ costPrice: 9, postSaleCostCorrections: 2 });
  await expect(
    stockRepo.correctBatch(batchId, {
      costPrice: 10,
      reason: "typing_mistake",
    }),
  ).rejects.toThrow("This batch has already used both cost corrections");
});

test("cost correction updates the batch, all delivery purchase rows, and past sales atomically", async () => {
  await freshDatabase();

  const delivery1 = await submitStockIn([
    {
      name: "Rice",
      category: "Grain",
      quantity: 4,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  const batchId = delivery1.batchIds[0];
  const delivery2 = await submitStockIn([
    {
      name: "Rice",
      category: "Grain",
      quantity: 2,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  expect(delivery2.batchIds).toEqual([batchId]);
  expect((await purchaseRepo.fetchPurchaseEntries()).length).toBe(2);

  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Rice",
        batchId,
        quantity: 1,
        price: 20,
        amount: 20,
      },
      {
        product: "Rice",
        batchId,
        quantity: 2,
        price: 20,
        amount: 40,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });

  const salesBefore = await salesRepo.fetchSalesEntries();
  expect(salesBefore).toHaveLength(2);
  expect(salesBefore.every((row) => row.costPrice === 10)).toBe(true);
  expect(await dashboardRepo.fetchProfitSummary()).toEqual({
    totalSales: 60,
    totalCost: 30,
    profit: 30,
    unknownCostCount: 0,
  });

  await stockRepo.correctBatch(batchId, {
    costPrice: 15,
    reason: "wrong_bill",
  });

  expect(await getBatch(batchId)).toMatchObject({
    costPrice: 15,
    receivedQuantity: 6,
    currentQuantity: 3,
    postSaleCostCorrections: 1,
  });
  const purchases = await purchaseRepo.fetchPurchaseEntries();
  expect(purchases).toHaveLength(2);
  expect(
    purchases
      .map((row) => ({
        quantity: row.quantity,
        price: row.price,
        amount: row.amount,
      }))
      .sort((a, b) => a.quantity - b.quantity),
  ).toEqual([
    { quantity: 2, price: 15, amount: 30 },
    { quantity: 4, price: 15, amount: 60 },
  ]);
  expect((await purchaseRepo.fetchPurchaseSummary()).totalAmount).toBe(90);

  const salesAfter = await salesRepo.fetchSalesEntries();
  expect(salesAfter.every((row) => row.costPrice === 15)).toBe(true);
  expect(await dashboardRepo.fetchProfitSummary()).toEqual({
    totalSales: 60,
    totalCost: 45,
    profit: 15,
    unknownCostCount: 0,
  });

  const auditAfterFirst = await stockRepo.fetchBatchAuditLog(batchId);
  expect(auditAfterFirst).toHaveLength(1);
  expect(auditAfterFirst[0]).toMatchObject({
    action: "cost_correction",
    field: "cost_price",
    oldValue: 10,
    newValue: 15,
    reason: "wrong_bill",
    bsDate: todayBsDate(),
  });

  // A combined save that fails the quantity floor rolls back its cost change.
  const purchaseRows = await purchaseRepo.fetchPurchaseEntries();
  const fourUnitPurchase = purchaseRows.find((row) => row.quantity === 4);
  await expect(
    stockRepo.correctBatch(batchId, {
      costPrice: 99,
      quantity: { purchaseId: fourUnitPurchase.id, quantity: 0 },
      reason: "miscounted",
    }),
  ).rejects.toThrow(
    "Received quantity cannot drop below sold and removed stock",
  );
  expect(await getBatch(batchId)).toMatchObject({
    costPrice: 15,
    receivedQuantity: 6,
    currentQuantity: 3,
    postSaleCostCorrections: 1,
  });
  expect(
    (await purchaseRepo.fetchPurchaseEntries()).every(
      (row) =>
        row.price === 15 && row.postSaleQuantityCorrections === 0,
    ),
  ).toBe(true);
  expect(
    (await salesRepo.fetchSalesEntries()).every((row) => row.costPrice === 15),
  ).toBe(true);
  expect((await stockRepo.fetchBatchAuditLog(batchId)).length).toBe(1);

  // A second valid correction is allowed and capped afterwards.
  await stockRepo.correctBatch(batchId, {
    costPrice: 16,
    reason: "typing_mistake",
  });
  expect(await getBatch(batchId)).toMatchObject({
    costPrice: 16,
    postSaleCostCorrections: 2,
  });
  await expect(
    stockRepo.correctBatch(batchId, {
      costPrice: 17,
      reason: "typing_mistake",
    }),
  ).rejects.toThrow("This batch has already used both cost corrections");
});

test("quantity correction targets a chosen delivery line, updates totals, and cannot drop below sold plus removed", async () => {
  await freshDatabase();

  const delivery1 = await submitStockIn([
    {
      name: "Sugar",
      category: "Grocery",
      quantity: 5,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  const batchId = delivery1.batchIds[0];
  const delivery2 = await submitStockIn([
    {
      name: "Sugar",
      category: "Grocery",
      quantity: 3,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  expect(delivery2.batchIds).toEqual([batchId]);
  const purchase1 = delivery1.purchaseIds[0];
  const purchase2 = delivery2.purchaseIds[0];
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 8,
    currentQuantity: 8,
    postSaleCostCorrections: 0,
  });

  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Sugar",
        batchId,
        quantity: 2,
        price: 20,
        amount: 40,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  await stockRepo.removeStock(batchId, { quantity: 3, reason: "damaged" });
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 8,
    currentQuantity: 3,
    removedQuantity: 3,
    postSaleCostCorrections: 0,
  });

  // Correct the second delivery line down from 3 to 2.
  await stockRepo.correctBatch(batchId, {
    quantity: { deliveryId: delivery2.deliveryId, quantity: 2 },
    reason: "miscounted",
  });
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 7,
    currentQuantity: 2,
    removedQuantity: 3,
    postSaleCostCorrections: 0,
  });
  let purchases = await purchaseRepo.fetchPurchaseEntries();
  expect(purchases.find((row) => row.id === purchase1)).toMatchObject({
    quantity: 5,
    amount: 50,
    postSaleQuantityCorrections: 0,
  });
  expect(purchases.find((row) => row.id === purchase2)).toMatchObject({
    quantity: 2,
    amount: 20,
    postSaleQuantityCorrections: 1,
  });
  expect(await purchaseRepo.fetchPurchaseSummary()).toEqual({
    totalAmount: 70,
    totalQuantity: 7,
    entryCount: 2,
  });
  const productId = (await getBatch(batchId)).productId;
  const product = (await inventoryRepo.fetchProducts()).find(
    (row) => row.id === productId,
  );
  expect(product.stockQuantity).toBe(2);

  // Floor is sold (2) + removed (3) = 5. Correcting delivery 1 from 5 to 2
  // would drop received to 4, which must fail and leave rows untouched.
  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { deliveryId: delivery1.deliveryId, quantity: 2 },
      reason: "typing_mistake",
    }),
  ).rejects.toThrow(
    "Received quantity cannot drop below sold and removed stock",
  );
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 7,
    currentQuantity: 2,
    postSaleCostCorrections: 0,
  });
  purchases = await purchaseRepo.fetchPurchaseEntries();
  expect(purchases.find((row) => row.id === purchase1)).toMatchObject({
    quantity: 5,
    postSaleQuantityCorrections: 0,
  });
  expect(purchases.find((row) => row.id === purchase2)).toMatchObject({
    postSaleQuantityCorrections: 1,
  });
  expect((await stockRepo.fetchBatchAuditLog(batchId)).length).toBe(2);

  // Dropping to exactly the floor (received 5) is allowed.
  await stockRepo.correctBatch(batchId, {
    quantity: { purchaseId: purchase1, quantity: 3 },
    reason: "wrong_bill",
  });
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 5,
    currentQuantity: 0,
    postSaleCostCorrections: 0,
  });
  expect(await purchaseRepo.fetchPurchaseSummary()).toEqual({
    totalAmount: 50,
    totalQuantity: 5,
    entryCount: 2,
  });
  purchases = await purchaseRepo.fetchPurchaseEntries();
  expect(purchases.find((row) => row.id === purchase1)).toMatchObject({
    postSaleQuantityCorrections: 1,
  });
  expect(purchases.find((row) => row.id === purchase2)).toMatchObject({
    postSaleQuantityCorrections: 1,
  });

  // Missing delivery/purchase lines are rejected.
  const otherBatch = await submitStockIn([
    {
      name: "Other",
      quantity: 1,
      costPrice: 5,
      sellingPrice: 10,
    },
  ]);
  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { purchaseId: otherBatch.purchaseIds[0], quantity: 1 },
      reason: "typing_mistake",
    }),
  ).rejects.toThrow("Delivery line not found for this batch");
  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { deliveryId: 999999, quantity: 1 },
      reason: "typing_mistake",
    }),
  ).rejects.toThrow("Delivery line not found for this batch");
  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { purchaseId: purchase1, quantity: -1 },
      reason: "typing_mistake",
    }),
  ).rejects.toThrow("Quantity must be zero or more");
});

test("two deliveries merged into one batch each get their own two post-sale quantity corrections", async () => {
  await freshDatabase();

  const delivery1 = await submitStockIn(
    [
      {
        name: "Sugar",
        category: "Grocery",
        quantity: 5,
        costPrice: 10,
        sellingPrice: 20,
      },
    ],
    "Acme",
  );
  const delivery2 = await submitStockIn(
    [
      {
        name: "Sugar",
        category: "Grocery",
        quantity: 3,
        costPrice: 10,
        sellingPrice: 20,
      },
    ],
    "Acme",
  );
  const batchId = delivery1.batchIds[0];
  expect(delivery2.batchIds).toEqual([batchId]);
  const line1 = delivery1.purchaseIds[0];
  const line2 = delivery2.purchaseIds[0];

  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Sugar",
        batchId,
        quantity: 1,
        price: 20,
        amount: 20,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 8,
    currentQuantity: 7,
    firstSaleAt: expect.any(String),
    postSaleCostCorrections: 0,
  });

  // First delivery line can be quantity-corrected twice.
  await stockRepo.correctBatch(batchId, {
    quantity: { purchaseId: line1, quantity: 4 },
    reason: "typing_mistake",
  });
  await stockRepo.correctBatch(batchId, {
    quantity: { purchaseId: line1, quantity: 3 },
    reason: "miscounted",
  });
  // Its third quantity correction is rejected.
  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { purchaseId: line1, quantity: 4 },
      reason: "wrong_bill",
    }),
  ).rejects.toThrow(
    "This delivery line has already used both quantity corrections",
  );

  // The second delivery line has its own untouched two-correction allowance.
  let purchases = await purchaseRepo.fetchPurchaseEntries();
  expect(purchases.find((row) => row.id === line1)).toMatchObject({
    quantity: 3,
    postSaleQuantityCorrections: 2,
  });
  expect(purchases.find((row) => row.id === line2)).toMatchObject({
    quantity: 3,
    postSaleQuantityCorrections: 0,
  });

  await stockRepo.correctBatch(batchId, {
    quantity: { purchaseId: line2, quantity: 2 },
    reason: "miscounted",
  });
  await stockRepo.correctBatch(batchId, {
    quantity: { purchaseId: line2, quantity: 4 },
    reason: "wrong_bill",
  });
  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { purchaseId: line2, quantity: 3 },
      reason: "typing_mistake",
    }),
  ).rejects.toThrow(
    "This delivery line has already used both quantity corrections",
  );

  purchases = await purchaseRepo.fetchPurchaseEntries();
  expect(purchases.find((row) => row.id === line1)).toMatchObject({
    quantity: 3,
    postSaleQuantityCorrections: 2,
  });
  expect(purchases.find((row) => row.id === line2)).toMatchObject({
    quantity: 4,
    postSaleQuantityCorrections: 2,
  });
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 7,
    currentQuantity: 6,
    postSaleCostCorrections: 0,
  });

  // A combined correction on the first line still uses one cost slot from the
  // batch and is blocked for quantity because that line is already capped.
  await expect(
    stockRepo.correctBatch(batchId, {
      costPrice: 12,
      quantity: { purchaseId: line1, quantity: 4 },
      reason: "wrong_bill",
    }),
  ).rejects.toThrow(
    "This delivery line has already used both quantity corrections",
  );
  expect(await getBatch(batchId)).toMatchObject({
    costPrice: 10,
    postSaleCostCorrections: 0,
  });
});

test("removal is capped at current stock, requires a reason, records audit, and does not count as a correction", async () => {
  await freshDatabase();

  const stocked = await submitStockIn([
    {
      name: "Sugar",
      category: "Grocery",
      quantity: 5,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  const batchId = stocked.batchIds[0];

  expect(await dashboardRepo.fetchProfitSummary()).toEqual({
    totalSales: 0,
    totalCost: 0,
    profit: 0,
    unknownCostCount: 0,
  });

  await stockRepo.removeStock(batchId, { quantity: 2, reason: "damaged" });
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 5,
    currentQuantity: 3,
    removedQuantity: 2,
    postSaleCostCorrections: 0,
    firstSaleAt: null,
  });
  expect(await purchaseRepo.fetchPurchaseSummary()).toEqual({
    totalAmount: 50,
    totalQuantity: 5,
    entryCount: 1,
  });
  const productId = (await getBatch(batchId)).productId;
  const product = (await inventoryRepo.fetchProducts()).find(
    (row) => row.id === productId,
  );
  expect(product.stockQuantity).toBe(3);
  expect((await inventoryRepo.fetchProductSummary()).totalStockValue).toBe(30);

  // Removed stock does not change profit/COGS because it creates no sale or
  // purchase row, only reducing stock units and stock value.
  expect(await dashboardRepo.fetchProfitSummary()).toEqual({
    totalSales: 0,
    totalCost: 0,
    profit: 0,
    unknownCostCount: 0,
  });

  await expect(
    stockRepo.removeStock(batchId, { quantity: 4, reason: "damaged" }),
  ).rejects.toThrow("Cannot remove more than the current stock");
  await expect(
    stockRepo.removeStock(batchId, { quantity: 0, reason: "damaged" }),
  ).rejects.toThrow("Quantity must be greater than zero");
  await expect(
    stockRepo.removeStock(batchId, { quantity: 1, reason: "bogus" }),
  ).rejects.toThrow("Choose a removal reason");
  await expect(
    stockRepo.removeStock(batchId, {
      quantity: 1,
      reason: "other",
      reasonNote: "  ",
    }),
  ).rejects.toThrow("Describe the reason for Other");
  expect(await getBatch(batchId)).toMatchObject({
    currentQuantity: 3,
    removedQuantity: 2,
  });
  expect((await stockRepo.fetchBatchAuditLog(batchId)).length).toBe(1);

  await stockRepo.removeStock(batchId, {
    quantity: 1,
    reason: "other",
    reasonNote: "Water damage",
  });
  let audit = await stockRepo.fetchBatchAuditLog(batchId);
  expect(audit).toHaveLength(2);
  expect(audit[0]).toMatchObject({
    action: "stock_removal",
    field: "current_quantity",
    oldValue: 3,
    newValue: 2,
    reason: "other",
    reasonNote: "Water damage",
    bsDate: todayBsDate(),
  });
  expect(await getBatch(batchId)).toMatchObject({
    currentQuantity: 2,
    removedQuantity: 3,
    postSaleCostCorrections: 0,
  });

  // After a sale, removal still works even when both corrections are used and
  // leaves the correction count unchanged.
  const batchTwo = await submitStockIn([
    {
      name: "Tea",
      quantity: 10,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  const teaBatchId = batchTwo.batchIds[0];
  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Tea",
        batchId: teaBatchId,
        quantity: 2,
        price: 20,
        amount: 40,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  await stockRepo.correctBatch(teaBatchId, {
    costPrice: 11,
    reason: "typing_mistake",
  });
  await stockRepo.correctBatch(teaBatchId, {
    quantity: { purchaseId: batchTwo.purchaseIds[0], quantity: 9 },
    reason: "miscounted",
  });
  expect(await getBatch(teaBatchId)).toMatchObject({
    postSaleCostCorrections: 1,
    currentQuantity: 7,
  });
  expect((await purchaseRepo.fetchPurchaseEntries())[0]).toMatchObject({
    postSaleQuantityCorrections: 1,
  });

  await stockRepo.removeStock(teaBatchId, {
    quantity: 3,
    reason: "returned_to_supplier",
  });
  expect(await getBatch(teaBatchId)).toMatchObject({
    postSaleCostCorrections: 1,
    receivedQuantity: 9,
    currentQuantity: 4,
    removedQuantity: 3,
  });
  expect((await purchaseRepo.fetchPurchaseEntries())[0]).toMatchObject({
    postSaleQuantityCorrections: 1,
  });
  audit = await stockRepo.fetchBatchAuditLog(teaBatchId);
  expect(audit[0]).toMatchObject({
    action: "stock_removal",
    oldValue: 7,
    newValue: 4,
    reason: "returned_to_supplier",
  });
});

test("purchase deletion adjusts batch before first sale and is rejected after first sale or when the stock floor prevents it", async () => {
  await freshDatabase();

  const delivery1 = await submitStockIn([
    {
      name: "Sugar",
      category: "Grocery",
      quantity: 5,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  const batchId = delivery1.batchIds[0];
  const delivery2 = await submitStockIn([
    {
      name: "Sugar",
      category: "Grocery",
      quantity: 3,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  expect(delivery2.batchIds).toEqual([batchId]);
  const purchase2 = (await purchaseRepo.fetchPurchaseEntries()).find(
    (row) => row.deliveryId === delivery2.deliveryId,
  );

  await purchaseRepo.deletePurchaseEntry(purchase2.id);
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 5,
    currentQuantity: 5,
    firstSaleAt: null,
  });
  expect(await purchaseRepo.fetchPurchaseSummary()).toEqual({
    totalAmount: 50,
    totalQuantity: 5,
    entryCount: 1,
  });
  expect((await stockRepo.fetchStockDeliveries()).map((d) => d.id)).toEqual([
    delivery1.deliveryId,
  ]);

  // A removal floor prevents deleting the remaining purchase.
  await stockRepo.removeStock(batchId, { quantity: 2, reason: "damaged" });
  const remainingPurchase = (await purchaseRepo.fetchPurchaseEntries())[0];
  await expect(
    purchaseRepo.deletePurchaseEntry(remainingPurchase.id),
  ).rejects.toThrow(
    "Cannot delete purchase because some stock has already been sold or removed",
  );
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 5,
    currentQuantity: 3,
    removedQuantity: 2,
  });

  // A first sale locks deletion even if that sale is later deleted.
  const tea = await submitStockIn([
    {
      name: "Tea",
      quantity: 4,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  const teaBatchId = tea.batchIds[0];
  const teaPurchaseId = tea.purchaseIds[0];
  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Tea",
        batchId: teaBatchId,
        quantity: 1,
        price: 20,
        amount: 20,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  await expect(
    purchaseRepo.deletePurchaseEntry(teaPurchaseId),
  ).rejects.toThrow("Cannot delete a purchase after the batch has sales");

  const teaSale = (await salesRepo.fetchSalesEntries()).find(
    (row) => row.batchId === teaBatchId,
  );
  await salesRepo.deleteSalesEntry(teaSale.id);
  await expect(
    purchaseRepo.deletePurchaseEntry(teaPurchaseId),
  ).rejects.toThrow("Cannot delete a purchase after the batch has sales");

  // Deleting the only purchase of an untouched batch removes the empty batch
  // and delivery but keeps the catalog product with zero stock.
  const empty = await submitStockIn([
    {
      name: "Empty",
      quantity: 3,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  const emptyPurchase = empty.purchaseIds[0];
  const emptyBatchId = empty.batchIds[0];
  const emptyProductId = (await getBatch(emptyBatchId)).productId;
  await purchaseRepo.deletePurchaseEntry(emptyPurchase);
  expect(await getBatch(emptyBatchId)).toBeUndefined();
  expect(await stockRepo.fetchStockDeliveries()).toHaveLength(2);
  const emptyProduct = (await inventoryRepo.fetchProducts()).find(
    (row) => row.id === emptyProductId,
  );
  expect(emptyProduct.stockQuantity).toBe(0);
});

test("stock never goes negative under sales, corrections, removals, deletions, or raw constraints", async () => {
  await freshDatabase();

  const stocked = await submitStockIn([
    {
      name: "Sugar",
      quantity: 5,
      costPrice: 10,
      sellingPrice: 20,
    },
  ]);
  const batchId = stocked.batchIds[0];
  const purchaseId = stocked.purchaseIds[0];

  await expect(
    salesRepo.createSalesBatch({
      items: [
        {
          product: "Sugar",
          batchId,
          quantity: 6,
          price: 20,
          amount: 120,
        },
      ],
      paymentType: "cash",
      requireInventory: true,
    }),
  ).rejects.toThrow("Only 5 in stock");
  expect(await getBatch(batchId)).toMatchObject({ currentQuantity: 5 });
  expect(await salesRepo.fetchSalesEntries()).toHaveLength(0);

  await expect(
    stockRepo.removeStock(batchId, { quantity: 6, reason: "damaged" }),
  ).rejects.toThrow("Cannot remove more than the current stock");
  expect(await getBatch(batchId)).toMatchObject({
    currentQuantity: 5,
    removedQuantity: 0,
  });

  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { purchaseId, quantity: -1 },
      reason: "miscounted",
    }),
  ).rejects.toThrow("Quantity must be zero or more");

  await expect(
    salesRepo.createSalesBatch({
      items: [
        {
          product: "Sugar",
          batchId,
          quantity: 3,
          price: 20,
          amount: 60,
        },
      ],
      paymentType: "cash",
      requireInventory: true,
    }),
  ).resolves.toBeUndefined();
  expect(await getBatch(batchId)).toMatchObject({
    currentQuantity: 2,
    firstSaleAt: expect.any(String),
  });

  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { purchaseId, quantity: 2 },
      reason: "miscounted",
    }),
  ).rejects.toThrow(
    "Received quantity cannot drop below sold and removed stock",
  );

  // Raw schema checks reject negative/out-of-range stock as a last line of
  // defense.
  await expect(
    activeAdapter.runAsync(
      "UPDATE stock_batches SET current_quantity = -1 WHERE id = ?",
      batchId,
    ),
  ).rejects.toThrow();
  await expect(
    activeAdapter.runAsync(
      "UPDATE stock_batches SET received_quantity = -1 WHERE id = ?",
      batchId,
    ),
  ).rejects.toThrow();
  await expect(
    activeAdapter.runAsync(
      "UPDATE stock_batches SET removed_quantity = -1 WHERE id = ?",
      batchId,
    ),
  ).rejects.toThrow();
  await expect(
    activeAdapter.runAsync(
      "UPDATE stock_batches SET post_sale_cost_corrections = 3 WHERE id = ?",
      batchId,
    ),
  ).rejects.toThrow();
  await expect(
    activeAdapter.runAsync(
      "UPDATE products SET stock_quantity = -1 WHERE id = ?",
      (await getBatch(batchId)).productId,
    ),
  ).rejects.toThrow();
});

test("batches, deliveries, corrections, removals, audits, and sales are owner-isolated", async () => {
  await freshDatabase();

  const aStock = await submitStockIn(
    [
      {
        name: "Sugar",
        category: "Grocery",
        quantity: 5,
        costPrice: 10,
        sellingPrice: 20,
      },
    ],
    "Acme",
  );
  const aBatchId = aStock.batchIds[0];
  const aProductId = (await getBatch(aBatchId)).productId;
  await stockRepo.removeStock(aBatchId, { quantity: 1, reason: "damaged" });
  const aBatchBefore = await getRawBatch(aBatchId);

  ownership.setActiveOwnerId("account-b");
  const bStock = await submitStockIn(
    [
      {
        name: "Sugar",
        category: "Grocery",
        quantity: 4,
        costPrice: 10,
        sellingPrice: 20,
      },
    ],
    "Acme",
  );
  const bBatchId = bStock.batchIds[0];
  expect(bBatchId).not.toBe(aBatchId);
  expect((await getBatch(bBatchId)).productId).not.toBe(aProductId);
  expect(await getBatch(bBatchId)).toMatchObject({
    receivedQuantity: 4,
    currentQuantity: 4,
    removedQuantity: 0,
  });

  // B sees only its own batch, delivery, history, and audit log.
  expect((await stockRepo.fetchInStockBatches()).map((b) => b.id)).toEqual([
    bBatchId,
  ]);
  expect((await stockRepo.fetchBatchesForProduct()).map((b) => b.id)).toEqual([
    bBatchId,
  ]);
  expect((await stockRepo.fetchStockDeliveries()).map((d) => d.id)).toEqual([
    bStock.deliveryId,
  ]);
  expect(await stockRepo.fetchBatchHistory(aBatchId)).toBeNull();
  expect(await stockRepo.fetchBatchAuditLog(aBatchId)).toEqual([]);
  expect(await salesRepo.fetchSalesEntries()).toEqual([]);
  expect(await purchaseRepo.fetchPurchaseEntries()).toHaveLength(1);

  // B cannot mutate A's batch in any way.
  await expect(
    stockRepo.updateBatchSellingPrice(aBatchId, 999),
  ).rejects.toThrow("Batch not found");
  await expect(
    stockRepo.correctBatch(aBatchId, {
      costPrice: 99,
      reason: "typing_mistake",
    }),
  ).rejects.toThrow("Batch not found");
  await expect(
    stockRepo.removeStock(aBatchId, { quantity: 1, reason: "damaged" }),
  ).rejects.toThrow("Batch not found");
  await expect(
    salesRepo.createSalesBatch({
      items: [
        {
          product: "Sugar",
          batchId: aBatchId,
          quantity: 1,
          price: 20,
          amount: 20,
        },
      ],
      paymentType: "cash",
      requireInventory: true,
    }),
  ).rejects.toThrow("no longer in inventory");
  await expect(
    salesRepo.createSalesBatch({
      items: [
        {
          product: "Sugar",
          productId: aProductId,
          quantity: 1,
          price: 20,
          amount: 20,
        },
      ],
      paymentType: "cash",
      requireInventory: true,
    }),
  ).rejects.toThrow("no longer in inventory");

  // B's own sale uses its batch and cannot touch A's stock.
  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Sugar",
        batchId: bBatchId,
        quantity: 1,
        price: 20,
        amount: 20,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  expect(await getBatch(bBatchId)).toMatchObject({ currentQuantity: 3 });

  ownership.setActiveOwnerId("account-a");
  expect(await getRawBatch(aBatchId)).toEqual(aBatchBefore);
  expect(await getBatch(aBatchId)).toMatchObject({
    costPrice: 10,
    sellingPrice: 20,
    receivedQuantity: 5,
    currentQuantity: 4,
    removedQuantity: 1,
  });
  expect((await stockRepo.fetchInStockBatches()).map((b) => b.id)).toEqual([
    aBatchId,
  ]);
  expect((await stockRepo.fetchStockDeliveries()).map((d) => d.id)).toEqual([
    aStock.deliveryId,
  ]);
  expect(await stockRepo.fetchBatchAuditLog(bBatchId)).toEqual([]);
  expect(await stockRepo.fetchBatchAuditLog(aBatchId)).toHaveLength(1);
  expect(await salesRepo.fetchSalesEntries()).toEqual([]);
});

test("stock search matches product name, category, batch supplier, and exposes batch category on deliveries", async () => {
  await freshDatabase();

  await submitStockIn(
    [
      {
        name: "Sugar",
        category: "Grocery",
        quantity: 5,
        costPrice: 90,
        sellingPrice: 120,
      },
      {
        name: "Rice",
        category: "Grain",
        quantity: 3,
        costPrice: 50,
        sellingPrice: 70,
      },
    ],
    "Acme Traders",
  );

  const namesFor = async (search) =>
    (await inventoryRepo.fetchProductsPage(50, 0, search)).map(
      (product) => product.name,
    );

  expect(await namesFor("sugar")).toEqual(["Sugar"]);
  expect(await namesFor("grocery")).toEqual(["Sugar"]);
  expect(await namesFor("acme")).toHaveLength(2);
  expect(await namesFor("missing")).toEqual([]);

  const deliveries = await stockRepo.fetchStockDeliveries();
  expect(deliveries).toHaveLength(1);
  expect(
    deliveries[0].items.map((item) => [item.product, item.category]),
  ).toEqual([
    ["Sugar", "Grocery"],
    ["Rice", "Grain"],
  ]);
});

test("sales batch helpers select oldest, reject ambiguous names, omit cost, and plan explicit splits", () => {
  const base = {
    productId: 1,
    category: "Grocery",
    supplier: "Acme",
    sellingPrice: 20,
    currentQuantity: 3,
    costPrice: 11,
  };
  const batches = [
    salesBatchUtils.toSalesBatchOption({
      ...base,
      id: 1,
      name: "Tea",
      currentQuantity: 0,
      createdAt: "2027-01-01 09:00:00",
    }),
    salesBatchUtils.toSalesBatchOption({
      ...base,
      id: 2,
      name: "Tea",
      createdAt: "2027-01-03 09:00:00",
    }),
    salesBatchUtils.toSalesBatchOption({
      ...base,
      id: 3,
      name: "Tea",
      createdAt: "2027-01-02 09:00:00",
    }),
  ];

  // Cost is intentionally omitted from the sale-screen batch shape.
  expect("costPrice" in batches[0]).toBe(false);
  expect(batches.map((batch) => batch.id)).toEqual([1, 2, 3]);

  // Only in-stock batches resolve, matching trimmed/case-insensitive names;
  // the oldest delivery is preselected.
  expect(salesBatchUtils.findInStockBatchesByName(batches, " tea ").map((b) => b.id)).toEqual([
    3, 2,
  ]);
  expect(
    salesBatchUtils.resolveOldestBatchForTypedName(batches, " TEA ")?.id,
  ).toBe(3);

  // Same-named products in different categories are ambiguous by name alone.
  const duplicateProductBatches = [
    ...batches,
    salesBatchUtils.toSalesBatchOption({
      ...base,
      id: 4,
      productId: 2,
      name: "Tea",
      category: "Drinks",
      createdAt: "2027-01-04 09:00:00",
    }),
  ];
  expect(
    salesBatchUtils.resolveOldestBatchForTypedName(duplicateProductBatches, "Tea"),
  ).toBeNull();

  // Over-stock is never split silently: planning reports the available amount
  // and the other batch, and only offers unused batches.
  const plan = salesBatchUtils.planBatchSplit({
    batches: duplicateProductBatches,
    productName: "Tea",
    currentBatchId: 3,
    requestedQuantity: 5,
    availableQuantity: 3,
    usedBatchIds: [3],
  });
  expect(plan).toMatchObject({
    currentQuantity: 3,
    remainingQuantity: 2,
    nextBatch: expect.objectContaining({ id: 2 }),
  });
  // A split never crosses into a different same-named product (category).
  expect(
    salesBatchUtils.planBatchSplit({
      batches: duplicateProductBatches.filter((batch) => batch.id !== 2),
      productName: "Tea",
      currentBatchId: 3,
      requestedQuantity: 5,
      availableQuantity: 3,
      usedBatchIds: [3],
    })?.nextBatch,
  ).toBeNull();
  expect(
    salesBatchUtils.planBatchSplit({
      batches,
      productName: "Tea",
      currentBatchId: 3,
      requestedQuantity: 5,
      availableQuantity: 3,
      usedBatchIds: [3, 2],
    })?.nextBatch,
  ).toBeNull();
  expect(
    salesBatchUtils.planBatchSplit({
      batches,
      productName: "Tea",
      currentBatchId: 3,
      requestedQuantity: 3,
      availableQuantity: 3,
    }),
  ).toBeNull();

  // Duplicate-name category display helpers normalize case and trim.
  expect([...productNameUtils.buildDuplicateNameSet(["Tea", " tea ", "Sugar"])]).toEqual([
    "tea",
  ]);
  expect(productNameUtils.categoryDisplayLabel("  Grocery ")).toBe("Grocery");
  expect(productNameUtils.categoryDisplayLabel(null)).toBe("No category");
});

test("same-name products stay distinct, duplicate-name lookup is owner-scoped, and udharo sales use the selected batch", async () => {
  await freshDatabase();

  const stocked = await submitStockIn([
    {
      name: "Oil",
      category: "Hair",
      quantity: 3,
      costPrice: 10,
      sellingPrice: 20,
    },
    {
      name: "Oil",
      category: "Kitchen",
      quantity: 4,
      costPrice: 15,
      sellingPrice: 25,
    },
  ]);
  expect(await inventoryRepo.fetchDuplicateProductNames()).toEqual(["oil"]);

  const batches = await stockRepo.fetchInStockBatches();
  expect(batches).toHaveLength(2);
  const hairBatch = batches.find((batch) => batch.category === "Hair");
  const kitchenBatch = batches.find((batch) => batch.category === "Kitchen");
  expect(hairBatch?.productId).not.toBe(kitchenBatch?.productId);

  // Udharo sales follow the same batch selection, stock, price, and cost rules
  // as cash sales.
  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Oil",
        batchId: kitchenBatch.id,
        quantity: 2,
        price: 25,
        amount: 50,
      },
    ],
    paymentType: "udharo",
    customer: "Sita",
    requireInventory: true,
  });
  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Oil",
        batchId: hairBatch.id,
        quantity: 1,
        price: 20,
        amount: 20,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });

  expect(await getBatch(kitchenBatch.id)).toMatchObject({ currentQuantity: 2 });
  expect(await getBatch(hairBatch.id)).toMatchObject({ currentQuantity: 2 });
  const sales = await salesRepo.fetchSalesEntries();
  expect(sales).toHaveLength(2);
  expect(sales.find((row) => row.batchId === kitchenBatch.id)).toMatchObject({
    product: "Oil",
    category: "Kitchen",
    quantity: 2,
    price: 25,
    costPrice: 15,
    customer: "Sita",
  });
  expect(sales.find((row) => row.batchId === hairBatch.id)).toMatchObject({
    product: "Oil",
    category: "Hair",
    costPrice: 10,
  });
  const udharo = await activeAdapter.getFirstAsync(
    "SELECT name, amount FROM udharo_entries WHERE owner_id = ?",
    "account-a",
  );
  expect(udharo).toEqual({ name: "Sita", amount: 50 });

  // A free-text sale still cannot bypass either in-stock same-name product.
  await expect(
    salesRepo.createSalesBatch({
      items: [{ product: " oil ", quantity: 1, price: 20, amount: 20 }],
      paymentType: "cash",
      requireInventory: false,
    }),
  ).rejects.toThrow("has stock; choose its batch");

  // Another owner with a single product named Oil has no duplicate-name match,
  // and only sees their own in-stock batch.
  ownership.setActiveOwnerId("account-b");
  const bStock = await submitStockIn([
    {
      name: "Oil",
      category: "Other",
      quantity: 1,
      costPrice: 5,
      sellingPrice: 9,
    },
  ]);
  expect(await inventoryRepo.fetchDuplicateProductNames()).toEqual([]);
  expect((await stockRepo.fetchInStockBatches()).map((batch) => batch.id)).toEqual([
    bStock.batchIds[0],
  ]);
  ownership.setActiveOwnerId("account-a");
  expect(await inventoryRepo.fetchDuplicateProductNames()).toEqual(["oil"]);
});

test("stock in rejects duplicate batch rows with different selling prices", async () => {
  await freshDatabase();
  const before = {
    deliveries: await countRows("stock_deliveries"),
    batches: await countRows("stock_batches"),
    products: await countRows("products"),
    purchases: await countRows("purchase_entries"),
  };

  const conflictingRows = [
    {
      name: "Sugar",
      category: "Grocery",
      quantity: 5,
      costPrice: 90,
      sellingPrice: 120,
    },
    {
      name: " sugar ",
      category: " GROCERY ",
      quantity: 2,
      costPrice: 90,
      sellingPrice: 130,
    },
  ];

  await expect(
    stockRepo.previewStockIn({ supplier: " Acme ", rows: conflictingRows }),
  ).rejects.toThrow(
    "Rows with the same product, category, supplier and cost must have the same selling price",
  );
  await expect(
    stockRepo.submitStockIn({ supplier: "Acme", rows: conflictingRows }),
  ).rejects.toThrow(
    "Rows with the same product, category, supplier and cost must have the same selling price",
  );

  expect({
    deliveries: await countRows("stock_deliveries"),
    batches: await countRows("stock_batches"),
    products: await countRows("products"),
    purchases: await countRows("purchase_entries"),
  }).toEqual(before);

  // Matching rows with the same selling price are allowed in one delivery.
  const result = await stockRepo.submitStockIn({
    supplier: "Acme",
    rows: conflictingRows.map((row) => ({ ...row, sellingPrice: 120 })),
  });
  expect(result.batchIds).toHaveLength(2);
  expect(new Set(result.batchIds).size).toBe(1);
  expect(await getBatch(result.batchIds[0])).toMatchObject({
    receivedQuantity: 7,
    currentQuantity: 7,
    sellingPrice: 120,
  });
});

test("batch history helpers group all deliveries and format audit entries with BS dates", () => {
  const line = (overrides) => ({
    id: 1,
    product: "Sugar",
    category: "Grocery",
    productId: 1,
    batchId: 1,
    deliveryId: 1,
    supplier: "Acme",
    postSaleQuantityCorrections: 0,
    quantity: 2,
    price: 10,
    amount: 20,
    purchasedAt: "2027-01-01 10:00:00",
    bsDate: "2083-09-17",
    ...overrides,
  });

  const groups = batchHistoryUtils.groupBatchDeliveries([
    line({ id: 1, deliveryId: 1, quantity: 2, amount: 20 }),
    line({ id: 2, deliveryId: 1, quantity: 3, amount: 30 }),
    line({
      id: 3,
      deliveryId: 2,
      supplier: null,
      bsDate: "2083-09-18",
      quantity: 1,
      amount: 10,
    }),
    line({
      id: 4,
      deliveryId: null,
      supplier: null,
      bsDate: null,
      purchasedAt: "2027-01-03 10:00:00",
      quantity: 4,
      amount: 40,
    }),
  ]);

  expect(groups).toHaveLength(3);
  expect(groups[0]).toMatchObject({
    key: "delivery-1",
    deliveryId: 1,
    supplier: "Acme",
    dateLabel: "17 Poush 2083 BS",
    totalQuantity: 5,
    totalAmount: 50,
  });
  expect(groups[0].lines.map((row) => row.id)).toEqual([1, 2]);
  expect(groups[1]).toMatchObject({
    key: "delivery-2",
    deliveryId: 2,
    supplier: null,
    dateLabel: "18 Poush 2083 BS",
    totalQuantity: 1,
    totalAmount: 10,
  });
  expect(groups[2]).toMatchObject({
    key: "purchase-4",
    deliveryId: null,
    totalQuantity: 4,
    totalAmount: 40,
  });
  expect(groups[2].dateLabel.length).toBeGreaterThan(0);

  expect(batchHistoryUtils.correctionReasonLabel("typing_mistake")).toBe(
    "Typing mistake",
  );
  expect(batchHistoryUtils.correctionReasonLabel("miscounted")).toBe(
    "Miscounted",
  );
  expect(batchHistoryUtils.correctionReasonLabel("wrong_bill")).toBe(
    "Wrong bill",
  );
  expect(batchHistoryUtils.correctionReasonLabel("other")).toBe("Other");
  expect(batchHistoryUtils.removalReasonLabel("damaged")).toBe("Damaged");
  expect(batchHistoryUtils.removalReasonLabel("lost_or_stolen")).toBe(
    "Lost or stolen",
  );
  expect(batchHistoryUtils.removalReasonLabel("returned_to_supplier")).toBe(
    "Returned to supplier",
  );
  expect(batchHistoryUtils.auditReasonLabel("stock_removal", "other")).toBe(
    "Other",
  );
  expect(batchHistoryUtils.auditActionLabel("cost_correction")).toBe(
    "Cost corrected",
  );
  expect(batchHistoryUtils.auditActionLabel("quantity_correction")).toBe(
    "Quantity corrected",
  );
  expect(batchHistoryUtils.auditActionLabel("stock_removal")).toBe(
    "Stock removed",
  );
  expect(
    batchHistoryUtils.formatAuditDate({
      bsDate: "2083-09-17",
      changedAt: "2027-01-01 10:00:00",
    }),
  ).toBe("17 Poush 2083 BS");
  expect(batchHistoryUtils.formatAuditValue("cost_correction", null)).toBe(
    "—",
  );
  expect(
    batchHistoryUtils.formatAuditChange({
      action: "cost_correction",
      oldValue: 10,
      newValue: 12,
    }),
  ).toBe("Rs.10 → Rs.12");
  expect(
    batchHistoryUtils.formatAuditChange({
      action: "stock_removal",
      oldValue: 5,
      newValue: 3,
    }),
  ).toBe("5 → 3");
  expect(
    batchHistoryUtils.formatBatchReceivedDate("2027-01-02 10:00:00"),
  ).toContain("BS");
});

test("sales price helpers preserve manual prices and clear automatic ones on batch mismatch", () => {
  const initial = { price: "", priceAutoFilled: true };
  const auto = salesBatchUtils.applyBatchSellingPrice(initial, 150);
  expect(auto).toEqual({ price: "150", priceAutoFilled: true });
  expect(salesBatchUtils.isManualPrice(auto)).toBe(false);

  // Another batch refreshes an automatic price.
  expect(salesBatchUtils.applyBatchSellingPrice(auto, 180)).toEqual({
    price: "180",
    priceAutoFilled: true,
  });
  // Leaving a batch with no match clears the automatic price.
  expect(salesBatchUtils.clearAutoFilledPrice(auto)).toEqual({
    price: "",
    priceAutoFilled: true,
  });

  // A typed price survives both a different batch and a cleared name.
  const manual = salesBatchUtils.markPriceManual("170");
  expect(manual).toEqual({ price: "170", priceAutoFilled: false });
  expect(salesBatchUtils.isManualPrice(manual)).toBe(true);
  expect(salesBatchUtils.applyBatchSellingPrice(manual, 210)).toEqual(manual);
  expect(salesBatchUtils.clearAutoFilledPrice(manual)).toEqual(manual);

  // A blank price is treated as fillable even after editing cleared it.
  expect(
    salesBatchUtils.isManualPrice({ price: " ", priceAutoFilled: false }),
  ).toBe(false);
  expect(
    salesBatchUtils.applyBatchSellingPrice(
      { price: "", priceAutoFilled: false },
      90,
    ),
  ).toEqual({ price: "90", priceAutoFilled: true });
});

test("batch history lists every delivery beyond the recent cap and selling price changes affect only later sales", async () => {
  await freshDatabase();

  const deliveryIds = [];
  let batchId = null;
  for (let index = 0; index < 12; index += 1) {
    const result = await submitStockIn(
      [
        {
          name: "Mustard Oil",
          category: "Grocery",
          quantity: 1,
          costPrice: 100,
          sellingPrice: 150,
        },
      ],
      "Acme",
    );
    deliveryIds.push(result.deliveryId);
    if (batchId === null) batchId = result.batchIds[0];
    expect(result.batchIds).toEqual([batchId]);
  }
  expect(new Set(deliveryIds).size).toBe(12);

  // The recent History list keeps its 10-delivery cap, but batch history
  // reaches all 12 deliveries for the batch.
  const recentDeliveries = await stockRepo.fetchStockDeliveries(10);
  expect(recentDeliveries).toHaveLength(10);
  const history = await stockRepo.fetchBatchHistory(batchId);
  expect(history.batch).toMatchObject({
    receivedQuantity: 12,
    currentQuantity: 12,
    sellingPrice: 150,
  });
  expect(history.purchases).toHaveLength(12);
  expect(new Set(history.purchases.map((line) => line.deliveryId)).size).toBe(
    12,
  );
  expect(history.purchases.every((line) => line.supplier === "Acme")).toBe(
    true,
  );
  expect(history.audit).toEqual([]);
  const groups = batchHistoryUtils.groupBatchDeliveries(history.purchases);
  expect(groups).toHaveLength(12);
  expect(groups.reduce((sum, group) => sum + group.totalQuantity, 0)).toBe(12);
  expect(groups.every((group) => group.supplier === "Acme")).toBe(true);
  expect(groups.every((group) => group.dateLabel.includes("BS"))).toBe(true);
  expect(await stockRepo.fetchBatchHistory(999999)).toBeNull();

  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Mustard Oil",
        batchId,
        quantity: 1,
        price: 150,
        amount: 150,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });

  await stockRepo.updateBatchSellingPrice(batchId, 175);
  expect(await getBatch(batchId)).toMatchObject({
    sellingPrice: 175,
    costPrice: 100,
    receivedQuantity: 12,
    currentQuantity: 11,
  });
  let sales = await salesRepo.fetchSalesEntries();
  expect(sales).toHaveLength(1);
  expect(sales[0]).toMatchObject({
    price: 150,
    amount: 150,
    costPrice: 100,
  });

  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Mustard Oil",
        batchId,
        quantity: 1,
        price: 175,
        amount: 175,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  sales = await salesRepo.fetchSalesEntries();
  expect(sales).toHaveLength(2);
  expect(
    sales
      .map((sale) => ({ price: sale.price, amount: sale.amount }))
      .sort((a, b) => a.price - b.price),
  ).toEqual([
    { price: 150, amount: 150 },
    { price: 175, amount: 175 },
  ]);
  expect(await getBatch(batchId)).toMatchObject({ currentQuantity: 10 });
  expect(await stockRepo.fetchBatchAuditLog(batchId)).toEqual([]);

  await expect(
    stockRepo.updateBatchSellingPrice(batchId, -1),
  ).rejects.toThrow("Selling price must be zero or more");
  await expect(
    stockRepo.updateBatchSellingPrice(999999, 10),
  ).rejects.toThrow("Batch not found");
});

test("stock removal leaves profit, purchases, and tax unchanged while lowering stock value and correction floor", async () => {
  await freshDatabase();

  const stocked = await submitStockIn([
    {
      name: "Turmeric",
      category: "Spice",
      quantity: 12,
      costPrice: 12,
      sellingPrice: 20,
    },
  ]);
  const batchId = stocked.batchIds[0];
  const purchaseId = stocked.purchaseIds[0];
  const month = todayBsDate().slice(0, 7);

  await salesRepo.createSalesBatch({
    items: [
      {
        product: "Turmeric",
        batchId,
        quantity: 2,
        price: 20,
        amount: 40,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });

  const profitBefore = await dashboardRepo.fetchProfitSummary();
  expect(profitBefore).toEqual({
    totalSales: 40,
    totalCost: 24,
    profit: 16,
    unknownCostCount: 0,
  });
  const purchasesBefore = await purchaseRepo.fetchPurchaseSummary();
  const taxBefore = await taxRepo.fetchTaxSummary(month);
  const productBefore = await inventoryRepo.fetchProductSummary();
  expect(productBefore.totalStockValue).toBe(120);
  expect(productBefore.totalUnits).toBe(10);
  expect(productBefore.lowStockCount).toBe(0);
  const salesBefore = await salesRepo.fetchSalesEntries();
  expect(salesBefore).toHaveLength(1);

  await stockRepo.removeStock(batchId, { quantity: 2, reason: "damaged" });
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 12,
    currentQuantity: 8,
    removedQuantity: 2,
    costPrice: 12,
    sellingPrice: 20,
    postSaleCostCorrections: 0,
  });

  // Removal makes no sale or purchase, so profit/COGS, purchase totals, and
  // tax totals are unchanged; only stock units/value fall.
  expect(await dashboardRepo.fetchProfitSummary()).toEqual(profitBefore);
  expect(await purchaseRepo.fetchPurchaseSummary()).toEqual(purchasesBefore);
  expect(await taxRepo.fetchTaxSummary(month)).toEqual(taxBefore);
  expect(await salesRepo.fetchSalesEntries()).toEqual(salesBefore);
  const productAfter = await inventoryRepo.fetchProductSummary();
  expect(productAfter.totalUnits).toBe(8);
  expect(productAfter.totalStockValue).toBe(96);
  expect(productAfter.lowStockCount).toBe(1);

  // Removed quantity raises the quantity-correction floor from sold (2) to
  // sold + removed (4).
  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { purchaseId, quantity: 3 },
      reason: "miscounted",
    }),
  ).rejects.toThrow(
    "Received quantity cannot drop below sold and removed stock",
  );
  await expect(
    stockRepo.correctBatch(batchId, {
      quantity: { purchaseId: 999999, quantity: 5 },
      reason: "miscounted",
    }),
  ).rejects.toThrow("Delivery line not found for this batch");

  const auditAfterRemoval = await stockRepo.fetchBatchAuditLog(batchId);
  expect(auditAfterRemoval).toHaveLength(1);
  expect(auditAfterRemoval[0]).toMatchObject({
    action: "stock_removal",
    field: "current_quantity",
    oldValue: 10,
    newValue: 8,
    reason: "damaged",
    bsDate: todayBsDate(),
  });

  await stockRepo.correctBatch(batchId, {
    quantity: { purchaseId, quantity: 4 },
    reason: "miscounted",
  });
  expect(await getBatch(batchId)).toMatchObject({
    receivedQuantity: 4,
    currentQuantity: 0,
    removedQuantity: 2,
    postSaleCostCorrections: 0,
  });
  const auditAfterCorrection = await stockRepo.fetchBatchAuditLog(batchId);
  expect(auditAfterCorrection).toHaveLength(2);
  expect(auditAfterCorrection[0]).toMatchObject({
    action: "quantity_correction",
    oldValue: 12,
    newValue: 4,
    reason: "miscounted",
  });
  // The earlier audit entry is unchanged (append-only).
  expect(auditAfterCorrection[1]).toEqual(auditAfterRemoval[0]);
  expect((await inventoryRepo.fetchProducts())[0].stockQuantity).toBe(0);
});
