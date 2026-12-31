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
const authStore = await import("../src/store/auth.store.ts");
const session = await import("../src/features/auth/session.ts");
const { queryClient } = await import("../src/lib/queryClient.ts");
const { deleteAllDataAndSignOut } = await import(
  "../src/features/settings/hooks/useDeleteAllData.ts"
);

const useAuthStore = authStore.useAuthStore;

const PROFILE_A = {
  accountId: "dev-account-9811111111",
  ownerName: "Demo Owner 1111",
  username: "demo1111",
  businessName: "Demo Store 1111",
  phone: "9811111111",
  operatingLocation: "Kathmandu, Nepal",
  pan: "123456789",
};

const PROFILE_B = {
  accountId: "dev-account-9822222222",
  ownerName: "Demo Owner 2222",
  username: "demo2222",
  businessName: "Demo Store 2222",
  phone: "9822222222",
  operatingLocation: "Pokhara, Nepal",
  pan: null,
};

function resetAuthState() {
  useAuthStore.setState({
    ownerId: null,
    isGuest: false,
    profile: null,
    isAuthenticated: false,
    isHydrated: false,
  });
  ownership.resetActiveOwnerId();
  queryClient.clear();
}

async function freshDatabase() {
  if (sqlite.getDatabase()) await sqlite.closeDatabase();
  currentAdapter = createSqliteTestAdapter();
  activeAdapter = currentAdapter;
  uuidCounter = 0;
  resetAuthState();
  return sqlite.initDatabase();
}

async function countProducts(ownerId) {
  const row = await activeAdapter.getFirstAsync(
    "SELECT COUNT(*) AS count FROM products WHERE owner_id = ?",
    ownerId,
  );
  return row.count;
}

afterEach(async () => {
  if (sqlite.getDatabase()) await sqlite.closeDatabase();
  currentAdapter = null;
  activeAdapter = null;
  resetAuthState();
});

test("guest sign-in persists auth.session, sets the guest owner, and clears cached data", async () => {
  await freshDatabase();
  queryClient.setQueryData(["stale"], { owner: "previous" });

  await session.signInAsGuest();

  expect(await settings.getSetting(settings.SETTING_KEYS.authSession)).toBe(
    '{"type":"guest"}',
  );
  expect(useAuthStore.getState()).toMatchObject({
    ownerId: "guest",
    isGuest: true,
    profile: null,
    isAuthenticated: true,
    isHydrated: false,
  });
  expect(ownership.getActiveOwnerId()).toBe("guest");
  expect(queryClient.getQueryData(["stale"])).toBeUndefined();
});

test("account sign-in persists the full profile and owner changes clear cache only when the owner changes", async () => {
  await freshDatabase();
  await session.signInWithAccount(PROFILE_A);

  const stored = await settings.getSetting(settings.SETTING_KEYS.authSession);
  expect(JSON.parse(stored)).toEqual({
    type: "account",
    profile: PROFILE_A,
  });
  expect(useAuthStore.getState()).toMatchObject({
    ownerId: PROFILE_A.accountId,
    isGuest: false,
    profile: PROFILE_A,
    isAuthenticated: true,
  });
  expect(ownership.getActiveOwnerId()).toBe(PROFILE_A.accountId);

  const originalCancelQueries = queryClient.cancelQueries.bind(queryClient);
  let cancelCalls = 0;
  queryClient.cancelQueries = (...args) => {
    cancelCalls += 1;
    return originalCancelQueries(...args);
  };

  try {
    queryClient.setQueryData(["probe"], "same-owner");
    session.applyLocalSession({ type: "account", profile: PROFILE_A });
    expect(queryClient.getQueryData(["probe"])).toBe("same-owner");
    expect(cancelCalls).toBe(0);

    queryClient.setQueryData(["probe"], "before-switch");
    session.applyLocalSession({ type: "account", profile: PROFILE_B });
    // The clear is synchronous; no await between owner change and assertion.
    expect(queryClient.getQueryData(["probe"])).toBeUndefined();
    expect(cancelCalls).toBe(1);
    expect(ownership.getActiveOwnerId()).toBe(PROFILE_B.accountId);
    expect(useAuthStore.getState().profile).toEqual(PROFILE_B);

    queryClient.setQueryData(["probe"], "before-guest");
    session.applyLocalSession({ type: "guest" });
    expect(queryClient.getQueryData(["probe"])).toBeUndefined();
    expect(cancelCalls).toBe(2);
    expect(ownership.getActiveOwnerId()).toBe("guest");
  } finally {
    queryClient.cancelQueries = originalCancelQueries;
  }
});

