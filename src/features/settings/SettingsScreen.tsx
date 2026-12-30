import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  Pressable,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMemo, useState } from "react";

import { APP } from "@/config/app";
import { setSetting, SETTING_KEYS } from "@/database/helpers/settings";
import { GuestImportModal } from "@/features/guest-import/components/GuestImportModal";
import { useGuestDataCounts } from "@/features/guest-import/hooks/useGuestDataCounts";
import { shouldShowSettingsGuestImport } from "@/features/guest-import/utils";
import { persistTabSwipe, persistThemeMode } from "@/lib/hydration";
import { persistSetting } from "@/features/settings/utils/persistSetting";
import { useTheme, type ThemeMode } from "@/providers/ThemeProvider";
import { useAuthStore } from "@/store/auth.store";
import { useSettingsStore } from "@/store/settings.store";
import { AppHeader } from "@/shared/components/Header/AppHeader";
import { Colors_SettingsPage, getThemedColors } from "@/shared/constants/colors";
import { NAV_TABS } from "@/shared/constants/navigationTabs";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { tierBoxShadow, withAlpha } from "@/shared/constants/shadows";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import {
  getDeviceTierInfo,
  useDeviceTier,
  type DeviceTier,
} from "@/shared/utils/deviceTier";
import { hapticError, hapticSelection } from "@/shared/utils/haptics";
import { notify } from "@/shared/utils/dialogs";

import { SettingsToggleRow } from "./components/SettingsToggleRow";

const COPY = {
  en: {
    settings: "Settings",
    subtitle: "Manage your shop and preferences",
    profile: "Profile",
    guestMode: "Guest mode",
    guestModeHint: "Using the app without an account",
    phone: "Phone",
    location: "Location",
    pan: "PAN",
    manage: "Manage",
    preferences: "Preferences",
    general: "General",
    about: "About",
    inventory: "Inventory",
    products: "Products and stock",
    tax: "Tax / VAT",
    vat: "Monthly VAT summary",
    importGuestData: "Import guest data",
    importGuestDataHint:
      "Move guest sales, purchases, products and udharo into this account",
    pages: "Pages",
    sales: "Sales",
    buy: "Buy",
    udharo: "Udharo",
    dashboard: "Dashboard",
    strictInventory: "Only sell inventory items",
    strictInventoryHint: "Sales must use products that already exist in Inventory",
    aiAssistant: "AI assistant",
    aiAssistantHint: "Show the floating AI button on this page",
    appearance: "Appearance",
    appearanceHint: "Choose how the app looks",
    system: "System",
    dark: "Dark",
    light: "Light",
    notifications: "Notifications",
    language: "Change Language",
    terms: "Terms & Conditions",
    privacy: "Privacy Policy",
    appName: "App name",
    version: "Version",
    english: "English",
    nepali: "नेपाली",
    performanceTier: "Performance tier",
    saveErrorTitle: "Could not save the setting",
    saveErrorBody: "Please try again.",
    swipePages: "Swipe between pages",
    swipePagesHint: "Swipe left or right to switch tabs",
    device: "Device",
    platform: "Platform",
    model: "Model",
    memory: "Memory",
    liquidGlass: "Liquid Glass",
    reduceTransparency: "Reduce transparency",
    available: "Available",
    unavailable: "Not available",
    enabled: "On",
    disabled: "Off",
    unknown: "Unknown",
    tierCuttingEdge: "Cutting edge",
    tierMid: "Mid-range",
    tierLow: "Low-end",
  },
  np: {
    settings: "सेटिङहरू",
    subtitle: "आफ्नो पसल र प्राथमिकता व्यवस्थापन गर्नुहोस्",
    profile: "प्रोफाइल",
    guestMode: "अतिथि मोड",
    guestModeHint: "खाता बिना एप प्रयोग गर्दै",
    phone: "फोन",
    location: "स्थान",
    pan: "PAN",
    manage: "व्यवस्थापन",
    preferences: "प्राथमिकताहरू",
    general: "सामान्य",
    about: "बारेमा",
    inventory: "इन्भेन्टरी",
    products: "उत्पादन र स्टक",
    tax: "कर / VAT",
    vat: "मासिक VAT सारांश",
    importGuestData: "अतिथि डेटा आयात गर्नुहोस्",
    importGuestDataHint:
      "अतिथिका बिक्री, खरिद, उत्पादन र उधारो यो खातामा सार्नुहोस्",
    pages: "पृष्ठहरू",
    sales: "बिक्री",
    buy: "खरिद",
    udharo: "उधारो",
    dashboard: "ड्यासबोर्ड",
    strictInventory: "इन्भेन्टरीका सामान मात्र बेच्नुहोस्",
    strictInventoryHint: "बिक्री गर्न इन्भेन्टरीमा रहेका उत्पादन मात्र प्रयोग गर्नुपर्छ",
    aiAssistant: "AI सहायक",
    aiAssistantHint: "यो पृष्ठमा तैरने AI सहायक बटन देखाउनुहोस्",
    appearance: "देखावट",
    appearanceHint: "एप कस्तो देखिने छान्नुहोस्",
    system: "सिस्टम",
    dark: "गाढा",
    light: "उज्यालो",
    notifications: "सूचनाहरू",
    language: "भाषा परिवर्तन",
    terms: "नियम तथा सर्तहरू",
    privacy: "गोपनीयता नीति",
    appName: "एपको नाम",
    version: "संस्करण",
    english: "English",
    nepali: "नेपाली",
    performanceTier: "प्रदर्शन स्तर",
    saveErrorTitle: "सेटिङ सुरक्षित गर्न सकिएन",
    saveErrorBody: "कृपया फेरि प्रयास गर्नुहोस्।",
    swipePages: "पृष्ठहरू बीच स्वाइप",
    swipePagesHint: "ट्याब परिवर्तन गर्न बायाँ वा दायाँ स्वाइप गर्नुहोस्",
    device: "यन्त्र",
    platform: "प्लेटफर्म",
    model: "मोडेल",
    memory: "मेमोरी",
    liquidGlass: "Liquid Glass",
    reduceTransparency: "पारदर्शिता घटाउनु",
    available: "उपलब्ध",
    unavailable: "उपलब्ध छैन",
    enabled: "सक्रिय",
    disabled: "निष्क्रिय",
    unknown: "अज्ञात",
    tierCuttingEdge: "उच्च स्तर",
    tierMid: "मध्यम स्तर",
    tierLow: "न्यून स्तर",
  },
} as const;

