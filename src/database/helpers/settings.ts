import { getDatabase } from "../sqlite";

export async function getSetting(key: string): Promise<string | null> {
  const db = getDatabase();
  if (!db) return null;

  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM app_settings WHERE key = ?",
    key,
  );
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  await db.runAsync(
    "INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    key,
    value,
  );
}

export async function removeSetting(key: string): Promise<void> {
  const db = getDatabase();
  if (!db) throw new Error("Database is not ready yet");

  await db.runAsync("DELETE FROM app_settings WHERE key = ?", key);
}

export const SETTING_KEYS = {
  /** Serialized guest/account session, hydrated locally without network. */
  authSession: "auth.session",
  /** Legacy pre-account-session keys; migrated/removed during hydration. */
  legacyAuthPan: "auth.pan",
  legacyAuthUsername: "auth.username",
  legacyAuthGuest: "auth.guest",
  themeMode: "settings.themeMode",
  language: "settings.language",
  /** Sales may only use products that already exist in inventory. */
  salesStrictInventory: "settings.sales.strictInventory",
  /** Sound and visual confirmation after a sale is saved. */
  salesFeedback: {
    sound: "settings.sales.feedbackSound",
    visual: "settings.sales.feedbackVisual",
  },
  /** Per-page visibility of the floating AI assistant button. */
  aiAssistant: {
    sales: "settings.aiAssistant.sales",
    buy: "settings.aiAssistant.buy",
    udharo: "settings.aiAssistant.udharo",
    dashboard: "settings.aiAssistant.dashboard",
  },
  /** Per-page visibility of the recent-entries list. */
  recent: {
    sales: "settings.recent.sales",
    buy: "settings.recent.buy",
    udharo: "settings.recent.udharo",
  },
  /** Per-page visibility of the AI voice-entry button on the entry forms. */
  aiVoiceEntry: {
    sales: "settings.aiVoiceEntry.sales",
    buy: "settings.aiVoiceEntry.buy",
    udharo: "settings.aiVoiceEntry.udharo",
  },
  /**
   * Legacy shared key from before the toggle moved onto each entry page.
   * Read as a fallback so existing installs keep their choice; new writes
   * always go to the per-page keys above.
   */
  legacyAiVoiceEntry: "settings.aiVoiceEntry",
  /** Horizontal swipe between tab pages. */
  tabSwipe: "settings.tabSwipe",
} as const;