test("logout removes only auth.session, clears cache, and preserves business data", async () => {
  await freshDatabase();
  await session.signInWithAccount(PROFILE_A);
  await activeAdapter.runAsync(
    "INSERT INTO products (owner_id, name) VALUES (?, ?)",
    PROFILE_A.accountId,
    "Saved product",
  );
  await activeAdapter.runAsync(
    "INSERT INTO products (owner_id, name) VALUES (?, ?)",
    "guest",
    "Guest product",
  );
  queryClient.setQueryData(["probe"], "account-data");

  await session.logoutSession();

  expect(await settings.getSetting(settings.SETTING_KEYS.authSession)).toBeNull();
  expect(useAuthStore.getState()).toMatchObject({
    ownerId: null,
    isGuest: false,
    profile: null,
    isAuthenticated: false,
  });
  expect(ownership.getActiveOwnerId()).toBe("guest");
  expect(queryClient.getQueryData(["probe"])).toBeUndefined();
  expect(await countProducts(PROFILE_A.accountId)).toBe(1);
  expect(await countProducts("guest")).toBe(1);
});

test("hydrateAuthSession restores an persisted account session offline and activates its owner", async () => {
  await freshDatabase();
  await settings.setSetting(
    settings.SETTING_KEYS.authSession,
    JSON.stringify({ type: "account", profile: PROFILE_A }),
  );
  await activeAdapter.runAsync(
    "INSERT INTO products (owner_id, name) VALUES (?, ?)",
    PROFILE_A.accountId,
    "Account product",
  );
  resetAuthState();

  await session.hydrateAuthSession();

  expect(useAuthStore.getState()).toMatchObject({
    ownerId: PROFILE_A.accountId,
    isGuest: false,
    profile: PROFILE_A,
    isAuthenticated: true,
    isHydrated: true,
  });
  expect(ownership.getActiveOwnerId()).toBe(PROFILE_A.accountId);
  expect(await countProducts(PROFILE_A.accountId)).toBe(1);
});

test("legacy guest flag migrates to auth.session and legacy keys are removed", async () => {
  await freshDatabase();
  await settings.setSetting(settings.SETTING_KEYS.legacyAuthGuest, "true");
  await settings.setSetting(settings.SETTING_KEYS.legacyAuthPan, "123");
  await settings.setSetting(
    settings.SETTING_KEYS.legacyAuthUsername,
    "old-user",
  );

  await session.hydrateAuthSession();

  expect(useAuthStore.getState()).toMatchObject({
    ownerId: "guest",
    isGuest: true,
    profile: null,
    isAuthenticated: true,
    isHydrated: true,
  });
  expect(await settings.getSetting(settings.SETTING_KEYS.authSession)).toBe(
    '{"type":"guest"}',
  );
  expect(
    await settings.getSetting(settings.SETTING_KEYS.legacyAuthGuest),
  ).toBeNull();
  expect(
    await settings.getSetting(settings.SETTING_KEYS.legacyAuthPan),
  ).toBeNull();
  expect(
    await settings.getSetting(settings.SETTING_KEYS.legacyAuthUsername),
  ).toBeNull();
});

test("legacy PAN/username sessions clear to login and invalid sessions are cleaned", async () => {
  await freshDatabase();
  await settings.setSetting(settings.SETTING_KEYS.legacyAuthPan, "123456789");
  await settings.setSetting(settings.SETTING_KEYS.legacyAuthUsername, "ram");
  await settings.setSetting(settings.SETTING_KEYS.legacyAuthGuest, "false");

  await session.hydrateAuthSession();

  expect(useAuthStore.getState()).toMatchObject({
    ownerId: null,
    isGuest: false,
    profile: null,
    isAuthenticated: false,
    isHydrated: true,
  });
  expect(
    await settings.getSetting(settings.SETTING_KEYS.legacyAuthPan),
  ).toBeNull();
  expect(
    await settings.getSetting(settings.SETTING_KEYS.legacyAuthUsername),
  ).toBeNull();
  expect(
    await settings.getSetting(settings.SETTING_KEYS.legacyAuthGuest),
  ).toBeNull();

  const invalidSessions = [
    "not-json",
    JSON.stringify({ type: "account", profile: { ...PROFILE_A, accountId: "guest" } }),
    JSON.stringify({ type: "unknown" }),
  ];
  for (const invalid of invalidSessions) {
    await settings.setSetting(settings.SETTING_KEYS.authSession, invalid);
    resetAuthState();
    await session.hydrateAuthSession();
    expect(useAuthStore.getState()).toMatchObject({
      ownerId: null,
      isAuthenticated: false,
      isHydrated: true,
    });
    expect(
      await settings.getSetting(settings.SETTING_KEYS.authSession),
    ).toBeNull();
  }
});

