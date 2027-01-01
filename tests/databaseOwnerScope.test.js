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

const schema = await import("../src/database/schema/index.ts");
const migrations = await import("../src/database/migrations/index.ts");
const sqlite = await import("../src/database/sqlite.ts");
const ownership = await import("../src/database/ownership.ts");
const products = await import("../src/database/products.ts");
const syncQueue = await import("../src/database/edge/syncQueue.ts");
const customers = await import("../src/database/edge/udaaroCustomers.ts");
const ledger = await import("../src/database/edge/udaaroLedger.ts");
const backupLog = await import("../src/database/edge/backupLog.ts");
const inventoryRepo = await import(
  "../src/features/inventory/data/inventory.repository.ts"
);
const purchaseRepo = await import(
  "../src/features/purchase/data/purchase.repository.ts"
);
const stockRepo = await import(
  "../src/features/stock/data/stock.repository.ts"
);
const salesRepo = await import(
  "../src/features/sales/data/sales.repository.ts"
);
const udharoRepo = await import(
  "../src/features/udharo/data/udharo.repository.ts"
);
const dashboardRepo = await import(
  "../src/features/dashboard/data/dashboard.repository.ts"
);
const taxRepo = await import("../src/features/tax/data/tax.repository.ts");
const businessRepo = await import(
  "../src/features/business/data/business.repository.ts"
);
const accountRepo = await import(
  "../src/features/settings/data/account.repository.ts"
);
const settings = await import("../src/database/helpers/settings.ts");
const dateUtils = await import("../src/shared/utils/date.ts");
const formatter = await import("../src/shared/utils/formatter.ts");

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

async function freshDatabase() {
  if (sqlite.getDatabase()) await sqlite.closeDatabase();
  currentAdapter = createSqliteTestAdapter();
  activeAdapter = currentAdapter;
  uuidCounter = 0;
  ownership.resetActiveOwnerId();
  return sqlite.initDatabase();
}

async function countRows(ownerId) {
  const counts = {};
  for (const table of OWNER_TABLES) {
    const row = await activeAdapter.getFirstAsync(
      `SELECT COUNT(*) AS count FROM ${table} WHERE owner_id = ?`,
      ownerId,
    );
    counts[table] = row.count;
  }
  return counts;
}

