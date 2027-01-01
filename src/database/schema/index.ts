export const SCHEMA_VERSION = 11;

/**
 * Clean v10 baseline for the batch-based stock model, plus v11 repairing the
 * split post-sale correction columns for devices that applied the first v10
 * build.
 *
 * v10 intentionally does not migrate legacy rows. Applying it to a database
 * created by an older build drops the old tables and recreates an empty schema
 * with the owner-scoped batch tables. Remove this reset and write a preserving
 * migration before this build ships to real users with data worth keeping.
 */
export const MIGRATIONS: { version: number; name: string; sql: string }[] = [
  {
    version: 10,
    name: "stock_batches",
    sql: `
      DROP TABLE IF EXISTS batch_audit_log;
      DROP TABLE IF EXISTS sales_entries;
      DROP TABLE IF EXISTS purchase_entries;
      DROP TABLE IF EXISTS stock_batches;
      DROP TABLE IF EXISTS stock_deliveries;
      DROP TABLE IF EXISTS products;
      DROP TABLE IF EXISTS local_udaaro_ledger;
      DROP TABLE IF EXISTS udharo_entries;
      DROP TABLE IF EXISTS local_udaaro_customers;
      DROP TABLE IF EXISTS local_sync_queue;
      DROP TABLE IF EXISTS local_udaaro_backup_log;
      DROP TABLE IF EXISTS businesses;
      DROP TABLE IF EXISTS app_settings;

      CREATE TABLE app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE businesses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id TEXT NOT NULL DEFAULT 'guest',
        name TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'retail',
        pan TEXT,
        phone TEXT,
        address TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id TEXT NOT NULL DEFAULT 'guest',
        name TEXT NOT NULL,
        category TEXT,
        price REAL NOT NULL DEFAULT 0,
        cost_price REAL,
        stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE stock_batches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id TEXT NOT NULL DEFAULT 'guest',
        product_id INTEGER NOT NULL REFERENCES products (id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        category TEXT,
        supplier TEXT,
        cost_price REAL CHECK (cost_price IS NULL OR cost_price >= 0),
        selling_price REAL NOT NULL DEFAULT 0 CHECK (selling_price >= 0),
        received_quantity INTEGER NOT NULL DEFAULT 0 CHECK (received_quantity >= 0),
        current_quantity INTEGER NOT NULL DEFAULT 0 CHECK (current_quantity >= 0),
        removed_quantity INTEGER NOT NULL DEFAULT 0 CHECK (removed_quantity >= 0),
        first_sale_at TEXT,
        post_sale_cost_corrections INTEGER NOT NULL DEFAULT 0 CHECK (post_sale_cost_corrections BETWEEN 0 AND 2),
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

      CREATE TABLE sales_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id TEXT NOT NULL DEFAULT 'guest',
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
        bs_date TEXT,
        batch_id INTEGER REFERENCES stock_batches (id) ON DELETE SET NULL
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
        delivery_id INTEGER REFERENCES stock_deliveries (id) ON DELETE SET NULL,
        post_sale_quantity_corrections INTEGER NOT NULL DEFAULT 0
          CHECK (post_sale_quantity_corrections BETWEEN 0 AND 2)
      );

      CREATE TABLE batch_audit_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id TEXT NOT NULL DEFAULT 'guest',
        batch_id INTEGER NOT NULL REFERENCES stock_batches (id) ON DELETE CASCADE,
        operation_id TEXT NOT NULL,
        action TEXT NOT NULL CHECK (action IN ('cost_correction', 'quantity_correction', 'stock_removal')),
        field TEXT NOT NULL,
        old_value REAL,
        new_value REAL,
        reason TEXT NOT NULL,
        reason_note TEXT,
        changed_at TEXT NOT NULL DEFAULT (datetime('now')),
        bs_date TEXT
      );

      CREATE TABLE udharo_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id TEXT NOT NULL DEFAULT 'guest',
        name TEXT NOT NULL,
        amount REAL NOT NULL DEFAULT 0,
        due_date TEXT,
        status TEXT NOT NULL DEFAULT 'on_track',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        customer_id TEXT REFERENCES local_udaaro_customers (id) ON DELETE SET NULL,
        client_batch_id TEXT
      );

      CREATE TABLE local_udaaro_customers (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL DEFAULT 'guest',
        full_name TEXT NOT NULL,
        phone_number TEXT,
        address TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE local_udaaro_ledger (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL DEFAULT 'guest',
        customer_id TEXT NOT NULL REFERENCES local_udaaro_customers (id) ON DELETE CASCADE,
        transaction_type TEXT NOT NULL CHECK (transaction_type IN ('CREDIT_GIVEN', 'PAYMENT_RECEIVED')),
        amount REAL NOT NULL CHECK (amount > 0),
        transaction_date TEXT NOT NULL,
        notes TEXT,
        is_cleared INTEGER NOT NULL DEFAULT 0 CHECK (is_cleared IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        udharo_entry_id INTEGER REFERENCES udharo_entries (id) ON DELETE SET NULL,
        bs_date TEXT
      );

      CREATE TABLE local_sync_queue (
        id TEXT PRIMARY KEY,
        client_entry_id TEXT NOT NULL,
        entity_type TEXT NOT NULL CHECK (entity_type IN ('DAILY_SUMMARY', 'BATCH_SALE_ITEM', 'PURCHASE_BATCH', 'CREDIT_AGGREGATE')),
        payload_json TEXT NOT NULL,
        sync_status TEXT NOT NULL DEFAULT 'NOT_SYNCED' CHECK (sync_status IN ('NOT_SYNCED', 'SYNCING', 'SYNCED', 'FAILED')),
        retry_count INTEGER NOT NULL DEFAULT 0,
        entry_date TEXT NOT NULL,
        last_attempt_at TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        owner_id TEXT NOT NULL DEFAULT 'guest',
        UNIQUE (owner_id, client_entry_id)
      );

      CREATE TABLE local_udaaro_backup_log (
        id TEXT PRIMARY KEY,
        backup_at TEXT NOT NULL,
        record_count INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'UPLOADED', 'FAILED')),
        remote_ref TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        owner_id TEXT NOT NULL DEFAULT 'guest'
      );

      CREATE INDEX idx_sales_entries_owner_sold_at ON sales_entries (owner_id, sold_at);
      CREATE INDEX idx_purchase_entries_owner_purchased_at ON purchase_entries (owner_id, purchased_at);
      CREATE INDEX idx_udharo_entries_owner_created_at ON udharo_entries (owner_id, created_at);
      CREATE INDEX idx_products_owner_name ON products (owner_id, name COLLATE NOCASE);
      CREATE UNIQUE INDEX idx_sales_entries_owner_client_uuid ON sales_entries (owner_id, client_uuid);
      CREATE UNIQUE INDEX idx_purchase_entries_owner_client_uuid ON purchase_entries (owner_id, client_uuid);
      CREATE INDEX idx_sync_queue_owner_status ON local_sync_queue (owner_id, sync_status);
      CREATE INDEX idx_sync_queue_owner_entry_date ON local_sync_queue (owner_id, entry_date);
      CREATE INDEX idx_udaaro_customers_owner_name ON local_udaaro_customers (owner_id, full_name COLLATE NOCASE);
      CREATE INDEX idx_udaaro_ledger_owner_customer ON local_udaaro_ledger (owner_id, customer_id);
      CREATE INDEX idx_udaaro_ledger_owner_date ON local_udaaro_ledger (owner_id, transaction_date);
      CREATE INDEX idx_udaaro_ledger_owner_bs_date ON local_udaaro_ledger (owner_id, bs_date);
      CREATE INDEX idx_udaaro_ledger_owner_entry ON local_udaaro_ledger (owner_id, udharo_entry_id);
      CREATE INDEX idx_sales_entries_owner_product ON sales_entries (owner_id, product_id);
      CREATE INDEX idx_purchase_entries_owner_product ON purchase_entries (owner_id, product_id);
      CREATE INDEX idx_sales_entries_owner_batch ON sales_entries (owner_id, client_batch_id);
      CREATE INDEX idx_udharo_entries_owner_customer ON udharo_entries (owner_id, customer_id);
      CREATE INDEX idx_sales_entries_owner_bs_date ON sales_entries (owner_id, bs_date);
      CREATE INDEX idx_purchase_entries_owner_bs_date ON purchase_entries (owner_id, bs_date);
      CREATE INDEX idx_udaaro_backup_log_owner_backup_at ON local_udaaro_backup_log (owner_id, backup_at);
      CREATE INDEX idx_businesses_owner ON businesses (owner_id);
      CREATE INDEX idx_udaaro_ledger_customer ON local_udaaro_ledger (customer_id);
      CREATE INDEX idx_udharo_entries_customer ON udharo_entries (customer_id);
      CREATE INDEX idx_udaaro_ledger_entry ON local_udaaro_ledger (udharo_entry_id);

      CREATE INDEX idx_stock_batches_owner_product ON stock_batches (owner_id, product_id);
      CREATE INDEX idx_stock_batches_owner_match ON stock_batches (
        owner_id,
        name COLLATE NOCASE,
        category COLLATE NOCASE,
        supplier COLLATE NOCASE,
        cost_price
      );
      CREATE INDEX idx_stock_batches_owner_received ON stock_batches (owner_id, created_at);
      CREATE INDEX idx_stock_batches_owner_stock ON stock_batches (owner_id, current_quantity);
      CREATE INDEX idx_stock_deliveries_owner_purchased_at ON stock_deliveries (owner_id, purchased_at);
      CREATE INDEX idx_purchase_entries_owner_batch_id ON purchase_entries (owner_id, batch_id);
      CREATE INDEX idx_purchase_entries_owner_delivery ON purchase_entries (owner_id, delivery_id);
      CREATE INDEX idx_sales_entries_owner_batch_id ON sales_entries (owner_id, batch_id);
      CREATE INDEX idx_batch_audit_log_owner_batch ON batch_audit_log (owner_id, batch_id, changed_at);
    `,
  },
  {
    version: 11,
    name: "repair_post_sale_correction_columns",
    sql: "",
  },
];