test("a valid auth.session wins over legacy keys, which are cleaned up", async () => {
  await freshDatabase();
  await settings.setSetting(
    settings.SETTING_KEYS.authSession,
    JSON.stringify({ type: "account", profile: PROFILE_A }),
  );
  await settings.setSetting(settings.SETTING_KEYS.legacyAuthGuest, "true");
  await settings.setSetting(settings.SETTING_KEYS.legacyAuthPan, "123");

  await session.hydrateAuthSession();

  expect(useAuthStore.getState()).toMatchObject({
    ownerId: PROFILE_A.accountId,
    isGuest: false,
    profile: PROFILE_A,
    isAuthenticated: true,
    isHydrated: true,
  });
  expect(
    await settings.getSetting(settings.SETTING_KEYS.legacyAuthGuest),
  ).toBeNull();
  expect(
    await settings.getSetting(settings.SETTING_KEYS.legacyAuthPan),
  ).toBeNull();
});

test("delete all data also clears the saved guest session so restart returns to login", async () => {
  await freshDatabase();
  await session.signInAsGuest();
  await activeAdapter.runAsync(
    "INSERT INTO products (owner_id, name) VALUES (?, ?)",
    "guest",
    "Guest product",
  );
  await activeAdapter.runAsync(
    "INSERT INTO products (owner_id, name) VALUES (?, ?)",
    PROFILE_A.accountId,
    "Other owner product",
  );
  await settings.setSetting(settings.SETTING_KEYS.language, "np");
  const sequenceBefore = await activeAdapter.getFirstAsync(
    "SELECT seq FROM sqlite_sequence WHERE name = 'products'",
  );
  queryClient.setQueryData(["probe"], "guest-data");

  await deleteAllDataAndSignOut();

  expect(await settings.getSetting(settings.SETTING_KEYS.authSession)).toBeNull();
  expect(useAuthStore.getState()).toMatchObject({
    ownerId: null,
    isGuest: false,
    profile: null,
    isAuthenticated: false,
  });
  expect(ownership.getActiveOwnerId()).toBe("guest");
  expect(queryClient.getQueryData(["probe"])).toBeUndefined();
  expect(await countProducts("guest")).toBe(0);
  expect(await countProducts(PROFILE_A.accountId)).toBe(1);
  expect(await settings.getSetting(settings.SETTING_KEYS.language)).toBe("np");
  expect(
    await activeAdapter.getFirstAsync(
      "SELECT seq FROM sqlite_sequence WHERE name = 'products'",
    ),
  ).toEqual(sequenceBefore);

  // Simulate the next launch: no saved session means the login screen shows.
  await settings.setSetting(settings.SETTING_KEYS.authSession, "ignored");
  await activeAdapter.runAsync(
    "DELETE FROM app_settings WHERE key = ?",
    settings.SETTING_KEYS.authSession,
  );
  resetAuthState();
  await session.hydrateAuthSession();
  expect(useAuthStore.getState()).toMatchObject({
    ownerId: null,
    isAuthenticated: false,
    isHydrated: true,
  });
});

test("legacy guest migration keeps the legacy flag when saving auth.session fails", async () => {
  await freshDatabase();
  await settings.setSetting(settings.SETTING_KEYS.legacyAuthGuest, "true");
  const originalRun = activeAdapter.runAsync;
  activeAdapter.runAsync = async (sql, ...params) => {
    if (
      sql.startsWith("INSERT INTO app_settings") &&
      params[0] === settings.SETTING_KEYS.authSession
    ) {
      throw new Error("forced session write failure");
    }
    return originalRun(sql, ...params);
  };

  try {
    await session.hydrateAuthSession();
  } finally {
    activeAdapter.runAsync = originalRun;
  }

  expect(useAuthStore.getState()).toMatchObject({
    ownerId: "guest",
    isGuest: true,
    profile: null,
    isAuthenticated: true,
    isHydrated: true,
  });
  expect(await settings.getSetting(settings.SETTING_KEYS.authSession)).toBeNull();
  expect(
    await settings.getSetting(settings.SETTING_KEYS.legacyAuthGuest),
  ).toBe("true");
});

