import { MaterialCommunityIcons } from "@expo/vector-icons";
import { memo, useMemo } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import type { PageColors } from "@/shared/constants/colors";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { tierBoxShadow } from "@/shared/constants/shadows";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import { useCopy } from "@/shared/i18n";
import { useSettingsStore } from "@/store/settings.store";
import type { DeviceTier } from "@/shared/utils/deviceTier";
import { formatBsDate, formatDate } from "@/shared/utils/date";
import { formatCurrency } from "@/shared/utils/formatter";
import {
  buildDuplicateNameSet,
  categoryDisplayLabel,
  normalizeProductName,
} from "@/shared/utils/productNames";

import { useDuplicateProductNames } from "@/features/inventory/hooks/useInventory";

import { useStockDeliveries } from "../hooks/useStock";
import type { StockDelivery } from "../types";

type DeliveryGroup = {
  key: string;
  label: string;
  deliveries: StockDelivery[];
};

type StockHistoryTabProps = {
  colors: PageColors;
  tier: DeviceTier;
};

export function StockHistoryTab({ colors, tier }: StockHistoryTabProps) {
  const { t } = useCopy();
  const styles = useMemo(() => createStyles(colors, tier), [colors, tier]);
  const recentEnabled = useSettingsStore((state) => state.recent.buy);
  const {
    data: deliveries = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useStockDeliveries(10);
  const { data: duplicateNames = [] } = useDuplicateProductNames();
  const duplicateNameKeys = useMemo(
    () => buildDuplicateNameSet(duplicateNames),
    [duplicateNames],
  );

  const groups = useMemo(() => {
    const result: DeliveryGroup[] = [];
    const byKey = new Map<string, DeliveryGroup>();
    for (const delivery of deliveries) {
      const key = delivery.bsDate ?? delivery.purchasedAt.slice(0, 10);
      const label =
        delivery.bsDate ?
          formatBsDate(delivery.bsDate)
        : formatDate(delivery.purchasedAt);
      let group = byKey.get(key);
      if (!group) {
        group = { key, label, deliveries: [] };
        byKey.set(key, group);
        result.push(group);
      }
      group.deliveries.push(delivery);
    }
    return result;
  }, [deliveries]);

  if (!recentEnabled) {
    return (
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.emptyCard}>
          <MaterialCommunityIcons
            name="truck-outline"
            size={28}
            color={colors.textMuted}
          />
          <Text style={styles.emptyTitle}>
            {t("Recent deliveries are hidden in Settings")}
          </Text>
          <Text style={styles.emptyText}>
            Turn on “Show recent deliveries” in Settings → Stock to see delivery
            history.
          </Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t("Recent deliveries")}</Text>
        <Text style={styles.sectionHint}>Last 10 deliveries</Text>
      </View>

      {isLoading ?
        <ActivityIndicator color={colors.primary} style={styles.loading} />
      : isError ?
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>
            Could not load deliveries:{" "}
            {error instanceof Error ? error.message : "Unknown error"}
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => {
              void refetch();
            }}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      : groups.length === 0 ?
        <View style={styles.emptyCard}>
          <MaterialCommunityIcons
            name="truck-outline"
            size={28}
            color={colors.textMuted}
          />
          <Text style={styles.emptyText}>
            {t(
              "No deliveries yet. Use Stock In to record a delivery.",
            )}
          </Text>
        </View>
      : groups.map((group) => (
          <View key={group.key} style={styles.dateGroup}>
            <Text style={styles.dateLabel}>{group.label}</Text>
            {group.deliveries.map((delivery) => (
              <DeliveryCard
                key={delivery.id}
                delivery={delivery}
                duplicateNameKeys={duplicateNameKeys}
                colors={colors}
                styles={styles}
              />
            ))}
          </View>
        ))}
    </ScrollView>
  );
}

type DeliveryCardProps = {
  delivery: StockDelivery;
  duplicateNameKeys: ReadonlySet<string>;
  colors: PageColors;
  styles: ReturnType<typeof createStyles>;
};

