import {
  getSetting,
  setSetting,
  SETTING_KEYS,
} from "@/database/helpers/settings";
import { hydrateAuthSession } from "@/features/auth/session";
import {
  DEFAULT_AI_ASSISTANT,
  DEFAULT_AI_VOICE_ENTRY,
  DEFAULT_RECENT_ENTRIES,
  DEFAULT_SALES_FEEDBACK,
  useSettingsStore,
  type AiAssistantSettings,
  type AiVoiceEntryPage,
  type AiVoiceEntrySettings,
  type PageKey,
  type RecentEntriesSettings,
  type SalesFeedbackSettings,
} from "@/store/settings.store";
import type { ThemeMode } from "@/providers/ThemeProvider";
import { resolveDeviceTierForDefaults } from "@/shared/utils/deviceTier";
import { logger } from "@/shared/utils/logger";

/** Stored booleans are `"true"` / `"false"`; anything else falls back. */
function parseFlag(value: string | null, fallback: boolean): boolean {
  if (value === null) return fallback;
  return value === "true";
}

async function readSettingOrNull(key: string): Promise<string | null> {
  try {
    return await getSetting(key);
  } catch (error) {
    logger.warn(`Could not read setting ${key}; using its default`, error);
    return null;
  }
}

export async function hydrateStores(): Promise<void> {
  try {
    const [
      themeMode,
      language,
      strictInventory,
      feedbackSound,
      feedbackVisual,
      aiSales,
      aiBuy,
      aiUdharo,
      aiDashboard,
      recentSales,
      recentBuy,
      recentUdharo,
      aiVoiceSales,
      aiVoiceBuy,
      aiVoiceUdharo,
      legacyAiVoiceEntry,
      tabSwipe,
      tier,
    ] = await Promise.all([
      readSettingOrNull(SETTING_KEYS.themeMode),
      readSettingOrNull(SETTING_KEYS.language),
      readSettingOrNull(SETTING_KEYS.salesStrictInventory),
      readSettingOrNull(SETTING_KEYS.salesFeedback.sound),
      readSettingOrNull(SETTING_KEYS.salesFeedback.visual),
      readSettingOrNull(SETTING_KEYS.aiAssistant.sales),
      readSettingOrNull(SETTING_KEYS.aiAssistant.buy),
      readSettingOrNull(SETTING_KEYS.aiAssistant.udharo),
      readSettingOrNull(SETTING_KEYS.aiAssistant.dashboard),
      readSettingOrNull(SETTING_KEYS.recent.sales),
      readSettingOrNull(SETTING_KEYS.recent.buy),
      readSettingOrNull(SETTING_KEYS.recent.udharo),
      readSettingOrNull(SETTING_KEYS.aiVoiceEntry.sales),
      readSettingOrNull(SETTING_KEYS.aiVoiceEntry.buy),
      readSettingOrNull(SETTING_KEYS.aiVoiceEntry.udharo),
      readSettingOrNull(SETTING_KEYS.legacyAiVoiceEntry),
      readSettingOrNull(SETTING_KEYS.tabSwipe),
      resolveDeviceTierForDefaults().catch((error) => {
        logger.warn("Could not resolve device tier during hydration", error);
        return "low" as const;
      }),
    ]);

    const storedTheme: ThemeMode =
      themeMode === "dark" || themeMode === "system" ? themeMode : "light";

    const salesFeedback: SalesFeedbackSettings = {
      sound: parseFlag(feedbackSound, DEFAULT_SALES_FEEDBACK.sound),
      visual: parseFlag(feedbackVisual, DEFAULT_SALES_FEEDBACK.visual),
    };

    const aiAssistant: AiAssistantSettings = {
      sales: parseFlag(aiSales, DEFAULT_AI_ASSISTANT.sales),
      buy: parseFlag(aiBuy, DEFAULT_AI_ASSISTANT.buy),
      udharo: parseFlag(aiUdharo, DEFAULT_AI_ASSISTANT.udharo),
      dashboard: parseFlag(aiDashboard, DEFAULT_AI_ASSISTANT.dashboard),
    };

    const recent: RecentEntriesSettings = {
      sales: parseFlag(recentSales, DEFAULT_RECENT_ENTRIES.sales),
      buy: parseFlag(recentBuy, DEFAULT_RECENT_ENTRIES.buy),
      udharo: parseFlag(recentUdharo, DEFAULT_RECENT_ENTRIES.udharo),
    };

    // Installs from before the toggle moved onto each page stored one shared
    // flag. Use it as the fallback until a page gets its own value.
    const legacyVoiceEntry = parseFlag(
      legacyAiVoiceEntry,
      DEFAULT_AI_VOICE_ENTRY.sales,
    );
    const aiVoiceEntry: AiVoiceEntrySettings = {
      sales: parseFlag(aiVoiceSales, legacyVoiceEntry),
      buy: parseFlag(aiVoiceBuy, legacyVoiceEntry),
      udharo: parseFlag(aiVoiceUdharo, legacyVoiceEntry),
    };

    useSettingsStore.getState().hydrate(
      storedTheme,
      language === "np" ? "np" : "en",
      {
        salesStrictInventory: parseFlag(strictInventory, true),
        salesFeedback,
        aiAssistant,
        recent,
        aiVoiceEntry,
        tabSwipeEnabled: parseFlag(tabSwipe, tier !== "low"),
      },
    );
  } catch (error) {
    logger.error("Failed to hydrate preferences; using defaults", error);
    useSettingsStore.getState().hydrate("light", "en");
  } finally {
    // Hydrate auth last so guards only open once preferences and the owner are set.
    await hydrateAuthSession();
  }
}

export async function persistThemeMode(mode: ThemeMode): Promise<void> {
  await setSetting(SETTING_KEYS.themeMode, mode);
}

export async function persistSalesStrictInventory(
  enabled: boolean,
): Promise<void> {
  await setSetting(SETTING_KEYS.salesStrictInventory, String(enabled));
}

export async function persistSalesFeedback(
  kind: keyof SalesFeedbackSettings,
  enabled: boolean,
): Promise<void> {
  await setSetting(SETTING_KEYS.salesFeedback[kind], String(enabled));
}

export async function persistAiAssistant(
  page: PageKey,
  enabled: boolean,
): Promise<void> {
  await setSetting(SETTING_KEYS.aiAssistant[page], String(enabled));
}

export async function persistRecent(
  page: "sales" | "buy" | "udharo",
  enabled: boolean,
): Promise<void> {
  const key =
    page === "sales"
      ? SETTING_KEYS.recent.sales
      : page === "buy"
        ? SETTING_KEYS.recent.buy
        : SETTING_KEYS.recent.udharo;
  await setSetting(key, String(enabled));
}

export async function persistTabSwipe(enabled: boolean): Promise<void> {
  await setSetting(SETTING_KEYS.tabSwipe, String(enabled));
}

export async function persistAiVoiceEntry(
  page: AiVoiceEntryPage,
  enabled: boolean,
): Promise<void> {
  await setSetting(SETTING_KEYS.aiVoiceEntry[page], String(enabled));
}