test("hydrateAuthSession does not replace a sign-in that finishes while the stored session loads", async () => {
  await freshDatabase();
  await settings.setSetting(
    settings.SETTING_KEYS.authSession,
    JSON.stringify({ type: "account", profile: PROFILE_A }),
  );
  resetAuthState();

  const originalGetFirst = activeAdapter.getFirstAsync;
  let releaseRead;
  let markReadStarted;
  const readStarted = new Promise((resolve) => {
    markReadStarted = resolve;
  });
  const readGate = new Promise((resolve) => {
    releaseRead = resolve;
  });
  let intercepted = false;

  activeAdapter.getFirstAsync = async (sql, ...params) => {
    const row = await originalGetFirst(sql, ...params);
    if (
      !intercepted &&
      sql.includes("FROM app_settings") &&
      params[0] === settings.SETTING_KEYS.authSession
    ) {
      intercepted = true;
      markReadStarted();
      await readGate;
    }
    return row;
  };

  try {
    const hydration = session.hydrateAuthSession();
    await readStarted;
    await session.signInAsGuest();
    releaseRead();
    await hydration;
  } finally {
    activeAdapter.getFirstAsync = originalGetFirst;
  }

  expect(useAuthStore.getState()).toMatchObject({
    ownerId: "guest",
    isGuest: true,
    profile: null,
    isAuthenticated: true,
    isHydrated: true,
  });
  expect(ownership.getActiveOwnerId()).toBe("guest");
  expect(await settings.getSetting(settings.SETTING_KEYS.authSession)).toBe(
    '{"type":"guest"}',
  );
});

test("delete all data rolls back when the saved session cannot be removed", async () => {
  await freshDatabase();
  await session.signInWithAccount(PROFILE_A);
  await activeAdapter.runAsync(
    "INSERT INTO products (owner_id, name) VALUES (?, ?)",
    PROFILE_A.accountId,
    "Account A product",
  );
  queryClient.setQueryData(["probe"], "account-a-data");

  const originalRun = activeAdapter.runAsync;
  activeAdapter.runAsync = async (sql, ...params) => {
    if (
      sql.startsWith("DELETE FROM app_settings") &&
      params[0] === settings.SETTING_KEYS.authSession
    ) {
      throw new Error("forced session delete failure");
    }
    return originalRun(sql, ...params);
  };

  try {
    await expect(deleteAllDataAndSignOut()).rejects.toThrow(
      "forced session delete failure",
    );
  } finally {
    activeAdapter.runAsync = originalRun;
  }

  expect(await countProducts(PROFILE_A.accountId)).toBe(1);
  expect(await settings.getSetting(settings.SETTING_KEYS.authSession)).toBe(
    JSON.stringify({ type: "account", profile: PROFILE_A }),
  );
  expect(useAuthStore.getState()).toMatchObject({
    ownerId: PROFILE_A.accountId,
    profile: PROFILE_A,
    isAuthenticated: true,
  });
  expect(ownership.getActiveOwnerId()).toBe(PROFILE_A.accountId);
  expect(queryClient.getQueryData(["probe"])).toBe("account-a-data");
});

test("delete all data clears an account session while keeping other owners and preferences", async () => {
  await freshDatabase();
  await session.signInWithAccount(PROFILE_A);
  await activeAdapter.runAsync(
    "INSERT INTO products (owner_id, name) VALUES (?, ?)",
    PROFILE_A.accountId,
    "Account A product",
  );
  await activeAdapter.runAsync(
    "INSERT INTO products (owner_id, name) VALUES (?, ?)",
    PROFILE_B.accountId,
    "Account B product",
  );
  await activeAdapter.runAsync(
    "INSERT INTO products (owner_id, name) VALUES (?, ?)",
    "guest",
    "Guest product",
  );
  await settings.setSetting(settings.SETTING_KEYS.themeMode, "dark");
  queryClient.setQueryData(["probe"], "account-a-data");

  await deleteAllDataAndSignOut();

  expect(await settings.getSetting(settings.SETTING_KEYS.authSession)).toBeNull();
  expect(useAuthStore.getState()).toMatchObject({
    ownerId: null,
    isGuest: false,
    profile: null,
    isAuthenticated: false,
  });
  expect(queryClient.getQueryData(["probe"])).toBeUndefined();
  expect(await countProducts(PROFILE_A.accountId)).toBe(0);
  expect(await countProducts(PROFILE_B.accountId)).toBe(1);
  expect(await countProducts("guest")).toBe(1);
  expect(await settings.getSetting(settings.SETTING_KEYS.themeMode)).toBe(
    "dark",
  );
});