async function seedOwnerDataset(ownerId, label, phone) {
  ownership.setActiveOwnerId(ownerId);
  const productName = `${label} Rice`;
  const saleCustomerName = `${label} Sale Customer`;
  const directCustomerName = `${label} Direct Customer`;
  const businessName = `${label} Store`;

  await inventoryRepo.createProduct({
    name: productName,
    price: 100,
    costPrice: 60,
    stockQuantity: 10,
  });
  const product = (await inventoryRepo.fetchProducts()).find(
    (item) => item.name === productName,
  );

  await purchaseRepo.createPurchaseEntry({
    product: productName,
    productId: product.id,
    quantity: 2,
    price: 50,
    amount: 100,
  });
  await salesRepo.createSalesBatch({
    items: [
      {
        product: productName,
        productId: product.id,
        quantity: 1,
        price: 100,
        amount: 100,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  await salesRepo.createSalesBatch({
    items: [
      {
        product: productName,
        productId: product.id,
        quantity: 1,
        price: 150,
        amount: 150,
      },
    ],
    paymentType: "udharo",
    customer: saleCustomerName,
    requireInventory: true,
  });
  await udharoRepo.createUdharoEntry({
    name: directCustomerName,
    amount: 50,
    phoneNumber: phone,
    dueDate: "2000-01-01",
  });

  const backupId = await backupLog.createBackupLog({
    backupAt: "2026-01-01 00:00:00",
    recordCount: label.charCodeAt(0),
  });
  const business = await businessRepo.createBusiness({
    name: businessName,
    type: "retail",
    pan: `${label}PAN`,
  });

  const fetchedProduct = (await inventoryRepo.fetchProducts()).find(
    (item) => item.name === productName,
  );
  const purchase = (await purchaseRepo.fetchPurchaseEntries())[0];
  const sales = await salesRepo.fetchSalesEntries();
  const sale = sales.find((entry) => entry.customer === saleCustomerName);
  const udharoEntries = await udharoRepo.fetchUdharoEntries();
  const directUdharo = udharoEntries.find(
    (entry) => entry.name === directCustomerName,
  );
  const fetchedCustomers = await customers.fetchCustomers();
  const saleCustomer = fetchedCustomers.find(
    (entry) => entry.fullName === saleCustomerName,
  );
  const directCustomer = fetchedCustomers.find(
    (entry) => entry.fullName === directCustomerName,
  );
  const ledgerEntry = (await ledger.fetchLedgerForCustomer(directCustomer.id))[0];
  const queueEntries = await syncQueue.fetchQueueEntries();

  return {
    ownerId,
    label,
    productName,
    productId: fetchedProduct.id,
    purchaseId: purchase.id,
    saleId: sale.id,
    directUdharoId: directUdharo.id,
    directCustomerId: directCustomer.id,
    saleCustomerId: saleCustomer.id,
    ledgerEntryId: ledgerEntry.id,
    backupId,
    businessId: business.id,
    businessName,
    queueIds: queueEntries.map((entry) => entry.id),
  };
}

async function seedWriteTarget(ownerId, label, phone) {
  ownership.setActiveOwnerId(ownerId);
  const productName = `${label} Product`;
  const customerName = `${label} Customer`;
  const businessName = `${label} Store`;

  await inventoryRepo.createProduct({
    name: productName,
    price: 100,
    costPrice: 50,
    stockQuantity: 10,
  });
  const product = (await inventoryRepo.fetchProducts()).find(
    (item) => item.name === productName,
  );
  await purchaseRepo.createPurchaseEntry({
    product: productName,
    productId: product.id,
    quantity: 2,
    price: 50,
    amount: 100,
  });
  await salesRepo.createSalesBatch({
    items: [
      {
        product: productName,
        productId: product.id,
        quantity: 1,
        price: 100,
        amount: 100,
      },
    ],
    paymentType: "cash",
    requireInventory: true,
  });
  await udharoRepo.createUdharoEntry({
    name: customerName,
    amount: 75,
    phoneNumber: phone,
  });

  const purchase = (await purchaseRepo.fetchPurchaseEntries())[0];
  const sale = (await salesRepo.fetchSalesEntries())[0];
  const udharo = (await udharoRepo.fetchUdharoEntries()).find(
    (entry) => entry.name === customerName,
  );
  const customer = (await customers.fetchCustomers()).find(
    (entry) => entry.fullName === customerName,
  );
  const ledgerEntry = (await ledger.fetchLedgerForCustomer(customer.id))[0];
  const backupId = await backupLog.createBackupLog({
    backupAt: "2026-01-01 00:00:00",
    recordCount: 3,
  });
  const business = await businessRepo.createBusiness({
    name: businessName,
    type: "retail",
  });
  const queueEntries = await syncQueue.fetchQueueEntries();

  return {
    ownerId,
    productId: product.id,
    productName,
    purchaseId: purchase.id,
    saleId: sale.id,
    udharoId: udharo.id,
    customerId: customer.id,
    customerName,
    ledgerEntryId: ledgerEntry.id,
    backupId,
    businessId: business.id,
    businessName,
    queueIds: queueEntries.map((entry) => entry.id),
  };
}

afterEach(async () => {
  if (sqlite.getDatabase()) await sqlite.closeDatabase();
  currentAdapter = null;
  activeAdapter = null;
  ownership.resetActiveOwnerId();
});

test("v10 clean reset wipes legacy data, creates the batch schema, and enforces owner/stock constraints", async () => {
  const adapter = createSqliteTestAdapter();
  try {
    await adapter.execAsync(`
      CREATE TABLE app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE businesses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'retail',
        pan TEXT,
        phone TEXT,
        address TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT,
        price REAL NOT NULL DEFAULT 0,
        cost_price REAL,
        stock_quantity INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE local_udaaro_customers (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        phone_number TEXT,
        address TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE udharo_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        amount REAL NOT NULL DEFAULT 0,
        due_date TEXT,
        status TEXT NOT NULL DEFAULT 'on_track',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        customer_id TEXT REFERENCES local_udaaro_customers (id) ON DELETE SET NULL,
        client_batch_id TEXT
      );
      CREATE TABLE local_udaaro_ledger (
        id TEXT PRIMARY KEY,
        customer_id TEXT NOT NULL REFERENCES local_udaaro_customers (id) ON DELETE CASCADE,
        transaction_type TEXT NOT NULL,
        amount REAL NOT NULL,
        transaction_date TEXT NOT NULL,
        notes TEXT,
        is_cleared INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        udharo_entry_id INTEGER REFERENCES udharo_entries (id) ON DELETE SET NULL,
        bs_date TEXT
      );
      CREATE TABLE sales_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        price REAL NOT NULL DEFAULT 0,
        amount REAL NOT NULL DEFAULT 0,
        customer TEXT,
        cost_price REAL,
        sold_at TEXT NOT NULL DEFAULT (datetime('now')),
        extra_detail TEXT,
        extra_value TEXT,
        color TEXT,
        client_uuid TEXT,
        product_id INTEGER REFERENCES products (id) ON DELETE SET NULL,
        client_batch_id TEXT,
        bs_date TEXT
      );
      CREATE TABLE purchase_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        price REAL NOT NULL DEFAULT 0,
        amount REAL NOT NULL DEFAULT 0,
        purchased_at TEXT NOT NULL DEFAULT (datetime('now')),
        client_uuid TEXT,
        product_id INTEGER REFERENCES products (id) ON DELETE SET NULL,
        bs_date TEXT
      );
      CREATE TABLE local_sync_queue (
        id TEXT PRIMARY KEY,
        client_entry_id TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        sync_status TEXT NOT NULL DEFAULT 'NOT_SYNCED',
        retry_count INTEGER NOT NULL DEFAULT 0,
        entry_date TEXT NOT NULL,
        last_attempt_at TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE local_udaaro_backup_log (
        id TEXT PRIMARY KEY,
        backup_at TEXT NOT NULL,
        record_count INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'PENDING',
        remote_ref TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX idx_sales_entries_client_uuid ON sales_entries (client_uuid);

      INSERT INTO app_settings (key, value) VALUES ('auth.session', 'legacy');
      INSERT INTO businesses (id, name, pan) VALUES (7, 'Old Store', '123');
      INSERT INTO products (id, name, category, price, cost_price, stock_quantity)
        VALUES (10, 'Sugar', 'Grocery', 120, 90, 12);
      INSERT INTO local_udaaro_customers (id, full_name) VALUES ('cust-1', 'Ram');
      INSERT INTO udharo_entries (id, name, amount, customer_id, client_batch_id)
        VALUES (40, 'Ram', 240, 'cust-1', 'batch-1');
      INSERT INTO local_udaaro_ledger
        (id, customer_id, transaction_type, amount, transaction_date, udharo_entry_id)
        VALUES ('ledger-1', 'cust-1', 'CREDIT_GIVEN', 240, '2025-02-01', 40);
      INSERT INTO sales_entries
        (id, product, quantity, price, amount, customer, cost_price, client_uuid, product_id)
        VALUES (20, 'Sugar', 2, 120, 240, 'Ram', 90, 'sale-1', 10);
      INSERT INTO purchase_entries
        (id, product, quantity, price, amount, client_uuid, product_id)
        VALUES (30, 'Sugar', 5, 90, 450, 'purchase-1', 10);
      INSERT INTO local_sync_queue
        (id, client_entry_id, entity_type, payload_json, entry_date)
        VALUES ('queue-1', 'sale-1', 'BATCH_SALE_ITEM', '{}', '2025-02-01');
      INSERT INTO local_udaaro_backup_log
        (id, backup_at, record_count) VALUES ('backup-1', '2025-02-02 00:00:00', 5);
    `);
    await adapter.execAsync("PRAGMA user_version = 9;");

    await migrations.migrateDatabase(adapter);

    expect(
      (await adapter.getFirstAsync("PRAGMA user_version")).user_version,
    ).toBe(11);

    for (const table of [
      "app_settings",
      "businesses",
      "products",
      "sales_entries",
      "purchase_entries",
      "stock_batches",
      "stock_deliveries",
      "batch_audit_log",
      "udharo_entries",
      "local_udaaro_customers",
      "local_udaaro_ledger",
      "local_sync_queue",
      "local_udaaro_backup_log",
    ]) {
      const row = await adapter.getFirstAsync(
        `SELECT COUNT(*) AS count FROM ${table}`,
      );
      expect(row.count).toBe(0);
    }

    const schemaTables = (
      await adapter.getAllAsync(
        "SELECT name FROM sqlite_master WHERE type = 'table'",
      )
    ).map((row) => row.name);
    for (const table of [
      "stock_batches",
      "stock_deliveries",
      "batch_audit_log",
    ]) {
      expect(schemaTables).toContain(table);
    }

    const salesColumns = (
      await adapter.getAllAsync("PRAGMA table_info(sales_entries)")
    ).map((row) => row.name);
    expect(salesColumns).toContain("batch_id");
    const purchaseColumns = (
      await adapter.getAllAsync("PRAGMA table_info(purchase_entries)")
    ).map((row) => row.name);
    expect(purchaseColumns).toContain("batch_id");
    expect(purchaseColumns).toContain("delivery_id");
    const batchColumns = (
      await adapter.getAllAsync("PRAGMA table_info(stock_batches)")
    ).map((row) => row.name);
    for (const column of [
      "received_quantity",
      "current_quantity",
      "removed_quantity",
      "first_sale_at",
      "post_sale_cost_corrections",
    ]) {
      expect(batchColumns).toContain(column);
    }
    expect(purchaseColumns).toContain("post_sale_quantity_corrections");

    const indexes = (
      await adapter.getAllAsync(
        "SELECT name FROM sqlite_master WHERE type = 'index'",
      )
    ).map((row) => row.name);
    for (const index of [
      "idx_sales_entries_owner_sold_at",
      "idx_sales_entries_owner_client_uuid",
      "idx_products_owner_name",
      "idx_stock_batches_owner_product",
      "idx_stock_batches_owner_match",
      "idx_stock_deliveries_owner_purchased_at",
      "idx_purchase_entries_owner_batch_id",
      "idx_purchase_entries_owner_delivery",
      "idx_sales_entries_owner_batch_id",
      "idx_batch_audit_log_owner_batch",
    ]) {
      expect(indexes).toContain(index);
    }
    expect(indexes).not.toContain("idx_sales_entries_client_uuid");

    await expect(
      adapter.runAsync(
        "INSERT INTO products (owner_id, name, stock_quantity) VALUES (?, ?, ?)",
        "account-a",
        "Negative",
        -1,
      ),
    ).rejects.toThrow();
    await adapter.runAsync(
      "INSERT INTO products (owner_id, name, stock_quantity) VALUES (?, ?, ?)",
      "account-a",
      "Sugar",
      0,
    );
    await expect(
      adapter.runAsync(
        `INSERT INTO stock_batches
           (owner_id, product_id, name, received_quantity, current_quantity)
         VALUES (?, 1, ?, 1, -1)`,
        "account-a",
        "Sugar",
      ),
    ).rejects.toThrow();
    await expect(
      adapter.runAsync(
        `INSERT INTO stock_batches
           (owner_id, product_id, name, received_quantity, current_quantity, post_sale_cost_corrections)
         VALUES (?, 1, ?, 1, 1, 3)`,
        "account-a",
        "Sugar",
      ),
    ).rejects.toThrow();
    await expect(
      adapter.runAsync(
        `INSERT INTO purchase_entries
           (owner_id, product, post_sale_quantity_corrections)
         VALUES (?, ?, 3)`,
        "account-a",
        "Sugar",
      ),
    ).rejects.toThrow();
    await adapter.runAsync(
      `INSERT INTO purchase_entries
         (owner_id, product, post_sale_quantity_corrections)
       VALUES (?, ?, 2)`,
      "account-a",
      "Sugar",
    );

    // Owner constraints still allow shared client UUIDs across owners, but not
    // duplicates within one owner.
    await adapter.runAsync(
      "INSERT INTO sales_entries (owner_id, product, client_uuid) VALUES (?, ?, ?)",
      "account-a",
      "A sale",
      "shared-sale-uuid",
    );
    await adapter.runAsync(
      "INSERT INTO sales_entries (owner_id, product, client_uuid) VALUES (?, ?, ?)",
      "account-b",
      "B sale",
      "shared-sale-uuid",
    );
    await expect(
      adapter.runAsync(
        "INSERT INTO sales_entries (owner_id, product, client_uuid) VALUES (?, ?, ?)",
        "account-a",
        "A duplicate",
        "shared-sale-uuid",
      ),
    ).rejects.toThrow();
    await adapter.runAsync(
      "INSERT INTO purchase_entries (owner_id, product, client_uuid) VALUES (?, ?, ?)",
      "account-a",
      "A purchase",
      "shared-purchase-uuid",
    );
    await adapter.runAsync(
      "INSERT INTO purchase_entries (owner_id, product, client_uuid) VALUES (?, ?, ?)",
      "account-b",
      "B purchase",
      "shared-purchase-uuid",
    );
    await expect(
      adapter.runAsync(
        "INSERT INTO purchase_entries (owner_id, product, client_uuid) VALUES (?, ?, ?)",
        "account-a",
        "A duplicate",
        "shared-purchase-uuid",
      ),
    ).rejects.toThrow();
    await adapter.runAsync(
      `INSERT INTO local_sync_queue
         (id, owner_id, client_entry_id, entity_type, payload_json, entry_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      "queue-a",
      "account-a",
      "sale-1",
      "BATCH_SALE_ITEM",
      "{}",
      "2025-02-01",
    );
    await adapter.runAsync(
      `INSERT INTO local_sync_queue
         (id, owner_id, client_entry_id, entity_type, payload_json, entry_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      "queue-b",
      "account-b",
      "sale-1",
      "BATCH_SALE_ITEM",
      "{}",
      "2025-02-01",
    );
    await expect(
      adapter.runAsync(
        `INSERT INTO local_sync_queue
           (id, owner_id, client_entry_id, entity_type, payload_json, entry_date)
         VALUES (?, ?, ?, ?, ?, ?)`,
        "queue-a-2",
        "account-a",
        "sale-1",
        "BATCH_SALE_ITEM",
        "{}",
        "2025-02-01",
      ),
    ).rejects.toThrow();
  } finally {
    await adapter.closeAsync();
  }
});

test("v11 repairs the first v10 build's post-sale correction columns without losing rows", async () => {
  const adapter = createSqliteTestAdapter();
  try {
    await adapter.execAsync(`
      CREATE TABLE products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id TEXT NOT NULL DEFAULT 'guest',
        name TEXT NOT NULL
      );
      CREATE TABLE stock_batches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id TEXT NOT NULL DEFAULT 'guest',
        product_id INTEGER NOT NULL REFERENCES products (id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        category TEXT,
        supplier TEXT,
        cost_price REAL,
        selling_price REAL NOT NULL DEFAULT 0,
        received_quantity INTEGER NOT NULL DEFAULT 0,
        current_quantity INTEGER NOT NULL DEFAULT 0,
        removed_quantity INTEGER NOT NULL DEFAULT 0,
        first_sale_at TEXT,
        post_sale_corrections INTEGER NOT NULL DEFAULT 0
          CHECK (post_sale_corrections BETWEEN 0 AND 2),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE stock_deliveries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id TEXT NOT NULL DEFAULT 'guest',
        supplier TEXT,
        purchased_at TEXT NOT NULL DEFAULT (datetime('now')),
        bs_date TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE purchase_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id TEXT NOT NULL DEFAULT 'guest',
        product TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        price REAL NOT NULL DEFAULT 0,
        amount REAL NOT NULL DEFAULT 0,
        purchased_at TEXT NOT NULL DEFAULT (datetime('now')),
        client_uuid TEXT,
        product_id INTEGER REFERENCES products (id) ON DELETE SET NULL,
        bs_date TEXT,
        batch_id INTEGER REFERENCES stock_batches (id) ON DELETE SET NULL,
        delivery_id INTEGER REFERENCES stock_deliveries (id) ON DELETE SET NULL
      );
      INSERT INTO products (id, owner_id, name)
        VALUES (1, 'account-a', 'Sugar');
      INSERT INTO stock_batches
        (id, owner_id, product_id, name, post_sale_corrections)
        VALUES (10, 'account-a', 1, 'Sugar', 2);
      INSERT INTO stock_deliveries (id, owner_id, supplier)
        VALUES (20, 'account-a', 'Acme');
      INSERT INTO purchase_entries
        (id, owner_id, product, product_id, batch_id, delivery_id, quantity)
        VALUES (30, 'account-a', 'Sugar', 1, 10, 20, 5);
    `);
    await adapter.execAsync("PRAGMA user_version = 10;");

    await migrations.migrateDatabase(adapter);

    expect(
      (await adapter.getFirstAsync("PRAGMA user_version")).user_version,
    ).toBe(11);
    const batchColumns = (
      await adapter.getAllAsync("PRAGMA table_info(stock_batches)")
    ).map((row) => row.name);
    expect(batchColumns).toContain("post_sale_cost_corrections");
    expect(batchColumns).not.toContain("post_sale_corrections");
    const purchaseColumns = (
      await adapter.getAllAsync("PRAGMA table_info(purchase_entries)")
    ).map((row) => row.name);
    expect(purchaseColumns).toContain("post_sale_quantity_corrections");

    expect(
      await adapter.getFirstAsync(
        `SELECT b.post_sale_cost_corrections,
                p.post_sale_quantity_corrections,
                p.quantity
         FROM purchase_entries p
         JOIN stock_batches b ON b.id = p.batch_id
         WHERE p.id = 30`,
      ),
    ).toEqual({
      post_sale_cost_corrections: 2,
      post_sale_quantity_corrections: 0,
      quantity: 5,
    });
    await expect(
      adapter.runAsync(
        "UPDATE stock_batches SET post_sale_cost_corrections = 3 WHERE id = 10",
      ),
    ).rejects.toThrow();
    await expect(
      adapter.runAsync(
        "UPDATE purchase_entries SET post_sale_quantity_corrections = 3 WHERE id = 30",
      ),
    ).rejects.toThrow();
  } finally {
    await adapter.closeAsync();
  }
});

test("all repository inserts tag rows with the active account owner", async () => {
  await freshDatabase();
  await seedOwnerDataset("account-a", "A", "9811111111");
  const batch = await activeAdapter.getFirstAsync(
    "SELECT id, cost_price FROM stock_batches WHERE owner_id = 'account-a' ORDER BY id LIMIT 1",
  );
  await stockRepo.correctBatch(batch.id, {
    costPrice: batch.cost_price + 1,
    reason: "typing_mistake",
  });

  for (const table of OWNER_TABLES) {
    const rows = await activeAdapter.getAllAsync(
      `SELECT owner_id FROM ${table}`,
    );
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.owner_id === "account-a")).toBe(true);
  }
});

test("guest, account A, and account B see only their own lists, totals, charts, and tax", async () => {
  await freshDatabase();
  await seedOwnerDataset("guest", "G", "9800000000");
  await seedOwnerDataset("account-a", "A", "9811111111");
  await seedOwnerDataset("account-b", "B", "9822222222");

  const currentMonth = dateUtils.toBsMonthKey(new Date());
  for (const [ownerId, label] of [
    ["guest", "G"],
    ["account-a", "A"],
    ["account-b", "B"],
  ]) {
    ownership.setActiveOwnerId(ownerId);
    const productName = `${label} Rice`;
    const saleCustomerName = `${label} Sale Customer`;
    const directCustomerName = `${label} Direct Customer`;

    expect((await inventoryRepo.fetchProducts()).map((row) => row.name)).toEqual([
      productName,
    ]);
    expect(
      (await inventoryRepo.fetchProductsPage(10, 0)).map((row) => row.name),
    ).toEqual([productName]);
    expect(await inventoryRepo.fetchProductSummary()).toEqual({
      productCount: 1,
      totalUnits: 10,
      totalStockValue: 580,
      lowStockCount: 0,
    });

    const sales = await salesRepo.fetchSalesEntries();
    expect(sales).toHaveLength(2);
    expect(sales.every((row) => row.product === productName)).toBe(true);
    expect(await salesRepo.fetchSalesSummary()).toEqual({
      totalAmount: 250,
      totalQuantity: 2,
      entryCount: 2,
    });

    expect(
      (await purchaseRepo.fetchPurchaseEntries()).map((row) => row.product),
    ).toEqual([productName]);
    expect(await purchaseRepo.fetchPurchaseSummary()).toEqual({
      totalAmount: 100,
      totalQuantity: 2,
      entryCount: 1,
    });

    const udharoEntries = await udharoRepo.fetchUdharoEntries();
    expect(udharoEntries).toHaveLength(2);
    expect(udharoEntries.map((row) => row.name).sort()).toEqual([
      directCustomerName,
      saleCustomerName,
    ]);
    expect(
      udharoEntries.find((row) => row.name === directCustomerName).phoneNumber,
    ).toBe(
      ownerId === "guest" ? "9800000000"
      : ownerId === "account-a" ? "9811111111"
      : "9822222222",
    );
    expect(await udharoRepo.fetchUdharoSummary()).toEqual({
      totalAmount: 200,
      entryCount: 2,
      overdueCount: 1,
    });

    const ownCustomers = await customers.fetchCustomers();
    expect(ownCustomers.map((row) => row.fullName).sort()).toEqual([
      directCustomerName,
      saleCustomerName,
    ]);
    const directCustomer = ownCustomers.find(
      (row) => row.fullName === directCustomerName,
    );
    const saleCustomer = ownCustomers.find(
      (row) => row.fullName === saleCustomerName,
    );
    expect(await ledger.fetchCustomerBalance(directCustomer.id)).toBe(50);
    expect(await ledger.fetchCustomerBalance(saleCustomer.id)).toBe(150);
    expect(
      (await ledger.fetchLedgerForCustomer(saleCustomer.id)).every(
        (row) => row.customerId === saleCustomer.id,
      ),
    ).toBe(true);

    const ownQueue = await syncQueue.fetchQueueEntries();
    expect(ownQueue).toHaveLength(3);
    expect(ownQueue.every((row) => row.payloadJson.includes(label))).toBe(true);
    expect(await backupLog.fetchBackupLogs()).toHaveLength(1);
    expect((await businessRepo.fetchBusiness()).name).toBe(`${label} Store`);

    expect(await dashboardRepo.fetchProfitSummary()).toEqual({
      totalSales: 250,
      totalCost: 120,
      profit: 130,
      unknownCostCount: 0,
    });
    const dashboard = await dashboardRepo.fetchDashboardData("today");
    const statValue = (labelText) =>
      dashboard.stats.find((stat) => stat.label === labelText).value;
    expect(statValue("Total Sales")).toBe(formatter.formatCurrency(250));
    expect(statValue("Total Profit")).toBe(formatter.formatCurrency(130));
    expect(statValue("Total Udharo")).toBe(formatter.formatCurrency(200));
    expect(statValue("Stock Value")).toBe(formatter.formatCurrency(580));

    const tax = await taxRepo.fetchTaxSummary(currentMonth);
    expect(tax.taxableSales).toBe(250);
    expect(tax.saleCount).toBe(2);
    expect(tax.inputPurchases).toBe(100);
    expect(tax.purchaseCount).toBe(1);
  }
});

test("owner-scoped writes, deletes, stock moves, ledger updates, outbox updates, and business edits cannot touch another owner", async () => {
  await freshDatabase();
  const target = await seedWriteTarget(
    "account-b",
    "B",
    "9822222222",
  );
  await seedWriteTarget("account-a", "A", "9811111111");

  ownership.setActiveOwnerId("account-a");
  await inventoryRepo.updateProduct(target.productId, {
    name: "Hacked",
    category: "Hacked",
    price: 1,
    costPrice: 1,
    stockQuantity: 999,
  });
  await inventoryRepo.deleteProduct(target.productId);
  await expect(
    inventoryRepo.adjustProductStock(target.productId, 5),
  ).rejects.toThrow("Direct stock adjustments are not available");
  await salesRepo.deleteSalesEntry(target.saleId);
  await purchaseRepo.deletePurchaseEntry(target.purchaseId);
  await udharoRepo.deleteUdharoEntry(target.udharoId);
  await customers.updateCustomer(target.customerId, {
    fullName: "Hacked",
    phoneNumber: "0000000000",
  });
  await customers.deleteCustomer(target.customerId);
  await ledger.markLedgerEntryCleared(target.ledgerEntryId, true);
  await backupLog.updateBackupStatus(target.backupId, "FAILED", "hacked");
  await syncQueue.markSyncing(target.queueIds);
  await syncQueue.markSynced(target.queueIds);
  await syncQueue.markFailed(target.queueIds);
  await businessRepo.updateBusiness(target.businessId, {
    name: "Hacked",
    pan: "000",
    phone: "000",
    address: "Hacked",
  });
  await businessRepo.updateBusinessType(target.businessId, "other");

  await expect(
    purchaseRepo.createPurchaseEntry({
      product: "Cross owner",
      productId: target.productId,
      quantity: 1,
      price: 10,
      amount: 10,
    }),
  ).rejects.toThrow("no longer in inventory");
  await expect(
    salesRepo.createSalesBatch({
      items: [
        {
          product: "Cross owner",
          productId: target.productId,
          quantity: 1,
          price: 10,
          amount: 10,
        },
      ],
      paymentType: "cash",
    }),
  ).rejects.toThrow("no longer in inventory");
  await expect(
    ledger.createLedgerEntry({
      customerId: target.customerId,
      transactionType: "CREDIT_GIVEN",
      amount: 10,
      transactionDate: dateUtils.formatLocalDate(new Date()),
    }),
  ).rejects.toThrow("Customer does not belong to the active owner");

  expect(await customers.fetchCustomerById(target.customerId)).toBeNull();
  expect(await ledger.fetchLedgerForCustomer(target.customerId)).toEqual([]);
  expect(await ledger.fetchCustomerBalance(target.customerId)).toBe(0);

  // A same-named sale in account A creates/uses A's own product row.
  await salesRepo.createSalesBatch({
    items: [
      { product: target.productName, quantity: 1, price: 33, amount: 33 },
    ],
    paymentType: "cash",
  });

  ownership.setActiveOwnerId("account-b");
  const product = (await inventoryRepo.fetchProducts()).find(
    (row) => row.id === target.productId,
  );
  expect(product).toMatchObject({
    id: target.productId,
    name: target.productName,
    category: null,
    price: 100,
    costPrice: 50,
    stockQuantity: 11,
  });
  expect((await inventoryRepo.fetchProducts()).map((row) => row.name)).toEqual([
    target.productName,
  ]);
  expect(await inventoryRepo.fetchProductSummary()).toEqual({
    productCount: 1,
    totalUnits: 11,
    totalStockValue: 550,
    lowStockCount: 0,
  });

  expect(await salesRepo.fetchSalesEntries()).toHaveLength(1);
  expect(await purchaseRepo.fetchPurchaseEntries()).toHaveLength(1);
  expect(await salesRepo.fetchSalesSummary()).toEqual({
    totalAmount: 100,
    totalQuantity: 1,
    entryCount: 1,
  });
  expect(await purchaseRepo.fetchPurchaseSummary()).toEqual({
    totalAmount: 100,
    totalQuantity: 2,
    entryCount: 1,
  });
  expect(await udharoRepo.fetchUdharoEntries()).toHaveLength(1);
  expect(await udharoRepo.fetchUdharoSummary()).toEqual({
    totalAmount: 75,
    entryCount: 1,
    overdueCount: 0,
  });

  const customer = await customers.fetchCustomerById(target.customerId);
  expect(customer).toMatchObject({
    id: target.customerId,
    fullName: target.customerName,
    phoneNumber: "9822222222",
  });
  expect(await ledger.fetchCustomerBalance(target.customerId)).toBe(75);
  expect(
    (await ledger.fetchLedgerForCustomer(target.customerId)).map(
      (row) => row.isCleared,
    ),
  ).toEqual([false]);

  const backup = (await backupLog.fetchBackupLogs())[0];
  expect(backup).toMatchObject({
    id: target.backupId,
    status: "PENDING",
    remoteRef: null,
  });

  const queue = await syncQueue.fetchQueueEntries();
  expect(queue).toHaveLength(2);
  expect(
    queue.every(
      (row) =>
        row.syncStatus === "NOT_SYNCED" && row.retryCount === 0,
    ),
  ).toBe(true);

  const business = await businessRepo.fetchBusiness();
  expect(business).toMatchObject({
    id: target.businessId,
    name: target.businessName,
    type: "retail",
    pan: null,
  });

  // Deleting the owner's own customer still cascades only that owner's ledger
  // and clears the customer link on the owner's udharo entry.
  await customers.deleteCustomer(target.customerId);
  expect(await customers.fetchCustomerById(target.customerId)).toBeNull();
  expect(await ledger.fetchLedgerForCustomer(target.customerId)).toEqual([]);
  expect(
    (await udharoRepo.fetchUdharoEntries()).find(
      (entry) => entry.id === target.udharoId,
    ).customerId,
  ).toBeNull();
});

test("product and customer name lookups are owner-scoped and deterministic for duplicates", async () => {
  await freshDatabase();
  const db = activeAdapter;

  const insertProduct = async (ownerId, name, createdAt) => {
    const result = await db.runAsync(
      `INSERT INTO products
         (owner_id, name, category, price, cost_price, stock_quantity, created_at, updated_at)
       VALUES (?, ?, NULL, 1, 1, 1, ?, ?)`,
      ownerId,
      name,
      createdAt,
      createdAt,
    );
    return result.lastInsertRowId;
  };

  const laterProduct = await insertProduct(
    "account-a",
    "Sugar",
    "2026-01-02 00:00:00",
  );
  const oldestProduct = await insertProduct(
    "account-a",
    "Sugar",
    "2026-01-01 00:00:00",
  );
  await insertProduct("account-a", "Sugar", "2026-01-01 00:00:00");
  const otherOwnerOlderProduct = await insertProduct(
    "account-b",
    "Sugar",
    "2020-01-01 00:00:00",
  );

  ownership.setActiveOwnerId("account-a");
  expect(await products.findProductIdByName(db, " sugar ")).toBe(
    oldestProduct,
  );
  expect(
    await products.findOrCreateProduct(db, "SUGAR", { price: 999 }),
  ).toBe(oldestProduct);
  expect(
    (await db.getAllAsync(
      "SELECT id FROM products WHERE owner_id = ? AND name = ?",
      "account-a",
      "Sugar",
    )).length,
  ).toBe(3);

  ownership.setActiveOwnerId("account-b");
  expect(await products.findProductIdByName(db, "Sugar")).toBe(
    otherOwnerOlderProduct,
  );
  const createdForB = await products.findOrCreateProduct(
    db,
    "Salt",
    { price: 20 },
  );
  const createdRow = await db.getFirstAsync(
    "SELECT owner_id FROM products WHERE id = ?",
    createdForB,
  );
  expect(createdRow.owner_id).toBe("account-b");

  const insertCustomer = async (id, ownerId, name, createdAt) => {
    await db.runAsync(
      `INSERT INTO local_udaaro_customers
         (owner_id, id, full_name, phone_number, address, created_at)
       VALUES (?, ?, ?, NULL, NULL, ?)`,
      ownerId,
      id,
      name,
      createdAt,
    );
  };

  await insertCustomer("c-0", "account-a", "Ram", "2026-01-02 00:00:00");
  await insertCustomer("c-2", "account-a", "Ram", "2026-01-01 00:00:00");
  await insertCustomer("c-1", "account-a", "Ram", "2026-01-01 00:00:00");
  await insertCustomer(
    "c-b",
    "account-b",
    "Ram",
    "2020-01-01 00:00:00",
  );

  ownership.setActiveOwnerId("account-a");
  expect(
    await customers.findOrCreateCustomer(
      { fullName: " Ram ", phoneNumber: "111" },
      db,
    ),
  ).toBe("c-1");
  const accountARows = await db.getAllAsync(
    `SELECT id, phone_number FROM local_udaaro_customers
     WHERE owner_id = ? ORDER BY id`,
    "account-a",
  );
  expect(accountARows).toEqual([
    { id: "c-0", phone_number: null },
    { id: "c-1", phone_number: "111" },
    { id: "c-2", phone_number: null },
  ]);
  const accountBRow = await db.getFirstAsync(
    "SELECT phone_number FROM local_udaaro_customers WHERE id = ?",
    "c-b",
  );
  expect(accountBRow.phone_number).toBeNull();

  ownership.setActiveOwnerId("account-b");
  expect(
    await customers.findOrCreateCustomer({ fullName: "ram" }, db),
  ).toBe("c-b");

  // An earlier account's duplicate must not be picked when B has no match.
  await insertCustomer(
    "c-a-only",
    "account-a",
    "Unique",
    "2020-01-01 00:00:00",
  );
  ownership.setActiveOwnerId("account-b");
  const newId = await customers.findOrCreateCustomer(
    { fullName: "Unique" },
    db,
  );
  const newCustomer = await customers.fetchCustomerById(newId);
  expect(newCustomer.fullName).toBe("Unique");
  const createdOwner = await db.getFirstAsync(
    "SELECT owner_id FROM local_udaaro_customers WHERE id = ?",
    newId,
  );
  expect(createdOwner.owner_id).toBe("account-b");
});

test("sync queue deduplication, status updates, and retention are owner-scoped", async () => {
  await freshDatabase();
  const input = {
    clientEntryId: "shared-entry",
    entityType: "BATCH_SALE_ITEM",
    payloadJson: '{"shared":true}',
    entryDate: "2000-01-01",
  };

  ownership.setActiveOwnerId("account-a");
  await syncQueue.enqueueRecord(input);
  await syncQueue.enqueueRecord(input);
  expect(await syncQueue.fetchQueueEntries()).toHaveLength(1);

  ownership.setActiveOwnerId("account-b");
  await syncQueue.enqueueRecord(input);
  expect(await syncQueue.fetchQueueEntries()).toHaveLength(1);

  ownership.setActiveOwnerId("account-a");
  const aEntry = (await syncQueue.fetchQueueEntries())[0];
  await syncQueue.markSyncing([aEntry.id]);
  expect((await syncQueue.fetchQueueEntries())[0].syncStatus).toBe("SYNCING");
  await syncQueue.markSynced([aEntry.id]);
  expect((await syncQueue.fetchQueueEntries())[0].syncStatus).toBe("SYNCED");

  ownership.setActiveOwnerId("account-b");
  expect((await syncQueue.fetchQueueEntries())[0].syncStatus).toBe("NOT_SYNCED");
  const bEntry = (await syncQueue.fetchQueueEntries())[0];
  await syncQueue.markSynced([bEntry.id]);

  ownership.setActiveOwnerId("account-b");
  expect(await syncQueue.purgeSyncedOlderThan(7)).toBe(1);
  expect(await syncQueue.fetchQueueEntries()).toHaveLength(0);

  ownership.setActiveOwnerId("account-a");
  expect(await syncQueue.purgeSyncedOlderThan(7)).toBe(1);
  expect(await syncQueue.fetchQueueEntries()).toHaveLength(0);

  // Update helpers called with another owner's row ID do nothing.
  ownership.setActiveOwnerId("account-b");
  await syncQueue.enqueueRecord({ ...input, clientEntryId: "b-target" });
  const bTarget = (await syncQueue.fetchQueueEntries())[0];
  ownership.setActiveOwnerId("account-a");
  await syncQueue.markFailed([bTarget.id]);
  await syncQueue.markSynced([bTarget.id]);
  await syncQueue.markSyncing([bTarget.id]);
  ownership.setActiveOwnerId("account-b");
  const bAfter = (await syncQueue.fetchQueueEntries())[0];
  expect(bAfter).toMatchObject({
    id: bTarget.id,
    syncStatus: "NOT_SYNCED",
    retryCount: 0,
    lastAttemptAt: null,
  });
});

test("delete all data removes only the active owner's rows and leaves settings intact", async () => {
  await freshDatabase();
  await seedOwnerDataset("guest", "G", "9800000000");
  await seedOwnerDataset("account-a", "A", "9811111111");
  await seedOwnerDataset("account-a", "AA", "9811111112");
  await seedOwnerDataset("account-b", "B", "9822222222");
  await settings.setSetting("settings.language", "ne");

  ownership.setActiveOwnerId("account-a");
  const aBatch = await activeAdapter.getFirstAsync(
    "SELECT id, cost_price FROM stock_batches WHERE owner_id = 'account-a' ORDER BY id LIMIT 1",
  );
  await stockRepo.correctBatch(aBatch.id, {
    costPrice: aBatch.cost_price + 1,
    reason: "typing_mistake",
  });

  const guestBefore = await countRows("guest");
  const bBefore = await countRows("account-b");
  const aBefore = await countRows("account-a");
  expect(Object.values(aBefore).every((count) => count > 0)).toBe(true);

  ownership.setActiveOwnerId("account-a");
  await accountRepo.deleteAllAccountData();

  expect(Object.values(await countRows("account-a")).every((count) => count === 0)).toBe(true);
  expect(await countRows("guest")).toEqual(guestBefore);
  expect(await countRows("account-b")).toEqual(bBefore);
  expect(await settings.getSetting("settings.language")).toBe("ne");

  expect(await inventoryRepo.fetchProducts()).toEqual([]);
  expect(await salesRepo.fetchSalesEntries()).toEqual([]);
  expect(await purchaseRepo.fetchPurchaseEntries()).toEqual([]);
  expect(await stockRepo.fetchStockDeliveries()).toEqual([]);
  expect(await stockRepo.fetchInStockBatches()).toEqual([]);
  expect(await udharoRepo.fetchUdharoEntries()).toEqual([]);
  expect(await customers.fetchCustomers()).toEqual([]);
  expect(await syncQueue.fetchQueueEntries()).toEqual([]);
  expect(await backupLog.fetchBackupLogs()).toEqual([]);
  expect(await businessRepo.fetchBusiness()).toBeNull();
  expect((await salesRepo.fetchSalesSummary()).entryCount).toBe(0);

  ownership.setActiveOwnerId("guest");
  expect((await salesRepo.fetchSalesSummary()).entryCount).toBe(2);
  expect((await inventoryRepo.fetchProducts()).map((row) => row.name)).toEqual([
    "G Rice",
  ]);

  ownership.setActiveOwnerId("account-b");
  expect((await salesRepo.fetchSalesSummary()).entryCount).toBe(2);
  expect((await inventoryRepo.fetchProducts()).map((row) => row.name)).toEqual([
    "B Rice",
  ]);
});