const THEME_OPTIONS: {
  mode: ThemeMode;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[] = [
  { mode: "system", icon: "theme-light-dark" },
  { mode: "dark", icon: "weather-night" },
  { mode: "light", icon: "white-balance-sunny" },
];

/** Formats reported RAM bytes as `"5.7 GB"`; `null` when unavailable. */
function formatMemory(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  const gigabytes = bytes / 1024 ** 3;
  return `${gigabytes.toFixed(1).replace(/\.0$/, "")} GB`;
}

type SettingsLinkProps = {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value?: string;
  colors: typeof Colors_SettingsPage;
  styles: ReturnType<typeof createStyles>;
  onPress?: () => void;
  /** Page accent used for the row icon; defaults to the settings primary. */
  accent?: string;
};

function SettingsLink({
  icon,
  label,
  value,
  colors,
  styles,
  onPress,
  accent,
}: SettingsLinkProps) {
  const row = (
    <View style={styles.settingRow}>
      <View style={styles.rowLeading}>
        <View
          style={[
            styles.smallIcon,
            {
              backgroundColor:
                accent ? withAlpha(accent, 0.14) : colors.primarySoft,
            },
          ]}>
          <MaterialCommunityIcons
            name={icon}
            size={18}
            color={accent ?? colors.primary}
          />
        </View>
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      {!!value && <Text style={styles.settingValue}>{value}</Text>}
      <MaterialCommunityIcons
        name="chevron-right"
        size={22}
        color={colors.textMuted}
      />
    </View>
  );

  if (!onPress) return row;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.8}
      onPress={onPress}
      style={styles.settingRow}>
      {row}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const profile = useAuthStore((state) => state.profile);
  const isGuest = useAuthStore((state) => state.isGuest);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accountProfile = isGuest ? null : profile;
  const guestCountsQuery = useGuestDataCounts(accountProfile !== null);
  const showGuestImport = shouldShowSettingsGuestImport(
    {
      isAuthenticated,
      isGuest,
      hasProfile: profile !== null,
    },
    guestCountsQuery.data,
  );
  const {
    themeMode,
    setThemeMode,
    language,
    setLanguage,
    tabSwipeEnabled,
    setTabSwipeEnabled,
  } = useSettingsStore();
  const copy = COPY[language];
  const { isDark } = useTheme();
  const tier = useDeviceTier();
  const colors = useMemo(
    () => getThemedColors(Colors_SettingsPage, isDark),
    [isDark],
  );
  const styles = useMemo(() => createStyles(colors, tier), [colors, tier]);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [guestImportVisible, setGuestImportVisible] = useState(false);

  const deviceInfo = getDeviceTierInfo();
  const tierName =
    tier === "high" ? copy.tierCuttingEdge
    : tier === "mid" ? copy.tierMid
    : copy.tierLow;
  const tierBadgeLabel =
    tier === "high" ? "Tier 1"
    : tier === "mid" ? "Tier 2"
    : "Tier 3";
  const tierColor =
    tier === "high" ? colors.success
    : tier === "mid" ? colors.warning
    : colors.danger;

  const showSaveError = () => {
    hapticError();
    notify(copy.saveErrorTitle, copy.saveErrorBody);
  };

  const handleThemeChange = async (mode: ThemeMode) => {
    if (mode === themeMode) return;

    hapticSelection();
    const saved = await persistSetting({
      previous: themeMode,
      next: mode,
      apply: setThemeMode,
      persist: persistThemeMode,
    });
    if (!saved) showSaveError();
  };

  const handleLanguageChange = async () => {
    const nextLanguage = language === "en" ? "np" : "en";
    hapticSelection();
    const saved = await persistSetting({
      previous: language,
      next: nextLanguage,
      apply: setLanguage,
      persist: (value) => setSetting(SETTING_KEYS.language, value),
    });
    if (!saved) showSaveError();
  };

  const handleTabSwipeChange = async (enabled: boolean) => {
    hapticSelection();
    const saved = await persistSetting({
      previous: tabSwipeEnabled,
      next: enabled,
      apply: setTabSwipeEnabled,
      persist: persistTabSwipe,
    });
    if (!saved) showSaveError();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["bottom", "left", "right"]}>
      <View style={styles.headerOverlay} onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}>
        <AppHeader title={copy.settings} colors={colors} edgeToEdge showNotifications={false} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: headerHeight + Spacing.lg }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{copy.profile}</Text>
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.85}
            onPress={() => router.push("/account")}
            style={styles.card}>
            <View style={styles.profileRow}>
              <LinearGradient
                colors={[colors.primary, colors.primaryDeep]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(accountProfile?.businessName ?? "G")
                    .charAt(0)
                    .toUpperCase()}
                </Text>
              </LinearGradient>
              <View style={styles.profileText}>
                <Text style={styles.profileName}>
                  {accountProfile?.businessName ?? copy.guestMode}
                </Text>
                <Text style={styles.profileMeta}>
                  {accountProfile ?
                    `${accountProfile.ownerName} · @${accountProfile.username}`
                  : copy.guestModeHint}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={22}
                color={colors.textMuted}
              />
            </View>

            {!!accountProfile?.pan && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>{copy.pan}</Text>
                <Text style={styles.detailValue}>{accountProfile.pan}</Text>
              </View>
            )}
            {!!accountProfile?.phone && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>{copy.phone}</Text>
                <Text style={styles.detailValue}>{accountProfile.phone}</Text>
              </View>
            )}
            {!!accountProfile?.operatingLocation && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>{copy.location}</Text>
                <Text style={styles.detailValue}>
                  {accountProfile.operatingLocation}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{copy.manage}</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.linkRow}
              activeOpacity={0.8}
              onPress={() => router.push("/inventory")}>
              <View style={styles.linkIcon}>
                <MaterialCommunityIcons
                  name="package-variant-closed"
                  size={20}
                  color={colors.primary}
                />
              </View>
              <View style={styles.linkTextWrap}>
                <Text style={styles.settingLabel}>{copy.inventory}</Text>
                <Text style={styles.settingHint}>{copy.products}</Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={22}
                color={colors.textMuted}
              />
            </TouchableOpacity>

            <View style={styles.rowDivider} />

            <TouchableOpacity
              style={styles.linkRow}
              activeOpacity={0.8}
              onPress={() => router.push("/tax")}>
              <View style={styles.linkIcon}>
                <MaterialCommunityIcons
                  name="file-percent-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>
              <View style={styles.linkTextWrap}>
                <Text style={styles.settingLabel}>{copy.tax}</Text>
                <Text style={styles.settingHint}>{copy.vat}</Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={22}
                color={colors.textMuted}
              />
            </TouchableOpacity>

            {showGuestImport && (
              <>
                <View style={styles.rowDivider} />
                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.linkRow}
                  activeOpacity={0.8}
                  onPress={() => {
                    hapticSelection();
                    setGuestImportVisible(true);
                  }}>
                  <View style={styles.linkIcon}>
                    <MaterialCommunityIcons
                      name="database-import-outline"
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.linkTextWrap}>
                    <Text style={styles.settingLabel}>
                      {copy.importGuestData}
                    </Text>
                    <Text style={styles.settingHint}>
                      {copy.importGuestDataHint}
                    </Text>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={22}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{copy.preferences}</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingTextWrap}>
                <Text style={styles.settingLabel}>{copy.appearance}</Text>
                <Text style={styles.settingHint}>{copy.appearanceHint}</Text>
              </View>
            </View>

            <View style={styles.themeOptions}>
              {THEME_OPTIONS.map((option) => {
                const selected = themeMode === option.mode;
                return (
                  <Pressable
                    key={option.mode}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    onPress={() => handleThemeChange(option.mode)}
                    style={[
                      styles.themeOption,
                      selected && styles.themeOptionActive,
                    ]}>
                    <MaterialCommunityIcons
                      name={option.icon}
                      size={17}
                      color={selected ? colors.onPrimary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.themeOptionLabel,
                        selected && styles.themeOptionLabelActive,
                      ]}>
                      {copy[option.mode]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.rowDivider} />

            <SettingsToggleRow
              label={copy.swipePages}
              hint={copy.swipePagesHint}
              value={tabSwipeEnabled}
              onValueChange={handleTabSwipeChange}
              colors={colors}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{copy.device}</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingTextWrap}>
                <Text style={styles.settingLabel}>
                  {copy.performanceTier}
                </Text>
                <Text style={styles.settingHint}>
                  {tierName} · {deviceInfo.reason}
                </Text>
              </View>
              <View
                style={[
                  styles.tierBadge,
                  { backgroundColor: withAlpha(tierColor, 0.14) },
                ]}>
                <Text style={[styles.tierBadgeText, { color: tierColor }]}>
                  {tierBadgeLabel}
                </Text>
              </View>
            </View>
            <View style={styles.rowDivider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{copy.platform}</Text>
              <Text style={styles.detailValue}>{deviceInfo.os}</Text>
            </View>
            <View style={styles.rowDivider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{copy.model}</Text>
              <Text style={styles.detailValue}>{deviceInfo.model}</Text>
            </View>
            <View style={styles.rowDivider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{copy.memory}</Text>
              <Text style={styles.detailValue}>
                {formatMemory(deviceInfo.totalMemory) ?? copy.unknown}
              </Text>
            </View>
            {Platform.OS === "ios" && (
              <>
                <View style={styles.rowDivider} />
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{copy.liquidGlass}</Text>
                  <Text style={styles.detailValue}>
                    {deviceInfo.liquidGlass ?
                      copy.available
                    : copy.unavailable}
                  </Text>
                </View>
                <View style={styles.rowDivider} />
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    {copy.reduceTransparency}
                  </Text>
                  <Text style={styles.detailValue}>
                    {deviceInfo.reduceTransparency ?
                      copy.enabled
                    : copy.disabled}
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{copy.general}</Text>
          <View style={styles.card}>
            <SettingsLink
              icon="bell-outline"
              label={copy.notifications}
              colors={colors}
              styles={styles}
            />
            <View style={styles.rowDivider} />
            <Pressable style={styles.settingRow} onPress={handleLanguageChange}>
              <View style={styles.rowLeading}>
                <View style={styles.smallIcon}>
                  <MaterialCommunityIcons
                    name="translate"
                    size={18}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.settingLabel}>{copy.language}</Text>
              </View>
              <Text style={styles.settingValue}>
                {language === "en" ? copy.english : copy.nepali}
              </Text>
              <MaterialCommunityIcons
                name="chevron-right"
                size={22}
                color={colors.textMuted}
              />
            </Pressable>
            <View style={styles.rowDivider} />
            <SettingsLink
              icon="file-document-outline"
              label={copy.terms}
              colors={colors}
              styles={styles}
            />
            <View style={styles.rowDivider} />
            <SettingsLink
              icon="lock-outline"
              label={copy.privacy}
              colors={colors}
              styles={styles}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{copy.pages}</Text>
          <View style={styles.card}>
            <SettingsLink
              icon={NAV_TABS.sales.icon.material}
              label={copy.sales}
              colors={colors}
              styles={styles}
              accent={NAV_TABS.sales.accent}
              onPress={() => router.push("/settings/pages/sales")}
            />
            <View style={styles.rowDivider} />

            <SettingsLink
              icon={NAV_TABS.buy.icon.material}
              label={copy.buy}
              colors={colors}
              styles={styles}
              accent={NAV_TABS.buy.accent}
              onPress={() => router.push("/settings/pages/buy")}
            />
            <View style={styles.rowDivider} />

            <SettingsLink
              icon={NAV_TABS.udharo.icon.material}
              label={copy.udharo}
              colors={colors}
              styles={styles}
              accent={NAV_TABS.udharo.accent}
              onPress={() => router.push("/settings/pages/udharo")}
            />
            <View style={styles.rowDivider} />

            <SettingsLink
              icon={NAV_TABS.dashBoard.icon.material}
              label={copy.dashboard}
              colors={colors}
              styles={styles}
              accent={NAV_TABS.dashBoard.accent}
              onPress={() => router.push("/settings/pages/dashboard")}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{copy.about}</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>{copy.appName}</Text>
              <Text style={styles.settingValue}>{APP.name}</Text>
            </View>
            <View style={styles.rowDivider} />
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>{copy.version}</Text>
              <Text style={styles.settingValue}>{APP.version}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {guestImportVisible && accountProfile && (
        <GuestImportModal
          visible={guestImportVisible}
          accountId={accountProfile.accountId}
          onClose={() => setGuestImportVisible(false)}
        />
      )}
    </SafeAreaView>
  );
}

function createStyles(colors: typeof Colors_SettingsPage, tier: DeviceTier) {
  return StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    paddingBottom: Spacing["4xl"],
  },
  headerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    pointerEvents: "box-none",
  },
  section: {
    marginTop: Spacing.xl,
    marginHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: Radius.lg,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
    boxShadow: tierBoxShadow(tier, {
      y: 6,
      blur: 16,
      color: "#0F172A",
      opacity: 0.05,
    }),
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: FontSize["2xl"],
    fontWeight: FontWeight.bold,
  },
  profileText: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    color: colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  profileMeta: {
    color: colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.regular,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  detailValue: {
    color: colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  rowLeading: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  smallIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  linkIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rowDivider: {
    height: BorderWidth.thin,
    backgroundColor: colors.border,
  },
  linkTextWrap: {
    flex: 1,
    gap: 2,
  },
  settingTextWrap: {
    flex: 1,
    gap: 2,
  },
  settingLabel: {
    color: colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  settingHint: {
    color: colors.textMuted,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.regular,
  },
  themeOptions: {
    flexDirection: "row",
    gap: Spacing.xs,
    padding: Spacing.xs,
    borderRadius: Radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  themeOption: {
    flex: 1,
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radius.sm,
  },
  themeOptionActive: {
    backgroundColor: colors.primary,
  },
  themeOptionLabel: {
    color: colors.textMuted,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  themeOptionLabelActive: {
    color: colors.onPrimary,
    fontWeight: FontWeight.bold,
  },
  settingValue: {
    color: colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  tierBadge: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  tierBadgeText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  });
}
