import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useTheme } from "@/providers/ThemeProvider";
import {
  Colors_SettingsPage,
  getThemedColors,
} from "@/shared/constants/colors";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import {
  hapticError,
  hapticSelection,
  hapticSuccess,
} from "@/shared/utils/haptics";
import { logger } from "@/shared/utils/logger";
import { useSettingsStore } from "@/store/settings.store";

import { markGuestImportPrompted } from "../data/guestImport.repository";
import { useGuestDataCounts } from "../hooks/useGuestDataCounts";
import { useImportGuestData } from "../hooks/useImportGuestData";
import { hasGuestData } from "../utils";

const COPY = {
  en: {
    title: "Import guest data?",
    subtitle: "Guest data is saved on this device. Move it into this account?",
    sales: "Sales entries",
    purchases: "Purchase entries",
    products: "Products",
    udharoCustomers: "Udharo customers",
    udharoEntries: "Udharo entries",
    explanation:
      'Guest data moves to this account. If a product or customer name matches one already in this account, both stay and the imported copy is renamed with a " (guest)" suffix (then numbered if needed). Guest mode will be empty afterward and this cannot be undone.',
    importButton: "Import",
    notNow: "Not now",
    importing: "Importing…",
    countsError: "Could not load guest data.",
    importError:
      "Could not import guest data. Nothing was changed. Please try again.",
    dismissError: "Could not save your choice. Please try again.",
  },
  np: {
    title: "अतिथि डेटा आयात गर्ने?",
    subtitle: "अतिथि डेटा यसै उपकरणमा सुरक्षित छ। यसलाई यो खातामा सार्ने?",
    sales: "बिक्री प्रविष्टिहरू",
    purchases: "खरिद प्रविष्टिहरू",
    products: "उत्पादनहरू",
    udharoCustomers: "उधारो ग्राहकहरू",
    udharoEntries: "उधारो प्रविष्टिहरू",
    explanation:
      'अतिथि डेटा यो खातामा सर्छ। यदि कुनै उत्पादन वा ग्राहकको नाम यो खातामा पहिले नै छ भने दुवै रहन्छन् र आयात गरिएको प्रतिलाई " (guest)" प्रत्ययसहित (आवश्यक परे नम्बर सहित) नयाँ नाम दिइन्छ। पछि अतिथि मोड खाली हुनेछ र यसलाई पूर्ववत् गर्न सकिँदैन।',
    importButton: "आयात गर्नुहोस्",
    notNow: "अहिले होइन",
    importing: "आयात हुँदै…",
    countsError: "अतिथि डेटा लोड गर्न सकिएन।",
    importError:
      "अतिथि डेटा आयात गर्न सकिएन। केही पनि परिवर्तन भएको छैन। कृपया फेरि प्रयास गर्नुहोस्।",
    dismissError: "तपाईंको छनोट सुरक्षित गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।",
  },
} as const;

type GuestImportModalProps = {
  visible: boolean;
  accountId: string;
  onClose: () => void;
};

