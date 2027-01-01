import { useMemo, useState, type ComponentProps } from "react";
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { LabeledInput } from "@/shared/components/Input/LabledInput";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { boxShadow, withAlpha } from "@/shared/constants/shadows";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import { useCopy } from "@/shared/i18n";
import { formatCurrency } from "@/shared/utils/formatter";
import {
  categoryDisplayLabel,
  normalizeProductName,
} from "@/shared/utils/productNames";

import {
  countInStockBatchesByName,
  formatBatchReceivedDate,
  type SalesBatchOption,
} from "../utils/batches";

type SalesBatchPickerProps = ComponentProps<typeof LabeledInput> & {
  batches: readonly SalesBatchOption[];
  selectedBatch: SalesBatchOption | null;
  duplicateNameKeys: ReadonlySet<string>;
  /** Quantity being sold, used to offer an explicit split when over stock. */
  requestedQuantity?: number;
  onSelectBatch: (batch: SalesBatchOption) => void;
  onAddRemainingFromAnotherBatch?: () => void;
  canAddRemainingFromAnotherBatch?: boolean;
  remainingQuantity?: number;
  mutedColor?: string;
  dangerColor?: string;
  primaryColor?: string;
};

/**
 * Batch selector for the Sales form. Options are in-stock batches identified by
 * batch ID; cost is not part of `SalesBatchOption`, so it can never be shown
 * here. Names with multiple batches show a secondary line with supplier,
 * received date, and selling price; the first (oldest) batch is preselected by
 * the form's name resolution.
 */
