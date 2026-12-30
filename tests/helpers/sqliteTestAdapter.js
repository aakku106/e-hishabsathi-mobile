import { Database } from "bun:sqlite";

/**
 * Minimal in-memory expo-sqlite adapter for bun:test. It keeps foreign keys
 * enabled like the app's main connection and maps Bun's result names to
 * expo-sqlite's `lastInsertRowId`.
 */
export function createSqliteTestAdapter() {
  const raw = new Database(":memory:");
  raw.exec("PRAGMA foreign_keys = ON;");
  let closed = false;

  const adapter = {
    async execAsync(sql) {
      raw.exec(sql);
    },
    async runAsync(sql, ...params) {
      const result = raw.prepare(sql).run(...params);
      return {
        lastInsertRowId: Number(result.lastInsertRowid),
        changes: Number(result.changes),
      };
    },
    async getFirstAsync(sql, ...params) {
      return raw.prepare(sql).get(...params) ?? null;
    },
    async getAllAsync(sql, ...params) {
      return raw.prepare(sql).all(...params);
    },
    async withTransactionAsync(task) {
      raw.exec("BEGIN");
      try {
        await task();
        raw.exec("COMMIT");
      } catch (error) {
        try {
          raw.exec("ROLLBACK");
        } catch {
          // Ignore rollback failures when SQLite already closed the transaction.
        }
        throw error;
      }
    },
    async withExclusiveTransactionAsync(task) {
      raw.exec("BEGIN");
      try {
        await task(adapter);
        raw.exec("COMMIT");
      } catch (error) {
        try {
          raw.exec("ROLLBACK");
        } catch {
          // Ignore rollback failures when SQLite already closed the transaction.
        }
        throw error;
      }
    },
    async closeAsync() {
      if (closed) return;
      closed = true;
      raw.close();
    },
  };

  return adapter;
}
