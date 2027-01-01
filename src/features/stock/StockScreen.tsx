import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { AIAssistant } from "@/features/ai/components/AIAssistant";
import { useTheme } from "@/providers/ThemeProvider";
import {
  AppHeader,
  getAppHeaderHeight,
} from "@/shared/components/Header/AppHeader";
import {
  Colors_PurchasesPage,
  getThemedColors,
  type PageColors,
} from "@/shared/constants/colors";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import { useCopy } from "@/shared/i18n";
import { useDeviceTier } from "@/shared/utils/deviceTier";
import { hapticSelection } from "@/shared/utils/haptics";

import { StockHistoryTab } from "./components/StockHistoryTab";
import { StockInTab } from "./components/StockInTab";
import { StockProductsTab } from "./components/StockProductsTab";

type StockSection = "products" | "stockIn" | "history";

const SECTIONS: {
  key: StockSection;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[] = [
  { key: "products", label: "Products", icon: "package-variant-closed" },
  { key: "stockIn", label: "Stock In", icon: "tray-arrow-down" },
  { key: "history", label: "History", icon: "history" },
];

export default function StockScreen() {
  const { t } = useCopy();
  const { isDark } = useTheme();
  const tier = useDeviceTier();
  const insets = useSafeAreaInsets();
  const colors = useMemo(
    () => getThemedColors(Colors_PurchasesPage, isDark),
    [isDark],
  );
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [active, setActive] = useState<StockSection>("products");
  const [headerHeight, setHeaderHeight] = useState(() =>
    getAppHeaderHeight(insets.top),
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["bottom", "left", "right"]}>
      <View
        style={styles.headerOverlay}
        onLayout={(event) =>
          setHeaderHeight(event.nativeEvent.layout.height)
        }>
        <AppHeader title={t("Stock")} colors={colors} edgeToEdge />
      </View>

      <View style={[styles.body, { paddingTop: headerHeight }]}>
        <View style={styles.segmentBar}>
          {SECTIONS.map((section) => {
            const isActive = active === section.key;
            return (
              <TouchableOpacity
                key={section.key}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                activeOpacity={0.85}
                onPress={() => {
                  if (isActive) return;
                  hapticSelection();
                  setActive(section.key);
                }}
                style={[
                  styles.segment,
                  isActive && { backgroundColor: colors.primary },
                ]}>
                <MaterialCommunityIcons
                  name={section.icon}
                  size={16}
                  color={isActive ? colors.onPrimary : colors.textSecondary}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.segmentLabel,
                    {
                      color:
                        isActive ? colors.onPrimary : colors.textSecondary,
                    },
                  ]}>
                  {t(section.label)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.panes}>
          <View
            style={[
              styles.pane,
              active !== "products" && styles.paneHidden,
            ]}>
            <StockProductsTab
              colors={colors}
              tier={tier}
              isDark={isDark}
            />
          </View>
          <View
            style={[
              styles.pane,
              active !== "stockIn" && styles.paneHidden,
            ]}>
            <StockInTab colors={colors} tier={tier} />
          </View>
          <View
            style={[
              styles.pane,
              active !== "history" && styles.paneHidden,
            ]}>
            <StockHistoryTab colors={colors} tier={tier} />
          </View>
        </View>
      </View>

      <AIAssistant page="buy" />
    </SafeAreaView>
  );
}

function createStyles(colors: PageColors) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    headerOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      zIndex: 20,
      pointerEvents: "box-none",
    },
    body: {
      flex: 1,
    },
    segmentBar: {
      marginTop: Spacing.sm,
      marginHorizontal: Spacing.lg,
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      padding: 4,
      backgroundColor: colors.surface,
      borderRadius: Radius.pill,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
    },
    segment: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.xs,
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.xs,
      borderRadius: Radius.pill,
    },
    segmentLabel: {
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
    panes: {
      flex: 1,
      marginTop: Spacing.xs,
    },
    pane: {
      flex: 1,
    },
    paneHidden: {
      display: "none",
    },
  });
}
