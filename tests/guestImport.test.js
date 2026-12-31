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
const settings = await import("../src/database/helpers/settings.ts");
const syncQueue = await import("../src/database/edge/syncQueue.ts");
const customers = await import("../src/database/edge/udaaroCustomers.ts");
const inventoryRepo = await import(
  "../src/features/inventory/data/inventory.repository.ts"
);
const salesRepo = await import(
  "../src/features/sales/data/sales.repository.ts"
);
const purchaseRepo = await import(
  "../src/features/purchase/data/purchase.repository.ts"
);
const udharoRepo = await import(
  "../src/features/udharo/data/udharo.repository.ts"
);
const guestImport = await import(
  "../src/features/guest-import/data/guestImport.repository.ts"
);
const guestImportUtils = await import(
  "../src/features/guest-import/utils.ts"
);

const OWNER_TABLES = [
  "sales_entries",
  "purchase_entries",
  "stock_batches",
  "stock_deliveries",
  "batch_audit_log",
  "udharo_entries",
  "products",
  "local_udaaro_customers",
  "local_udaaro_ledger",
  "local_sync_queue",
  "local_udaaro_backup_log",
  "businesses",
];

const ZERO_COUNTS = {
  sales: 0,
  purchases: 0,
  products: 0,
  udharoCustomers: 0,
  udharoEntries: 0,
};

async function freshDatabase() {
  if (sqlite.getDatabase()) await sqlite.closeDatabase();
  currentAdapter = createSqliteTestAdapter();
  activeAdapter = currentAdapter;
  uuidCounter = 0;
  ownership.resetActiveOwnerId();
  return sqlite.initDatabase();
}

async function snapshotOwnerRows(adapter, ownerId) {
  const snapshot = {};
  for (const table of OWNER_TABLES) {
    snapshot[table] = await adapter.getAllAsync(
      `SELECT * FROM ${table} WHERE owner_id = ? ORDER BY id`,
      ownerId,
    );
  }
  return snapshot;
}

async function snapshotAllTables(adapter) {
  const snapshot = {};
  for (const table of OWNER_TABLES) {
    snapshot[table] = await adapter.getAllAsync(
      `SELECT * FROM ${table} ORDER BY id`,
    );
  }
  snapshot.app_settings = await adapter.getAllAsync(
    "SELECT * FROM app_settings ORDER BY key",
  );
  return snapshot;
}

