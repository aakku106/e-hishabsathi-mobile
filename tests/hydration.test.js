import { afterEach, expect, mock, test } from "bun:test";

import { createSqliteTestAdapter } from "./helpers/sqliteTestAdapter.js";

let currentAdapter = null;
let activeAdapter = null;
globalThis.__DEV__ = false;

mock.module("expo-sqlite", () => ({
  openDatabaseAsync: async () => {
    if (!currentAdapter) throw new Error("No SQLite test adapter is active");
    return currentAdapter;
  },
}));
mock.module("expo-crypto", () => ({ randomUUID: () => "uuid" }));
mock.module("expo-constants", () => ({
  default: { expoConfig: { name: "E-HishabSathi", version: "test" } },
}));
mock.module("expo-device", () => ({ totalMemory: null }));
mock.module("expo-glass-effect", () => ({
  isGlassEffectAPIAvailable: () => false,
  isLiquidGlassAvailable: () => false,
}));
mock.module("react-native", () => ({
  Platform: { OS: "android", Version: 34 },
  AccessibilityInfo: {
    isReduceTransparencyEnabled: async () => false,
    addEventListener: () => {},
  },
}));

const sqlite = await import("../src/database/sqlite.ts");
const settings = await import("../src/database/helpers/settings.ts");
const authStore = await import("../src/store/auth.store.ts");
const settingsStore = await import("../src/store/settings.store.ts");
const { hydrateStores } = await import("../src/lib/hydration.ts");

const useAuthStore = authStore.useAuthStore;
const useSettingsStore = settingsStore.useSettingsStore;

afterEach(async () => {
  if (sqlite.getDatabase()) await sqlite.closeDatabase();
  currentAdapter = null;
  activeAdapter = null;
});

test("hydrateStores falls back per setting and still hydrates auth when a preference read fails", async () => {
  currentAdapter = createSqliteTestAdapter();
  activeAdapter = currentAdapter;
  await sqlite.initDatabase();
  await activeAdapter.runAsync(
    "INSERT INTO app_settings (key, value) VALUES (?, ?)",
    settings.SETTING_KEYS.themeMode,
    "dark",
  );
  await activeAdapter.runAsync(
    "INSERT INTO app_settings (key, value) VALUES (?, ?)",
    settings.SETTING_KEYS.language,
    "np",
  );
  await activeAdapter.runAsync(
    "INSERT INTO app_settings (key, value) VALUES (?, ?)",
    settings.SETTING_KEYS.authSession,
    JSON.stringify({ type: "guest" }),
  );
  useAuthStore.setState({
    ownerId: null,
    isGuest: false,
    profile: null,
    isAuthenticated: false,
    isHydrated: false,
  });

  const originalGetFirst = activeAdapter.getFirstAsync;
  activeAdapter.getFirstAsync = async (sql, ...params) => {
    if (
      sql.includes("FROM app_settings") &&
      params[0] === settings.SETTING_KEYS.salesStrictInventory
    ) {
      throw new Error("transient read failure");
    }
    return originalGetFirst(sql, ...params);
  };

  try {
    await hydrateStores();
  } finally {
    activeAdapter.getFirstAsync = originalGetFirst;
  }

  expect(useSettingsStore.getState()).toMatchObject({
    isHydrated: true,
    themeMode: "dark",
    language: "np",
    salesStrictInventory: true,
  });
  expect(useAuthStore.getState()).toMatchObject({
    ownerId: "guest",
    isGuest: true,
    isAuthenticated: true,
    isHydrated: true,
  });
});