export function SalesBatchPicker({
  batches,
  selectedBatch,
  duplicateNameKeys,
  requestedQuantity = 0,
  onSelectBatch,
  onAddRemainingFromAnotherBatch,
  canAddRemainingFromAnotherBatch = false,
  remainingQuantity = 0,
  mutedColor,
  dangerColor = "#DC2626",
  primaryColor,
  value,
  onChangeText,
  onFocus,
  onBlur,
  labelColor = "#0F172A",
  inputBgColor = "#FFFFFF",
  borderColor = "#E2E8F0",
  ...inputProps
}: SalesBatchPickerProps) {
  const { t } = useCopy();
  const [focused, setFocused] = useState(false);
  const query = normalizeProductName(value ?? "");
  const nameCounts = useMemo(() => countInStockBatchesByName(batches), [batches]);

  const matches = useMemo(() => {
    const pool =
      query ?
        batches.filter((batch) => {
          const name = normalizeProductName(batch.name);
          const category = normalizeProductName(batch.category ?? "");
          return name.includes(query) || category.includes(query);
        })
      : batches;
    const sorted =
      query ?
        [...pool].sort((a, b) => {
          const aExact = normalizeProductName(a.name) === query ? 0 : 1;
          const bExact = normalizeProductName(b.name) === query ? 0 : 1;
          return aExact - bExact;
        })
      : pool;
    return sorted.slice(0, 8);
  }, [batches, query]);

  const helperColor = mutedColor ?? withAlpha(labelColor, 0.65);
  const selectedKey =
    selectedBatch ? normalizeProductName(selectedBatch.name) : "";
  const selectedMultiple =
    selectedKey !== "" && (nameCounts.get(selectedKey) ?? 0) > 1;
  const selectedDuplicate =
    selectedKey !== "" && duplicateNameKeys.has(selectedKey);
  const overStock =
    selectedBatch != null && requestedQuantity > selectedBatch.currentQuantity;

  const selectedMetaParts: string[] = [];
  if (selectedBatch) {
    if (selectedDuplicate) {
      selectedMetaParts.push(categoryDisplayLabel(selectedBatch.category));
    }
    selectedMetaParts.push(`${selectedBatch.currentQuantity} in stock`);
    if (selectedMultiple) {
      selectedMetaParts.push(selectedBatch.supplier ?? t("No supplier"));
      selectedMetaParts.push(
        `${t("Received")} ${formatBatchReceivedDate(selectedBatch.createdAt)}`,
      );
    }
    selectedMetaParts.push(formatCurrency(selectedBatch.sellingPrice));
  }

  return (
    <View>
      <LabeledInput
        {...inputProps}
        value={value}
        onChangeText={onChangeText}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        labelColor={labelColor}
        inputBgColor={inputBgColor}
        borderColor={borderColor}
      />

      {selectedBatch && (
        <Text
          style={[
            styles.hint,
            { color: overStock ? dangerColor : helperColor },
          ]}>
          {overStock ?
            `Only ${selectedBatch.currentQuantity} in stock for "${selectedBatch.name}"`
          : selectedMetaParts.join(" · ")}
        </Text>
      )}

      {overStock &&
        canAddRemainingFromAnotherBatch &&
        onAddRemainingFromAnotherBatch && (
          <Pressable
            accessibilityRole="button"
            onPress={onAddRemainingFromAnotherBatch}
            style={({ pressed }) => [
              styles.splitAction,
              pressed && styles.suggestionPressed,
            ]}>
            <Text
              style={[
                styles.splitActionText,
                { color: primaryColor ?? labelColor },
              ]}>
              {t("Add remaining from another batch")} ({remainingQuantity})
            </Text>
          </Pressable>
        )}

      {focused && matches.length > 0 && (
        <View
          style={[
            styles.suggestions,
            { backgroundColor: inputBgColor, borderColor },
          ]}>
          {matches.map((batch) => {
            const key = normalizeProductName(batch.name);
            const multiple = (nameCounts.get(key) ?? 0) > 1;
            const showCategory = duplicateNameKeys.has(key);
            const metaParts: string[] = [];
            if (showCategory) {
              metaParts.push(categoryDisplayLabel(batch.category));
            }
            if (multiple) {
              metaParts.push(batch.supplier ?? t("No supplier"));
              metaParts.push(
                `${t("Received")} ${formatBatchReceivedDate(batch.createdAt)}`,
              );
              metaParts.push(formatCurrency(batch.sellingPrice));
            } else {
              metaParts.push(`${batch.currentQuantity} in stock`);
              metaParts.push(formatCurrency(batch.sellingPrice));
            }
            const selected = selectedBatch?.id === batch.id;

            return (
              <Pressable
                key={batch.id}
                accessibilityRole="button"
                accessibilityLabel={`${batch.name}${showCategory ? `, ${categoryDisplayLabel(batch.category)}` : ""}`}
                onPressIn={() => {
                  onSelectBatch(batch);
                  setFocused(false);
                  Keyboard.dismiss();
                }}
                style={({ pressed }) => [
                  styles.suggestion,
                  selected && styles.suggestionSelected,
                  pressed && styles.suggestionPressed,
                ]}>
                <Text
                  numberOfLines={1}
                  style={[styles.suggestionName, { color: labelColor }]}>
                  {batch.name}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.suggestionMeta, { color: helperColor }]}>
                  {metaParts.join(" · ")}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hint: {
    marginTop: Spacing.xs,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  splitAction: {
    alignSelf: "flex-start",
    marginTop: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  splitActionText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    textDecorationLine: "underline",
  },
  suggestions: {
    marginTop: Spacing.xs,
    borderRadius: Radius.md,
    borderWidth: BorderWidth.thin,
    overflow: "hidden",
    boxShadow: boxShadow({ y: 4, blur: 10, color: "#0F172A", opacity: 0.1 }),
  },
  suggestion: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    gap: 2,
  },
  suggestionSelected: {
    backgroundColor: "rgba(148, 163, 184, 0.14)",
  },
  suggestionPressed: {
    opacity: 0.6,
  },
  suggestionName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  suggestionMeta: {
    fontSize: FontSize.sm,
  },
});

export default SalesBatchPicker;