const DeliveryCard = memo(function DeliveryCard({
  delivery,
  duplicateNameKeys,
  colors,
  styles,
}: DeliveryCardProps) {
  return (
    <View style={styles.deliveryCard}>
      <View style={styles.deliveryHeader}>
        <View style={styles.deliveryHeaderLeft}>
          <MaterialCommunityIcons
            name="truck-outline"
            size={18}
            color={colors.primary}
          />
          <Text style={styles.supplierName} numberOfLines={1}>
            {delivery.supplier ?? "No supplier"}
          </Text>
        </View>
        <Text style={styles.deliveryQuantity}>
          {delivery.totalQuantity}{" "}
          {delivery.totalQuantity === 1 ? "unit" : "units"}
        </Text>
      </View>

      <View style={styles.itemsWrap}>
        {delivery.items.map((item, index) => {
          const showCategory = duplicateNameKeys.has(
            normalizeProductName(item.product),
          );
          return (
            <View
              key={item.id}
              style={[
                styles.itemRow,
                index > 0 && styles.itemRowDivider,
              ]}>
              <View style={styles.itemLeft}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.product}
                </Text>
                <Text style={styles.itemMeta} numberOfLines={1}>
                  {showCategory ?
                    `${categoryDisplayLabel(item.category)} · `
                  : ""}
                  {item.quantity} × {formatCurrency(item.price)}
                </Text>
              </View>
              <Text style={styles.itemAmount}>
                {formatCurrency(item.amount)}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.deliveryFooter}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>
          {formatCurrency(delivery.totalAmount)}
        </Text>
      </View>
    </View>
  );
});

function createStyles(colors: PageColors, tier: DeviceTier) {
  return StyleSheet.create({
    content: {
      flexGrow: 1,
      paddingTop: Spacing.lg,
      paddingBottom: 160,
      paddingHorizontal: Spacing.lg,
      gap: Spacing.lg,
    },
    sectionHeader: {
      gap: 2,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: FontSize.lg,
      fontWeight: FontWeight.bold,
    },
    sectionHint: {
      color: colors.textMuted,
      fontSize: FontSize.sm,
    },
    loading: {
      marginVertical: Spacing.xl,
    },
    dateGroup: {
      gap: Spacing.sm,
    },
    dateLabel: {
      color: colors.textSecondary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.bold,
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    deliveryCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      padding: Spacing.md,
      gap: Spacing.sm,
      boxShadow: tierBoxShadow(tier, {
        y: 6,
        blur: 16,
        color: "#0F172A",
        opacity: 0.05,
      }),
    },
    deliveryHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: Spacing.sm,
    },
    deliveryHeaderLeft: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
    },
    supplierName: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
    },
    deliveryQuantity: {
      color: colors.textMuted,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
    itemsWrap: {
      borderRadius: Radius.md,
      backgroundColor: colors.surfaceAlt,
      paddingHorizontal: Spacing.md,
    },
    itemRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
      paddingVertical: Spacing.sm,
    },
    itemRowDivider: {
      borderTopWidth: BorderWidth.thin,
      borderTopColor: colors.border,
    },
    itemLeft: {
      flex: 1,
      gap: 2,
    },
    itemName: {
      color: colors.textPrimary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
    },
    itemMeta: {
      color: colors.textMuted,
      fontSize: FontSize.sm,
    },
    itemAmount: {
      color: colors.textPrimary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
    },
    deliveryFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingTop: Spacing.xs,
    },
    totalLabel: {
      color: colors.textSecondary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
    },
    totalValue: {
      color: colors.primary,
      fontSize: FontSize.lg,
      fontWeight: FontWeight.bold,
    },
    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      alignItems: "center",
      gap: Spacing.sm,
      paddingVertical: Spacing["2xl"],
      paddingHorizontal: Spacing.lg,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
      textAlign: "center",
    },
    emptyText: {
      color: colors.textMuted,
      fontSize: FontSize.md,
      textAlign: "center",
    },
    errorCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.md,
      borderWidth: BorderWidth.thin,
      borderColor: colors.danger,
      padding: Spacing.md,
      gap: Spacing.sm,
    },
    errorText: {
      color: colors.danger,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.medium,
    },
    retryText: {
      color: colors.primary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
  });
}