export function GuestImportModal({
  visible,
  accountId,
  onClose,
}: GuestImportModalProps) {
  const { isDark } = useTheme();
  const colors = useMemo(
    () => getThemedColors(Colors_SettingsPage, isDark),
    [isDark],
  );
  const styles = useMemo(() => createStyles(colors), [colors]);
  const language = useSettingsStore((state) => state.language);
  const copy = COPY[language];

  const countsQuery = useGuestDataCounts(visible);
  const importGuestData = useImportGuestData(accountId);
  const [dismissing, setDismissing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const counts = countsQuery.data;
  const hasData = hasGuestData(counts);
  const isPending = importGuestData.isPending || dismissing;

  const handleImport = async () => {
    if (isPending || !counts || !hasData) return;

    hapticSelection();
    setError(null);
    try {
      await importGuestData.mutateAsync();
    } catch (cause) {
      logger.error("Failed to import guest data", cause);
      hapticError();
      setError(copy.importError);
      return;
    }

    hapticSuccess();
    onClose();
  };

  const handleNotNow = async () => {
    if (isPending) return;

    hapticSelection();
    setError(null);
    setDismissing(true);
    try {
      await markGuestImportPrompted(accountId);
    } catch (cause) {
      logger.error("Failed to mark the guest import prompt", cause);
      hapticError();
      setError(copy.dismissError);
      setDismissing(false);
      return;
    }

    setDismissing(false);
    onClose();
  };

  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={() => {
        if (!isPending) void handleNotNow();
      }}>
      <View style={styles.modalOverlay}>
        <ScrollView
          contentContainerStyle={styles.modalScroll}
          showsVerticalScrollIndicator={false}>
          <View accessibilityViewIsModal style={styles.card}>
            <View style={styles.iconBadge}>
              <MaterialCommunityIcons
                name="database-import-outline"
                size={26}
                color={colors.primary}
              />
            </View>
            <Text style={styles.title}>{copy.title}</Text>
            <Text style={styles.subtitle}>{copy.subtitle}</Text>

            {countsQuery.isPending ?
              <ActivityIndicator
                color={colors.primary}
                style={styles.loader}
              />
            : countsQuery.isError ?
              <Text accessibilityRole="alert" selectable style={styles.errorText}>
                {copy.countsError}
              </Text>
            : counts ?
              <View style={styles.countsCard}>
                <CountRow
                  label={copy.sales}
                  value={counts.sales}
                  styles={styles}
                />
                <CountRow
                  label={copy.purchases}
                  value={counts.purchases}
                  styles={styles}
                />
                <CountRow
                  label={copy.products}
                  value={counts.products}
                  styles={styles}
                />
                <CountRow
                  label={copy.udharoCustomers}
                  value={counts.udharoCustomers}
                  styles={styles}
                />
                <CountRow
                  label={copy.udharoEntries}
                  value={counts.udharoEntries}
                  styles={styles}
                />
              </View>
            : null}

            <Text style={styles.explanation}>{copy.explanation}</Text>

            {!!error && (
              <Text accessibilityRole="alert" selectable style={styles.errorText}>
                {error}
              </Text>
            )}

            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isPending, busy: dismissing }}
                disabled={isPending}
                onPress={() => void handleNotNow()}
                style={[
                  styles.notNowButton,
                  isPending && styles.disabledButton,
                ]}>
                {dismissing ?
                  <ActivityIndicator color={colors.textSecondary} />
                : <Text style={styles.notNowText}>{copy.notNow}</Text>}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{
                  disabled: isPending || !counts || !hasData,
                  busy: importGuestData.isPending,
                }}
                disabled={isPending || !counts || !hasData}
                onPress={() => void handleImport()}
                style={[
                  styles.importButton,
                  ((isPending || !counts || !hasData) &&
                    styles.disabledButton),
                ]}>
                {importGuestData.isPending ?
                  <ActivityIndicator color={colors.onPrimary} />
                : <Text style={styles.importText}>{copy.importButton}</Text>}
              </Pressable>
            </View>
            {importGuestData.isPending && (
              <Text style={styles.pendingText}>{copy.importing}</Text>
            )}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

type CountRowProps = {
  label: string;
  value: number;
  styles: ReturnType<typeof createStyles>;
};

function CountRow({ label, value, styles }: CountRowProps) {
  return (
    <View style={styles.countRow}>
      <Text style={styles.countLabel}>{label}</Text>
      <Text selectable style={styles.countValue}>{value}</Text>
    </View>
  );
}

function createStyles(
  colors: ReturnType<typeof getThemedColors<typeof Colors_SettingsPage>>,
) {
  return StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(15, 23, 42, 0.6)",
    },
    modalScroll: {
      flexGrow: 1,
      justifyContent: "center",
      padding: Spacing.lg,
    },
    card: {
      width: "100%",
      maxWidth: 480,
      alignSelf: "center",
      backgroundColor: colors.surface,
      borderRadius: Radius.xl,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      padding: Spacing.xl,
      gap: Spacing.md,
    },
    iconBadge: {
      width: 52,
      height: 52,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: Radius.pill,
      backgroundColor: colors.primarySoft,
    },
    title: {
      color: colors.textPrimary,
      fontSize: FontSize.xl,
      fontWeight: FontWeight.bold,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: FontSize.md,
      lineHeight: 21,
    },
    loader: {
      paddingVertical: Spacing.lg,
    },
    countsCard: {
      borderRadius: Radius.md,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      backgroundColor: colors.surfaceAlt,
      paddingHorizontal: Spacing.md,
    },
    countRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: Spacing.md,
      paddingVertical: Spacing.sm,
    },
    countLabel: {
      color: colors.textSecondary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.medium,
    },
    countValue: {
      color: colors.textPrimary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
    },
    explanation: {
      color: colors.textMuted,
      fontSize: FontSize.sm,
      lineHeight: 19,
    },
    errorText: {
      color: colors.danger,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.medium,
    },
    actions: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: Spacing.sm,
      marginTop: Spacing.xs,
    },
    notNowButton: {
      minHeight: 44,
      minWidth: 96,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: Spacing.md,
      borderRadius: Radius.md,
    },
    notNowText: {
      color: colors.textSecondary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
    },
    importButton: {
      minHeight: 44,
      minWidth: 112,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: Radius.md,
      backgroundColor: colors.primary,
      paddingHorizontal: Spacing.lg,
    },
    importText: {
      color: colors.onPrimary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
    },
    disabledButton: {
      opacity: 0.45,
    },
    pendingText: {
      color: colors.textMuted,
      fontSize: FontSize.sm,
      textAlign: "right",
    },
  });
}

export default GuestImportModal;