async function seedMinimalOwner(
  adapter,
  {
    ownerId,
    productId,
    customerId,
    saleId,
    purchaseId,
    udharoId,
    ledgerId,
    queueId,
    backupId,
    businessId,
    suffix,
    productName = "Same",
    customerName = "Same Customer",
    productCategory = null,
    productSupplier = null,
    productCost = 5,
    saleUuid = `${ownerId}-sale`,
    purchaseUuid = `${ownerId}-purchase`,
    queueEntryId = `${ownerId}-queue`,
  },
) {
  await adapter.runAsync(
    `INSERT INTO products
       (id, owner_id, name, category, price, cost_price, stock_quantity, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    productId,
    ownerId,
    productName,
    productCategory,
    10,
    productCost,
    4,
    "2025-01-01 00:00:00",
    "2025-01-01 00:00:00",
  );
  await adapter.runAsync(
    `INSERT INTO stock_deliveries
       (id, owner_id, supplier, purchased_at, bs_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    purchaseId,
    ownerId,
    productSupplier,
    "2025-01-03 00:00:00",
    "2081-09-19",
    "2025-01-03 00:00:00",
  );
  await adapter.runAsync(
    `INSERT INTO stock_batches
       (id, owner_id, product_id, name, category, supplier, cost_price,
        selling_price, received_quantity, current_quantity, removed_quantity,
        created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    productId,
    ownerId,
    productId,
    productName,
    productCategory,
    productSupplier,
    productCost,
    10,
    4,
    4,
    0,
    "2025-01-01 00:00:00",
    "2025-01-01 00:00:00",
  );
  await adapter.runAsync(
    `INSERT INTO batch_audit_log
       (id, owner_id, batch_id, operation_id, action, field, old_value, new_value,
        reason, reason_note, changed_at, bs_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    saleId,
    ownerId,
    productId,
    `${suffix}-correction`,
    "cost_correction",
    "cost_price",
    4,
    5,
    "miscounted",
    null,
    "2025-01-02 00:00:00",
    "2081-09-18",
  );
  await adapter.runAsync(
    `INSERT INTO local_udaaro_customers
       (id, owner_id, full_name, phone_number, address, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    customerId,
    ownerId,
    customerName,
    null,
    null,
    "2025-01-01 00:00:00",
  );
  await adapter.runAsync(
    `INSERT INTO sales_entries
       (id, owner_id, product, quantity, price, amount, cost_price, client_uuid,
        product_id, client_batch_id, sold_at, bs_date, batch_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    saleId,
    ownerId,
    productName,
    1,
    10,
    10,
    5,
    saleUuid,
    productId,
    `${suffix}-sale-batch`,
    "2025-01-02 00:00:00",
    "2081-09-18",
    productId,
  );
  await adapter.runAsync(
    `INSERT INTO purchase_entries
       (id, owner_id, product, quantity, price, amount, client_uuid, product_id,
        purchased_at, bs_date, batch_id, delivery_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    purchaseId,
    ownerId,
    productName,
    1,
    5,
    5,
    purchaseUuid,
    productId,
    "2025-01-03 00:00:00",
    "2081-09-19",
    productId,
    purchaseId,
  );
  await adapter.runAsync(
    `INSERT INTO udharo_entries
       (id, owner_id, name, amount, due_date, status, customer_id, client_batch_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    udharoId,
    ownerId,
    customerName,
    10,
    null,
    "on_track",
    customerId,
    `${suffix}-udharo-batch`,
    "2025-01-04 00:00:00",
  );
  await adapter.runAsync(
    `INSERT INTO local_udaaro_ledger
       (id, owner_id, customer_id, transaction_type, amount, transaction_date,
        notes, is_cleared, created_at, udharo_entry_id, bs_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ledgerId,
    ownerId,
    customerId,
    "CREDIT_GIVEN",
    10,
    "2025-01-04",
    null,
    0,
    "2025-01-04 00:00:00",
    udharoId,
    "2081-09-20",
  );
  await adapter.runAsync(
    `INSERT INTO local_sync_queue
       (id, owner_id, client_entry_id, entity_type, payload_json, sync_status,
        retry_count, entry_date, last_attempt_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    queueId,
    ownerId,
    queueEntryId,
    "BATCH_SALE_ITEM",
    JSON.stringify({ ownerId }),
    "NOT_SYNCED",
    0,
    "2025-01-02",
    null,
    "2025-01-02 00:00:01",
  );
  await adapter.runAsync(
    `INSERT INTO local_udaaro_backup_log
       (id, owner_id, backup_at, record_count, status, remote_ref, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    backupId,
    ownerId,
    "2025-01-05 00:00:00",
    1,
    "PENDING",
    null,
    "2025-01-05 00:00:01",
  );
  await adapter.runAsync(
    `INSERT INTO businesses
       (id, owner_id, name, type, pan, phone, address, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    businessId,
    ownerId,
    `${ownerId} Store`,
    "retail",
    null,
    null,
    null,
    "2025-01-01 00:00:00",
  );
}

function minimalGuestOptions(overrides = {}) {
  return {
    ownerId: "guest",
    productId: 10,
    customerId: "cust-g",
    saleId: 100,
    purchaseId: 110,
    udharoId: 120,
    ledgerId: "ledger-g",
    queueId: "queue-g",
    backupId: "backup-g",
    businessId: 20,
    suffix: "g",
    ...overrides,
  };
}

function minimalAccountOptions(overrides = {}) {
  return {
    ownerId: "account-a",
    productId: 1,
    customerId: "cust-a",
    saleId: 200,
    purchaseId: 210,
    udharoId: 220,
    ledgerId: "ledger-a",
    queueId: "queue-a",
    backupId: "backup-a",
    businessId: 10,
    suffix: "a",
    ...overrides,
  };
}

afterEach(async () => {
  if (sqlite.getDatabase()) await sqlite.closeDatabase();
  currentAdapter = null;
  activeAdapter = null;
  ownership.resetActiveOwnerId();
});

test("fetchGuestDataCounts returns accurate counts and zero when empty", async () => {
  await freshDatabase();
  expect(await guestImport.fetchGuestDataCounts()).toEqual(ZERO_COUNTS);

  await seedMinimalOwner(activeAdapter, minimalGuestOptions());
  await seedMinimalOwner(activeAdapter, minimalAccountOptions());
  // Add extra guest rows so the counts differ from 1.
  await activeAdapter.runAsync(
    `INSERT INTO products
       (id, owner_id, name, price, cost_price, stock_quantity)
     VALUES (?, ?, ?, ?, ?, ?)`,
    11,
    "guest",
    "Second product",
    5,
    2,
    1,
  );
  await activeAdapter.runAsync(
    `INSERT INTO local_udaaro_customers (id, owner_id, full_name)
     VALUES (?, ?, ?)`,
    "cust-g-2",
    "guest",
    "Second customer",
  );
  await activeAdapter.runAsync(
    `INSERT INTO udharo_entries
       (id, owner_id, name, amount, customer_id)
     VALUES (?, ?, ?, ?, ?)`,
    121,
    "guest",
    "Second customer",
    5,
    "cust-g-2",
  );

  expect(await guestImport.fetchGuestDataCounts()).toEqual({
    sales: 1,
    purchases: 1,
    products: 2,
    udharoCustomers: 2,
    udharoEntries: 2,
  });
});

test("importGuestDataToAccount preserves data, renames only colliding guests, keeps other owners/settings, and is idempotent", async () => {
  await freshDatabase();
  await activeAdapter.runAsync(
    "INSERT INTO app_settings (key, value) VALUES (?, ?)",
    "settings.language",
    "np",
  );
  await activeAdapter.runAsync(
    "INSERT INTO app_settings (key, value) VALUES (?, ?)",
    "custom.keep",
    "yes",
  );

  await seedMinimalOwner(
    activeAdapter,
    minimalAccountOptions({
      productName: "Rice",
      customerName: "Ram",
      saleUuid: "acc-sale",
      purchaseUuid: "acc-pur",
      queueEntryId: "acc-queue",
    }),
  );
  await seedMinimalOwner(
    activeAdapter,
    minimalGuestOptions({
      productName: "Rice",
      customerName: "RAM",
      saleUuid: "guest-sale",
      purchaseUuid: "guest-pur",
      queueEntryId: "guest-queue",
    }),
  );
  await seedMinimalOwner(activeAdapter, {
    ownerId: "account-b",
    productId: 50,
    customerId: "cust-b",
    saleId: 150,
    purchaseId: 160,
    udharoId: 170,
    ledgerId: "ledger-b",
    queueId: "queue-b",
    backupId: "backup-b",
    businessId: 180,
    suffix: "b",
    productName: "Rice",
    customerName: "Ram",
    saleUuid: "b-sale",
    purchaseUuid: "b-pur",
    queueEntryId: "b-queue",
  });

  // Extra account-a rows that collide with guest names, including names that
  // already end in "(guest)".
  await activeAdapter.runAsync(
    `INSERT INTO products
       (id, owner_id, name, category, price, cost_price, stock_quantity, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    2,
    "account-a",
    "Rice (guest)",
    "Grocery",
    30,
    20,
    1,
    "2025-01-01 00:00:00",
    "2025-01-01 00:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO products
       (id, owner_id, name, category, price, cost_price, stock_quantity, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    3,
    "account-a",
    "Oil",
    "Grocery",
    30,
    20,
    1,
    "2025-01-01 00:00:00",
    "2025-01-01 00:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO products
       (id, owner_id, name, category, price, cost_price, stock_quantity, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    4,
    "account-a",
    "Existing Product",
    "Grocery",
    30,
    20,
    1,
    "2025-01-01 00:00:00",
    "2025-01-01 00:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO local_udaaro_customers
       (id, owner_id, full_name, phone_number, address, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    "cust-a-ram-guest",
    "account-a",
    "Ram (guest)",
    null,
    null,
    "2025-01-01 00:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO local_udaaro_customers
       (id, owner_id, full_name, phone_number, address, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    "cust-a-other",
    "account-a",
    "Other",
    null,
    null,
    "2025-01-01 00:00:00",
  );

  // Extra guest rows covering collisions, suffix numbering, case differences,
  // a non-colliding row, and older product/customer text on transactions.
  await activeAdapter.runAsync(
    `INSERT INTO products
       (id, owner_id, name, category, price, cost_price, stock_quantity, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    11,
    "guest",
    "rice",
    "Guest",
    20,
    10,
    6,
    "2025-03-01 03:00:00",
    "2025-03-01 04:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO products
       (id, owner_id, name, category, price, cost_price, stock_quantity, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    12,
    "guest",
    "oil",
    "Guest Oil",
    30,
    15,
    2,
    "2025-03-01 05:00:00",
    "2025-03-01 06:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO products
       (id, owner_id, name, category, price, cost_price, stock_quantity, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    13,
    "guest",
    "Soap",
    "Guest Home",
    55,
    35,
    12,
    "2025-03-01 07:00:00",
    "2025-03-01 08:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO local_udaaro_customers
       (id, owner_id, full_name, phone_number, address, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    "cust-g-2",
    "guest",
    "ram",
    "9800000012",
    "Bhaktapur",
    "2025-03-02 02:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO stock_batches
       (id, owner_id, product_id, name, category, supplier, cost_price,
        selling_price, received_quantity, current_quantity, removed_quantity,
        created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    11,
    "guest",
    11,
    "rice",
    "Guest",
    null,
    10,
    20,
    6,
    6,
    0,
    "2025-03-01 03:00:00",
    "2025-03-01 04:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO stock_batches
       (id, owner_id, product_id, name, category, supplier, cost_price,
        selling_price, received_quantity, current_quantity, removed_quantity,
        created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    12,
    "guest",
    12,
    "oil",
    "Guest Oil",
    null,
    15,
    30,
    2,
    2,
    0,
    "2025-03-01 05:00:00",
    "2025-03-01 06:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO stock_batches
       (id, owner_id, product_id, name, category, supplier, cost_price,
        selling_price, received_quantity, current_quantity, removed_quantity,
        created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    13,
    "guest",
    13,
    "Soap",
    "Guest Home",
    null,
    35,
    55,
    12,
    12,
    0,
    "2025-03-01 07:00:00",
    "2025-03-01 08:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO local_udaaro_customers
       (id, owner_id, full_name, phone_number, address, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    "cust-g-3",
    "guest",
    "Sita",
    null,
    null,
    "2025-03-02 03:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO sales_entries
       (id, owner_id, product, quantity, price, amount, customer, cost_price,
        extra_detail, extra_value, color, client_uuid, product_id,
        client_batch_id, sold_at, bs_date, batch_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    201,
    "guest",
    "Rice",
    2,
    10,
    20,
    "RAM",
    5,
    "Bag",
    "Large",
    "red",
    "guest-sale-2",
    10,
    "g-sale-batch-2",
    "2025-03-05 10:00:00",
    "2081-11-21",
    10,
  );
  await activeAdapter.runAsync(
    `INSERT INTO udharo_entries
       (id, owner_id, name, amount, due_date, status, customer_id, client_batch_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    221,
    "guest",
    "Sita",
    50,
    null,
    "paid",
    "cust-g-3",
    null,
    "2025-01-04 00:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO local_udaaro_ledger
       (id, owner_id, customer_id, transaction_type, amount, transaction_date,
        notes, is_cleared, created_at, udharo_entry_id, bs_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    "ledger-g-2",
    "guest",
    "cust-g-3",
    "PAYMENT_RECEIVED",
    50,
    "2025-01-04",
    null,
    1,
    "2025-01-04 00:00:00",
    221,
    "2081-09-20",
  );

  const accountABefore = await snapshotOwnerRows(activeAdapter, "account-a");
  const accountBBefore = await snapshotOwnerRows(activeAdapter, "account-b");
  const settingsBefore = await activeAdapter.getAllAsync(
    "SELECT * FROM app_settings ORDER BY key",
  );

  expect(await guestImport.fetchGuestDataCounts()).toEqual({
    sales: 2,
    purchases: 1,
    products: 4,
    udharoCustomers: 3,
    udharoEntries: 2,
  });

  await guestImport.importGuestDataToAccount("account-a");

  // Every guest row moved; no guest rows remain anywhere.
  expect(await guestImport.fetchGuestDataCounts()).toEqual(ZERO_COUNTS);
  for (const table of OWNER_TABLES) {
    const row = await activeAdapter.getFirstAsync(
      `SELECT COUNT(*) AS count FROM ${table} WHERE owner_id = 'guest'`,
    );
    expect(row.count).toBe(0);
  }

  // Existing account-a rows were untouched.
  const accountAAfter = await snapshotOwnerRows(activeAdapter, "account-a");
  for (const table of OWNER_TABLES) {
    const afterById = new Map(
      accountAAfter[table].map((row) => [row.id, row]),
    );
    for (const beforeRow of accountABefore[table]) {
      expect(afterById.get(beforeRow.id)).toEqual(beforeRow);
    }
  }
  // Account-b is entirely untouched.
  expect(await snapshotOwnerRows(activeAdapter, "account-b")).toEqual(
    accountBBefore,
  );
  // App settings are never imported or modified.
  expect(
    await activeAdapter.getAllAsync("SELECT * FROM app_settings ORDER BY key"),
  ).toEqual(settingsBefore);

  // Product names and all preserved columns.
  const productsAfter = await activeAdapter.getAllAsync(
    "SELECT * FROM products WHERE owner_id = 'account-a' ORDER BY id",
  );
  expect(productsAfter).toEqual([
    expect.objectContaining({
      id: 1,
      owner_id: "account-a",
      name: "Rice",
      stock_quantity: 4,
    }),
    expect.objectContaining({
      id: 2,
      owner_id: "account-a",
      name: "Rice (guest)",
    }),
    expect.objectContaining({
      id: 3,
      owner_id: "account-a",
      name: "Oil",
    }),
    expect.objectContaining({
      id: 4,
      owner_id: "account-a",
      name: "Existing Product",
    }),
    expect.objectContaining({
      id: 10,
      owner_id: "account-a",
      name: "Rice (guest) 2",
      category: null,
      price: 10,
      cost_price: 5,
      stock_quantity: 4,
      created_at: "2025-01-01 00:00:00",
      updated_at: "2025-01-01 00:00:00",
    }),
    expect.objectContaining({
      id: 11,
      owner_id: "account-a",
      name: "rice",
      category: "Guest",
      price: 20,
      cost_price: 10,
      stock_quantity: 6,
      created_at: "2025-03-01 03:00:00",
      updated_at: "2025-03-01 04:00:00",
    }),
    expect.objectContaining({
      id: 12,
      owner_id: "account-a",
      name: "oil",
      category: "Guest Oil",
      price: 30,
      cost_price: 15,
      stock_quantity: 2,
      created_at: "2025-03-01 05:00:00",
      updated_at: "2025-03-01 06:00:00",
    }),
    expect.objectContaining({
      id: 13,
      owner_id: "account-a",
      name: "Soap",
      category: "Guest Home",
      price: 55,
      cost_price: 35,
      stock_quantity: 12,
      created_at: "2025-03-01 07:00:00",
      updated_at: "2025-03-01 08:00:00",
    }),
  ]);

  const batchesAfter = await activeAdapter.getAllAsync(
    `SELECT id, owner_id, product_id, name, category, supplier, cost_price
     FROM stock_batches
     WHERE owner_id = 'account-a'
     ORDER BY id`,
  );
  expect(batchesAfter).toEqual([
    expect.objectContaining({
      id: 1,
      owner_id: "account-a",
      product_id: 1,
      name: "Rice",
      category: null,
      supplier: null,
      cost_price: 5,
    }),
    expect.objectContaining({
      id: 10,
      owner_id: "account-a",
      product_id: 10,
      name: "Rice (guest) 2",
      category: null,
      supplier: null,
      cost_price: 5,
    }),
    expect.objectContaining({
      id: 11,
      owner_id: "account-a",
      product_id: 11,
      name: "rice",
      category: "Guest",
      supplier: null,
      cost_price: 10,
    }),
    expect.objectContaining({
      id: 12,
      owner_id: "account-a",
      product_id: 12,
      name: "oil",
      category: "Guest Oil",
      supplier: null,
      cost_price: 15,
    }),
    expect.objectContaining({
      id: 13,
      owner_id: "account-a",
      product_id: 13,
      name: "Soap",
      category: "Guest Home",
      supplier: null,
      cost_price: 35,
    }),
  ]);

  // Customer names and all preserved columns.
  const customersAfter = await activeAdapter.getAllAsync(
    `SELECT * FROM local_udaaro_customers
     WHERE owner_id = 'account-a' ORDER BY id`,
  );
  expect(customersAfter).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        id: "cust-a",
        owner_id: "account-a",
        full_name: "Ram",
      }),
      expect.objectContaining({
        id: "cust-a-ram-guest",
        owner_id: "account-a",
        full_name: "Ram (guest)",
      }),
      expect.objectContaining({
        id: "cust-g",
        owner_id: "account-a",
        full_name: "RAM (guest) 2",
        phone_number: null,
        address: null,
        created_at: "2025-01-01 00:00:00",
      }),
      expect.objectContaining({
        id: "cust-g-2",
        owner_id: "account-a",
        full_name: "ram (guest) 3",
        phone_number: "9800000012",
        address: "Bhaktapur",
        created_at: "2025-03-02 02:00:00",
      }),
      expect.objectContaining({
        id: "cust-g-3",
        owner_id: "account-a",
        full_name: "Sita",
        phone_number: null,
        address: null,
        created_at: "2025-03-02 03:00:00",
      }),
    ]),
  );

  // Product text on sales/purchases is not rewritten; IDs/links/values stay.
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT * FROM sales_entries WHERE id = 100",
    ),
  ).toEqual({
    id: 100,
    product: "Rice",
    quantity: 1,
    price: 10,
    amount: 10,
    customer: null,
    cost_price: 5,
    sold_at: "2025-01-02 00:00:00",
    extra_detail: null,
    extra_value: null,
    color: null,
    client_uuid: "guest-sale",
    product_id: 10,
    client_batch_id: "g-sale-batch",
    bs_date: "2081-09-18",
    owner_id: "account-a",
    batch_id: 10,
  });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT * FROM sales_entries WHERE id = 201",
    ),
  ).toEqual({
    id: 201,
    product: "Rice",
    quantity: 2,
    price: 10,
    amount: 20,
    customer: "RAM",
    cost_price: 5,
    sold_at: "2025-03-05 10:00:00",
    extra_detail: "Bag",
    extra_value: "Large",
    color: "red",
    client_uuid: "guest-sale-2",
    product_id: 10,
    client_batch_id: "g-sale-batch-2",
    bs_date: "2081-11-21",
    owner_id: "account-a",
    batch_id: 10,
  });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT * FROM purchase_entries WHERE id = 110",
    ),
  ).toEqual({
    id: 110,
    product: "Rice",
    quantity: 1,
    price: 5,
    amount: 5,
    purchased_at: "2025-01-03 00:00:00",
    client_uuid: "guest-pur",
    product_id: 10,
    bs_date: "2081-09-19",
    owner_id: "account-a",
    batch_id: 10,
    delivery_id: 110,
    post_sale_quantity_corrections: 0,
  });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT * FROM udharo_entries WHERE id = 120",
    ),
  ).toEqual({
    id: 120,
    name: "RAM (guest) 2",
    amount: 10,
    due_date: null,
    status: "on_track",
    created_at: "2025-01-04 00:00:00",
    customer_id: "cust-g",
    client_batch_id: "g-udharo-batch",
    owner_id: "account-a",
  });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT * FROM udharo_entries WHERE id = 121",
    ),
  ).toBeNull();
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT * FROM udharo_entries WHERE id = 221",
    ),
  ).toEqual({
    id: 221,
    name: "Sita",
    amount: 50,
    due_date: null,
    status: "paid",
    created_at: "2025-01-04 00:00:00",
    customer_id: "cust-g-3",
    client_batch_id: null,
    owner_id: "account-a",
  });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT * FROM local_udaaro_ledger WHERE id = 'ledger-g'",
    ),
  ).toEqual({
    id: "ledger-g",
    customer_id: "cust-g",
    transaction_type: "CREDIT_GIVEN",
    amount: 10,
    transaction_date: "2025-01-04",
    notes: null,
    is_cleared: 0,
    created_at: "2025-01-04 00:00:00",
    udharo_entry_id: 120,
    bs_date: "2081-09-20",
    owner_id: "account-a",
  });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT * FROM local_udaaro_ledger WHERE id = 'ledger-g-2'",
    ),
  ).toEqual({
    id: "ledger-g-2",
    customer_id: "cust-g-3",
    transaction_type: "PAYMENT_RECEIVED",
    amount: 50,
    transaction_date: "2025-01-04",
    notes: null,
    is_cleared: 1,
    created_at: "2025-01-04 00:00:00",
    udharo_entry_id: 221,
    bs_date: "2081-09-20",
    owner_id: "account-a",
  });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT * FROM local_sync_queue WHERE id = 'queue-g'",
    ),
  ).toEqual({
    id: "queue-g",
    client_entry_id: "guest-queue",
    entity_type: "BATCH_SALE_ITEM",
    payload_json: '{"ownerId":"guest"}',
    sync_status: "NOT_SYNCED",
    retry_count: 0,
    entry_date: "2025-01-02",
    last_attempt_at: null,
    created_at: "2025-01-02 00:00:01",
    owner_id: "account-a",
  });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT * FROM local_udaaro_backup_log WHERE id = 'backup-g'",
    ),
  ).toEqual({
    id: "backup-g",
    backup_at: "2025-01-05 00:00:00",
    record_count: 1,
    status: "PENDING",
    remote_ref: null,
    created_at: "2025-01-05 00:00:01",
    owner_id: "account-a",
  });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT * FROM businesses WHERE id = 20",
    ),
  ).toEqual({
    id: 20,
    name: "guest Store",
    type: "retail",
    pan: null,
    phone: null,
    address: null,
    created_at: "2025-01-01 00:00:00",
    owner_id: "account-a",
  });

  // Normal repositories now see the merged account totals; guest sees nothing.
  ownership.setActiveOwnerId("account-a");
  expect(await inventoryRepo.fetchProducts()).toHaveLength(8);
  expect(await inventoryRepo.fetchProductSummary()).toMatchObject({
    productCount: 8,
    totalUnits: 28,
    totalStockValue: 550,
  });
  expect(await salesRepo.fetchSalesSummary()).toEqual({
    totalAmount: 40,
    totalQuantity: 4,
    entryCount: 3,
  });
  expect(await purchaseRepo.fetchPurchaseSummary()).toEqual({
    totalAmount: 10,
    totalQuantity: 2,
    entryCount: 2,
  });
  expect(await udharoRepo.fetchUdharoSummary()).toEqual({
    totalAmount: 20,
    entryCount: 3,
    overdueCount: 0,
  });
  expect(await customers.fetchCustomers()).toHaveLength(6);
  expect(
    (await syncQueue.fetchQueueEntries()).map((entry) => entry.id).sort(),
  ).toEqual(["queue-a", "queue-g"]);

  ownership.setActiveOwnerId("guest");
  expect(await inventoryRepo.fetchProducts()).toEqual([]);
  expect(await salesRepo.fetchSalesEntries()).toEqual([]);
  expect(await purchaseRepo.fetchPurchaseEntries()).toEqual([]);
  expect(await udharoRepo.fetchUdharoEntries()).toEqual([]);
  expect(await customers.fetchCustomers()).toEqual([]);
  expect(await syncQueue.fetchQueueEntries()).toEqual([]);

  // Repeated import is a strict no-op.
  const afterFirstImport = await snapshotAllTables(activeAdapter);
  await guestImport.importGuestDataToAccount("account-a");
  expect(await snapshotAllTables(activeAdapter)).toEqual(afterFirstImport);
});

test("renaming a guest udharo customer updates its guest entries as seen by fetchUdharoEntries", async () => {
  await freshDatabase();
  await seedMinimalOwner(
    activeAdapter,
    minimalAccountOptions({
      productName: "Account Item",
      customerName: "Ramesh",
      saleUuid: "acc-sale",
      purchaseUuid: "acc-pur",
      queueEntryId: "acc-queue",
    }),
  );
  await seedMinimalOwner(
    activeAdapter,
    minimalGuestOptions({
      productName: "Guest Item",
      customerName: "ramesh",
      saleUuid: "guest-sale",
      purchaseUuid: "guest-pur",
      queueEntryId: "guest-queue",
    }),
  );
  await activeAdapter.runAsync(
    "UPDATE local_udaaro_customers SET phone_number = ? WHERE id = ?",
    "9800000123",
    "cust-g",
  );
  await activeAdapter.runAsync(
    `INSERT INTO local_udaaro_customers
       (id, owner_id, full_name, phone_number, address, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    "cust-g-sita",
    "guest",
    "Sita",
    null,
    null,
    "2025-01-01 00:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO udharo_entries
       (id, owner_id, name, amount, due_date, status, customer_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    121,
    "guest",
    "Old display label",
    25,
    "2025-02-01",
    "paid",
    "cust-g",
    "2025-01-04 00:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO udharo_entries
       (id, owner_id, name, amount, due_date, status, customer_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    123,
    "guest",
    "Sita",
    7,
    null,
    "on_track",
    "cust-g-sita",
    "2025-01-04 00:00:00",
  );

  await guestImport.importGuestDataToAccount("account-a");

  ownership.setActiveOwnerId("account-a");
  expect(await udharoRepo.fetchUdharoEntries()).toEqual([
    {
      id: 220,
      name: "Ramesh",
      amount: 10,
      dueDate: null,
      status: "on_track",
      customerId: "cust-a",
      createdAt: "2025-01-04 00:00:00",
      phoneNumber: null,
    },
    {
      id: 123,
      name: "Sita",
      amount: 7,
      dueDate: null,
      status: "on_track",
      customerId: "cust-g-sita",
      createdAt: "2025-01-04 00:00:00",
      phoneNumber: null,
    },
    {
      id: 121,
      name: "ramesh (guest)",
      amount: 25,
      dueDate: "2025-02-01",
      status: "paid",
      customerId: "cust-g",
      createdAt: "2025-01-04 00:00:00",
      phoneNumber: "9800000123",
    },
    {
      id: 120,
      name: "ramesh (guest)",
      amount: 10,
      dueDate: null,
      status: "on_track",
      customerId: "cust-g",
      createdAt: "2025-01-04 00:00:00",
      phoneNumber: "9800000123",
    },
  ]);
});

test("importGuestDataToAccount rejects before updating anything on sales, purchase, and sync-queue collisions", async () => {
  const cases = [
    {
      name: "sales client_uuid",
      guest: { saleUuid: "shared-sale-uuid" },
      account: { saleUuid: "shared-sale-uuid" },
    },
    {
      name: "purchase client_uuid",
      guest: { purchaseUuid: "shared-purchase-uuid" },
      account: { purchaseUuid: "shared-purchase-uuid" },
    },
    {
      name: "sync queue client_entry_id",
      guest: { queueEntryId: "shared-queue-entry" },
      account: { queueEntryId: "shared-queue-entry" },
    },
  ];

  for (const collision of cases) {
    await freshDatabase();
    await activeAdapter.runAsync(
      "INSERT INTO app_settings (key, value) VALUES (?, ?)",
      "settings.language",
      "en",
    );
    await seedMinimalOwner(
      activeAdapter,
      minimalGuestOptions(collision.guest),
    );
    await seedMinimalOwner(
      activeAdapter,
      minimalAccountOptions(collision.account),
    );

    const before = await snapshotAllTables(activeAdapter);
    await expect(
      guestImport.importGuestDataToAccount("account-a"),
    ).rejects.toThrow(/collision/i);
    expect(await snapshotAllTables(activeAdapter)).toEqual(before);

    // Even the colliding same-name product/customer were not renamed.
    const guestProduct = await activeAdapter.getFirstAsync(
      "SELECT name, owner_id FROM products WHERE id = 10",
    );
    expect(guestProduct).toEqual({ name: "Same", owner_id: "guest" });
  }
});

test("importGuestDataToAccount rolls back every table on a midway failure and can be retried", async () => {
  await freshDatabase();
  await activeAdapter.runAsync(
    "INSERT INTO app_settings (key, value) VALUES (?, ?)",
    "settings.themeMode",
    "dark",
  );
  await seedMinimalOwner(activeAdapter, minimalGuestOptions());
  await seedMinimalOwner(activeAdapter, minimalAccountOptions());

  const before = await snapshotAllTables(activeAdapter);
  await activeAdapter.execAsync(`
    CREATE TRIGGER fail_guest_import
    BEFORE UPDATE OF owner_id ON local_udaaro_backup_log
    BEGIN
      SELECT RAISE(ABORT, 'forced import failure');
    END;
  `);

  await expect(
    guestImport.importGuestDataToAccount("account-a"),
  ).rejects.toThrow(/forced import failure/i);

  expect(await snapshotAllTables(activeAdapter)).toEqual(before);
  expect(await guestImport.fetchGuestDataCounts()).toEqual({
    sales: 1,
    purchases: 1,
    products: 1,
    udharoCustomers: 1,
    udharoEntries: 1,
  });

  await activeAdapter.execAsync("DROP TRIGGER fail_guest_import;");
  await guestImport.importGuestDataToAccount("account-a");

  expect(await guestImport.fetchGuestDataCounts()).toEqual(ZERO_COUNTS);
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT name, owner_id FROM products WHERE id = 10",
    ),
  ).toEqual({ name: "Same (guest)", owner_id: "account-a" });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT full_name, owner_id FROM local_udaaro_customers WHERE id = 'cust-g'",
    ),
  ).toEqual({ full_name: "Same Customer (guest)", owner_id: "account-a" });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT name, owner_id FROM stock_batches WHERE id = 10",
    ),
  ).toEqual({ name: "Same (guest)", owner_id: "account-a" });
});

test("prompt flags are per-account, Not now keeps guest data, and Settings import still works", async () => {
  await freshDatabase();
  expect(
    guestImport.guestImportPromptedKey("account-a"),
  ).toBe("guestImport.prompted.account-a");
  expect(await guestImport.isGuestImportPrompted("account-a")).toBe(false);

  await guestImport.markGuestImportPrompted("account-a");
  expect(
    await settings.getSetting("guestImport.prompted.account-a"),
  ).toBe("true");
  expect(await guestImport.isGuestImportPrompted("account-a")).toBe(true);
  expect(await guestImport.isGuestImportPrompted("account-b")).toBe(false);

  await expect(
    guestImport.markGuestImportPrompted("guest"),
  ).rejects.toThrow(/non-guest/i);
  await expect(
    guestImport.importGuestDataToAccount("guest"),
  ).rejects.toThrow(/non-guest/i);

  const accountAccess = {
    isAuthenticated: true,
    isGuest: false,
    hasProfile: true,
  };
  const guestAccess = {
    isAuthenticated: true,
    isGuest: true,
    hasProfile: false,
  };
  const signedOutAccess = {
    isAuthenticated: false,
    isGuest: false,
    hasProfile: false,
  };
  expect(guestImportUtils.isAccountGuestImportSession(accountAccess)).toBe(
    true,
  );
  expect(guestImportUtils.isAccountGuestImportSession(guestAccess)).toBe(
    false,
  );
  expect(guestImportUtils.isAccountGuestImportSession(signedOutAccess)).toBe(
    false,
  );
  expect(
    guestImportUtils.shouldShowSettingsGuestImport(guestAccess, {
      ...ZERO_COUNTS,
      products: 1,
    }),
  ).toBe(false);
  expect(
    guestImportUtils.shouldShowSettingsGuestImport(accountAccess, ZERO_COUNTS),
  ).toBe(false);
  expect(
    guestImportUtils.shouldShowSettingsGuestImport(accountAccess, {
      ...ZERO_COUNTS,
      products: 1,
    }),
  ).toBe(true);

  expect(guestImportUtils.hasGuestData(ZERO_COUNTS)).toBe(false);
  expect(
    guestImportUtils.resolveGuestImportPromptAction(true, ZERO_COUNTS),
  ).toBe("skip");
  expect(
    guestImportUtils.resolveGuestImportPromptAction(false, ZERO_COUNTS),
  ).toBe("mark-prompted");

  const withData = {
    ...ZERO_COUNTS,
    products: 1,
  };
  expect(guestImportUtils.hasGuestData(withData)).toBe(true);
  expect(
    guestImportUtils.resolveGuestImportPromptAction(false, withData),
  ).toBe("show");
  expect(
    guestImportUtils.resolveGuestImportPromptAction(true, withData),
  ).toBe("skip");

  // First login with no guest data marks the check complete; later guest data
  // does not auto-prompt, but Settings can still import it manually.
  await guestImport.markGuestImportPrompted("account-a");
  await seedMinimalOwner(activeAdapter, minimalGuestOptions());
  expect(
    guestImportUtils.resolveGuestImportPromptAction(
      await guestImport.isGuestImportPrompted("account-a"),
      await guestImport.fetchGuestDataCounts(),
    ),
  ).toBe("skip");
  expect(await guestImport.fetchGuestDataCounts()).toEqual({
    sales: 1,
    purchases: 1,
    products: 1,
    udharoCustomers: 1,
    udharoEntries: 1,
  });

  // "Not now" only flips the flag and leaves every guest row intact.
  await guestImport.markGuestImportPrompted("account-b");
  expect(await guestImport.fetchGuestDataCounts()).toEqual({
    sales: 1,
    purchases: 1,
    products: 1,
    udharoCustomers: 1,
    udharoEntries: 1,
  });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT COUNT(*) AS count FROM products WHERE owner_id = 'guest'",
    ),
  ).toEqual({ count: 1 });

  // Settings "Import guest data" uses the same import and empties guest mode.
  await guestImport.importGuestDataToAccount("account-a");
  expect(await guestImport.fetchGuestDataCounts()).toEqual(ZERO_COUNTS);
});

test("guest products merge on name and category unless a batch identity collides", async () => {
  const cases = [
    {
      name: "category differs",
      account: { productCategory: "Grocery" },
      guest: { productCategory: "Home" },
      merges: false,
    },
    {
      name: "supplier differs",
      account: { productCategory: "Grocery", productSupplier: "Acme" },
      guest: { productCategory: "Grocery", productSupplier: "Other" },
      merges: true,
    },
    {
      name: "cost differs",
      account: {
        productCategory: "Grocery",
        productSupplier: "Acme",
        productCost: 5,
      },
      guest: {
        productCategory: "Grocery",
        productSupplier: "Acme",
        productCost: 6,
      },
      merges: true,
    },
  ];

  for (const testCase of cases) {
    await freshDatabase();
    await seedMinimalOwner(
      activeAdapter,
      minimalAccountOptions(testCase.account),
    );
    await seedMinimalOwner(
      activeAdapter,
      minimalGuestOptions(testCase.guest),
    );

    await guestImport.importGuestDataToAccount("account-a");

    if (testCase.merges) {
      expect(
        await activeAdapter.getFirstAsync(
          "SELECT id FROM products WHERE id = 10",
        ),
      ).toBeNull();
      expect(
        await activeAdapter.getFirstAsync(
          "SELECT name, owner_id, product_id FROM stock_batches WHERE id = 10",
        ),
      ).toEqual({
        name: "Same",
        owner_id: "account-a",
        product_id: 1,
      });
      expect(
        await activeAdapter.getFirstAsync(
          "SELECT stock_quantity FROM products WHERE id = 1",
        ),
      ).toEqual({ stock_quantity: 8 });
      expect(
        await activeAdapter.getFirstAsync(
          "SELECT product_id, owner_id FROM sales_entries WHERE id = 100",
        ),
      ).toEqual({ product_id: 1, owner_id: "account-a" });
      expect(
        await activeAdapter.getFirstAsync(
          "SELECT product_id, owner_id FROM purchase_entries WHERE id = 110",
        ),
      ).toEqual({ product_id: 1, owner_id: "account-a" });
    } else {
      expect(
        await activeAdapter.getFirstAsync(
          "SELECT name, owner_id, stock_quantity FROM products WHERE id = 10",
        ),
      ).toEqual({
        name: "Same",
        owner_id: "account-a",
        stock_quantity: 4,
      });
      expect(
        await activeAdapter.getFirstAsync(
          "SELECT name, owner_id, product_id FROM stock_batches WHERE id = 10",
        ),
      ).toEqual({
        name: "Same",
        owner_id: "account-a",
        product_id: 10,
      });
      expect(
        await activeAdapter.getFirstAsync(
          "SELECT stock_quantity FROM products WHERE id = 1",
        ),
      ).toEqual({ stock_quantity: 4 });
    }
  }

  // Product matching is trimmed and case-insensitive on name/category; the
  // guest product's batches are moved and stock is recalculated.
  await freshDatabase();
  await seedMinimalOwner(
    activeAdapter,
    minimalAccountOptions({
      productName: "Same",
      productCategory: "Grocery",
      productSupplier: "Acme",
      productCost: 5,
    }),
  );
  await seedMinimalOwner(
    activeAdapter,
    minimalGuestOptions({
      productName: "same",
      productCategory: " grocery ",
      productSupplier: "Other",
      productCost: 6,
    }),
  );
  await activeAdapter.runAsync(
    `INSERT INTO stock_batches
       (id, owner_id, product_id, name, category, supplier, cost_price,
        selling_price, received_quantity, current_quantity, removed_quantity,
        created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    11,
    "guest",
    10,
    "same",
    "grocery",
    "Second",
    7,
    12,
    3,
    3,
    0,
    "2025-01-04 00:00:00",
    "2025-01-04 00:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO products
       (id, owner_id, name, category, price, cost_price, stock_quantity, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    12,
    "guest",
    "Same",
    "Home",
    10,
    5,
    2,
    "2025-01-01 00:00:00",
    "2025-01-01 00:00:00",
  );
  await activeAdapter.runAsync(
    `INSERT INTO stock_batches
       (id, owner_id, product_id, name, category, supplier, cost_price,
        selling_price, received_quantity, current_quantity, removed_quantity,
        created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    12,
    "guest",
    12,
    "Same",
    "Home",
    null,
    5,
    10,
    2,
    2,
    0,
    "2025-01-01 00:00:00",
    "2025-01-01 00:00:00",
  );

  await guestImport.importGuestDataToAccount("account-a");

  expect(
    await activeAdapter.getFirstAsync("SELECT id FROM products WHERE id = 10"),
  ).toBeNull();
  expect(
    await activeAdapter.getFirstAsync(
      `SELECT id, owner_id, product_id, name, category
       FROM stock_batches WHERE id = 11`,
    ),
  ).toEqual({
    id: 11,
    owner_id: "account-a",
    product_id: 1,
    name: "same",
    category: "grocery",
  });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT owner_id, product_id FROM stock_batches WHERE id = 10",
    ),
  ).toEqual({ owner_id: "account-a", product_id: 1 });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT stock_quantity FROM products WHERE id = 1",
    ),
  ).toEqual({ stock_quantity: 11 });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT owner_id, product_id, batch_id FROM sales_entries WHERE id = 100",
    ),
  ).toEqual({ owner_id: "account-a", product_id: 1, batch_id: 10 });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT owner_id, product_id, batch_id FROM purchase_entries WHERE id = 110",
    ),
  ).toEqual({ owner_id: "account-a", product_id: 1, batch_id: 10 });
  // Same name in a different category stays its own product.
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT owner_id, stock_quantity FROM products WHERE id = 12",
    ),
  ).toEqual({ owner_id: "account-a", stock_quantity: 2 });

  // Exact matching identity is trimmed/case-insensitive on name, category,
  // supplier, and cost; a match renames the product instead of merging.
  await freshDatabase();
  await seedMinimalOwner(
    activeAdapter,
    minimalAccountOptions({
      productName: "Same",
      productCategory: "Grocery",
      productSupplier: "Acme",
      productCost: 5,
    }),
  );
  await seedMinimalOwner(
    activeAdapter,
    minimalGuestOptions({
      productName: "same",
      productCategory: " grocery ",
      productSupplier: " ACME ",
      productCost: 5,
    }),
  );

  await guestImport.importGuestDataToAccount("account-a");

  expect(
    await activeAdapter.getFirstAsync(
      "SELECT name, owner_id FROM products WHERE id = 10",
    ),
  ).toEqual({ name: "same (guest)", owner_id: "account-a" });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT name, owner_id FROM stock_batches WHERE id = 10",
    ),
  ).toEqual({ name: "same (guest)", owner_id: "account-a" });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT name, owner_id FROM stock_batches WHERE id = 1",
    ),
  ).toEqual({ name: "Same", owner_id: "account-a" });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT stock_quantity FROM products WHERE id = 1",
    ),
  ).toEqual({ stock_quantity: 4 });
});

test("any colliding guest batch prevents merging the guest product", async () => {
  await freshDatabase();
  await seedMinimalOwner(
    activeAdapter,
    minimalAccountOptions({
      productName: "Same",
      productCategory: "Grocery",
      productSupplier: "Acme",
      productCost: 5,
    }),
  );
  await seedMinimalOwner(
    activeAdapter,
    minimalGuestOptions({
      productName: "same",
      productCategory: "Grocery",
      productSupplier: "Other",
      productCost: 6,
    }),
  );
  // The guest product's first batch differs, but this second batch shares the
  // account batch's full identity, so the whole product must stay separate.
  await activeAdapter.runAsync(
    `INSERT INTO stock_batches
       (id, owner_id, product_id, name, category, supplier, cost_price,
        selling_price, received_quantity, current_quantity, removed_quantity,
        created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    11,
    "guest",
    10,
    "same",
    "Grocery",
    "ACME",
    5,
    10,
    1,
    1,
    0,
    "2025-01-04 00:00:00",
    "2025-01-04 00:00:00",
  );

  await guestImport.importGuestDataToAccount("account-a");

  expect(
    await activeAdapter.getFirstAsync(
      "SELECT name, owner_id, stock_quantity FROM products WHERE id = 10",
    ),
  ).toEqual({ name: "same (guest)", owner_id: "account-a", stock_quantity: 4 });
  expect(
    await activeAdapter.getAllAsync(
      `SELECT id, name, owner_id, product_id FROM stock_batches
       WHERE id IN (10, 11) ORDER BY id`,
    ),
  ).toEqual([
    {
      id: 10,
      name: "same (guest)",
      owner_id: "account-a",
      product_id: 10,
    },
    {
      id: 11,
      name: "same (guest)",
      owner_id: "account-a",
      product_id: 10,
    },
  ]);
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT owner_id, product_id FROM sales_entries WHERE id = 100",
    ),
  ).toEqual({ owner_id: "account-a", product_id: 10 });
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT stock_quantity FROM products WHERE id = 1",
    ),
  ).toEqual({ stock_quantity: 4 });
});
