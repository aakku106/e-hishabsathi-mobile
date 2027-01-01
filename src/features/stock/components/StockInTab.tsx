import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { PrimaryButton } from "@/shared/components/Button/PrimaryButton";
import { LabeledInput } from "@/shared/components/Input/LabledInput";
import type { PageColors } from "@/shared/constants/colors";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { tierBoxShadow } from "@/shared/constants/shadows";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import { useCopy } from "@/shared/i18n";
import { useSettingsStore } from "@/store/settings.store";
import { notify } from "@/shared/utils/dialogs";
import type { DeviceTier } from "@/shared/utils/deviceTier";
import { formatCurrency } from "@/shared/utils/formatter";
import {
  hapticError,
  hapticSelection,
  hapticSuccess,
} from "@/shared/utils/haptics";
import {
  buildDuplicateNameSet,
  categoryDisplayLabel,
  normalizeProductName,
} from "@/shared/utils/productNames";

import {
  useDuplicateProductNames,
  useProducts,
} from "@/features/inventory/hooks/useInventory";
import type { Product } from "@/features/inventory/types";

import { usePreviewStockIn, useSubmitStockIn } from "../hooks/useStock";
import type { StockInInput, StockInPreviewRow } from "../types";
import {
  buildStockInInput,
  findStockInPriceConflictIndexes,
  STOCK_IN_PRICE_CONFLICT_MESSAGE,
  StockInRowFormSchema,
  type StockInRowFormValues,
} from "../validation";

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
  start: () => void;
  stop: () => void;
};

type StockInRowDraft = {
  id: string;
  name: string;
  category: string;
  quantity: string;
  costPrice: string;
  sellingPrice: string;
};

type PriceMismatchPromptState = {
  baseInput: StockInInput;
  preview: StockInPreviewRow[];
  mismatches: StockInPreviewRow[];
};

function withoutConflictErrors(
  errors: Record<string, string>,
): Record<string, string> {
  let changed = false;
  const next = { ...errors };
  for (const [key, value] of Object.entries(next)) {
    if (value === STOCK_IN_PRICE_CONFLICT_MESSAGE) {
      delete next[key];
      changed = true;
    }
  }
  return changed ? next : errors;
}

let rowCounter = 0;

function createRowDraft(): StockInRowDraft {
  rowCounter += 1;
  return {
    id: `stock-in-row-${Date.now()}-${rowCounter}`,
    name: "",
    category: "",
    quantity: "",
    costPrice: "",
    sellingPrice: "",
  };
}

type StockInTabProps = {
  colors: PageColors;
  tier: DeviceTier;
};

export function StockInTab({ colors, tier }: StockInTabProps) {
  const { t, language } = useCopy();
  const styles = useMemo(() => createStyles(colors, tier), [colors, tier]);
  const [supplier, setSupplier] = useState("");
  const [rows, setRows] = useState<StockInRowDraft[]>(() => [createRowDraft()]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [priceMismatch, setPriceMismatch] =
    useState<PriceMismatchPromptState | null>(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const { data: inventory = [] } = useProducts();
  const { data: duplicateNames = [] } = useDuplicateProductNames();
  const duplicateNameKeys = useMemo(
    () => buildDuplicateNameSet(duplicateNames),
    [duplicateNames],
  );
  const aiVoiceEntry = useSettingsStore((state) => state.aiVoiceEntry.buy);
  const previewStockIn = usePreviewStockIn();
  const submitStockIn = useSubmitStockIn();

  const total = useMemo(
    () =>
      rows.reduce(
        (acc, row) => {
          const quantity = Number(row.quantity);
          const validQuantity = Number.isFinite(quantity) && quantity > 0;
          const cost =
            row.costPrice.trim() !== "" ? Number(row.costPrice) : NaN;
          return {
            units: acc.units + (validQuantity ? quantity : 0),
            cost:
              acc.cost +
              (validQuantity && Number.isFinite(cost) && cost >= 0 ?
                quantity * cost
              : 0),
          };
        },
        { units: 0, cost: 0 },
      ),
    [rows],
  );

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
    };
  }, []);

  const clearFieldError = (rowId: string, field: string) => {
    const key = `${rowId}.${field}`;
    setErrors((previous) => {
      const next = withoutConflictErrors(previous);
      if (!next[key]) return next;
      const copy = { ...next };
      delete copy[key];
      return copy;
    });
  };

  const updateRow = (
    rowId: string,
    field: keyof Omit<StockInRowDraft, "id">,
    value: string,
  ) => {
    setSubmitError(null);
    setRows((previous) =>
      previous.map((row) =>
        row.id === rowId ? { ...row, [field]: value } : row,
      ),
    );
    clearFieldError(rowId, field);
  };

  const handleSelectProduct = (rowId: string, product: Product) => {
    setSubmitError(null);
    setRows((previous) =>
      previous.map((row) =>
        row.id === rowId ?
          {
            ...row,
            name: product.name,
            category: product.category ?? "",
            sellingPrice:
              row.sellingPrice.trim() ? row.sellingPrice : String(product.price),
          }
        : row,
      ),
    );
    setErrors((previous) => {
      const next = { ...withoutConflictErrors(previous) };
      delete next[`${rowId}.name`];
      delete next[`${rowId}.category`];
      return next;
    });
  };

  const handleAddRow = () => {
    hapticSelection();
    setSubmitError(null);
    setRows((previous) => [...previous, createRowDraft()]);
  };

  const handleRemoveRow = (rowId: string) => {
    hapticSelection();
    setSubmitError(null);
    setRows((previous) =>
      previous.length <= 1 ? previous : previous.filter((row) => row.id !== rowId),
    );
    setErrors((previous) => {
      const next: Record<string, string> = {};
      for (const [key, value] of Object.entries(previous)) {
        if (
          !key.startsWith(`${rowId}.`) &&
          value !== STOCK_IN_PRICE_CONFLICT_MESSAGE
        ) {
          next[key] = value;
        }
      }
      return next;
    });
  };

  const resetForm = () => {
    setSupplier("");
    setRows([createRowDraft()]);
    setErrors({});
    setSubmitError(null);
  };

  const fillRowFromTranscript = (transcript: string) => {
    const quantityMatch = transcript.match(/(?:quantity|qty)\s*([\d.]+)/i);
    const sellingMatch = transcript.match(
      /selling\s*price\s*(?:is|of)?\s*([\d.]+)/i,
    );
    const withoutSelling = transcript.replace(/selling\s*price[^,;]*/i, " ");
    const costMatch = withoutSelling.match(
      /(?:cost(?:\s*price)?|price)\s*(?:is|of)?\s*([\d.]+)/i,
    );
    const productMatch = withoutSelling.match(
      /product\s*(?:is|called)?\s*([\w -]+?)(?=\s+(?:quantity|qty|cost|price|selling)|$)/i,
    );
    const parsedProduct =
      productMatch?.[1]?.trim() ??
      (!quantityMatch && !sellingMatch && !costMatch ?
        transcript.trim()
      : null);

    setSubmitError(null);
    setRows((previous) => {
      const emptyIndex = previous.findIndex((row) => !row.name.trim());
      const targetIndex = emptyIndex === -1 ? 0 : emptyIndex;
      return previous.map((row, index) => {
        if (index !== targetIndex) return row;
        const matched =
          parsedProduct ?
            inventory.find(
              (product) =>
                product.name.trim().toLowerCase() ===
                parsedProduct.toLowerCase(),
            )
          : undefined;
        return {
          ...row,
          ...(parsedProduct ?
            {
              name: parsedProduct,
              ...(matched?.category ? { category: matched.category } : {}),
            }
          : {}),
          ...(quantityMatch ? { quantity: quantityMatch[1] } : {}),
          ...(costMatch ? { costPrice: costMatch[1] } : {}),
          ...(sellingMatch ?
            { sellingPrice: sellingMatch[1] }
          : matched && !row.sellingPrice.trim() ?
            { sellingPrice: String(matched.price) }
          : {}),
        };
      });
    });
    setErrors({});
  };

  const handleVoiceInput = () => {
    if (Platform.OS !== "web") {
      hapticError();
      notify(
        "Voice input unavailable",
        "Voice input is currently enabled in the web version. Native microphone support can be added with a speech recognition module.",
      );
      return;
    }

    const browserWindow = globalThis as typeof globalThis & {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Recognition =
      browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;

    if (!Recognition) {
      hapticError();
      notify(
        "Voice input unavailable",
        "Your browser does not support speech recognition. Try Chrome or Edge.",
      );
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = new Recognition();
    recognition.lang = language === "np" ? "ne-NP" : "en-IN";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };
    recognition.onerror = () => {
      setIsListening(false);
      recognitionRef.current = null;
      hapticError();
      notify(
        "Voice input failed",
        "Please allow microphone access and try again.",
      );
    };
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      fillRowFromTranscript(transcript);
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  const persistInput = async (input: StockInInput) => {
    try {
      await submitStockIn.mutateAsync(input);
      hapticSuccess();
      resetForm();
    } catch (error) {
      hapticError();
      setSubmitError(
        error instanceof Error ?
          error.message
        : "Could not save the delivery. Please try again.",
      );
    }
  };

  const handleSave = async () => {
    if (isSaving || priceMismatch !== null) return;
    setSubmitError(null);

    const fieldErrors: Record<string, string> = {};
    const validatedEntries: {
      row: StockInRowDraft;
      values: StockInRowFormValues;
    }[] = [];
    for (const row of rows) {
      const parsed = StockInRowFormSchema.safeParse({
        name: row.name,
        category: row.category || null,
        quantity: row.quantity,
        costPrice: row.costPrice,
        sellingPrice: row.sellingPrice,
      });
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const field = String(issue.path[0] ?? "form");
          const key = `${row.id}.${field}`;
          if (!fieldErrors[key]) fieldErrors[key] = issue.message;
        }
      } else {
        validatedEntries.push({ row, values: parsed.data });
      }
    }

    const validatedRows = validatedEntries.map((entry) => entry.values);
    if (Object.keys(fieldErrors).length > 0 || validatedRows.length === 0) {
      setErrors(fieldErrors);
      hapticError();
      return;
    }

    const baseInput = buildStockInInput(supplier, validatedRows);
    const conflictIndexes = findStockInPriceConflictIndexes(
      baseInput.rows,
      baseInput.supplier,
    );
    if (conflictIndexes.length > 0) {
      for (const index of conflictIndexes) {
        const rowId = validatedEntries[index]?.row.id;
        if (rowId) {
          fieldErrors[`${rowId}.sellingPrice`] =
            STOCK_IN_PRICE_CONFLICT_MESSAGE;
        }
      }
      setErrors(fieldErrors);
      hapticError();
      return;
    }

    setErrors({});
    setIsSaving(true);
    let preview: StockInPreviewRow[];
    try {
      preview = await previewStockIn.mutateAsync(baseInput);
    } catch (error) {
      hapticError();
      setSubmitError(
        error instanceof Error ?
          error.message
        : "Could not check the delivery. Please try again.",
      );
      setIsSaving(false);
      return;
    }

    const mismatches = preview.filter((row) => row.sellingPriceMismatch);
    if (mismatches.length === 0) {
      await persistInput(baseInput);
      setIsSaving(false);
      return;
    }

    setIsSaving(false);
    setPriceMismatch({ baseInput, preview, mismatches });
  };

  const handlePriceMismatchChoice = (updatePrice: boolean) => {
    const prompt = priceMismatch;
    if (!prompt) return;
    setPriceMismatch(null);
    const input: StockInInput =
      updatePrice ?
        {
          ...prompt.baseInput,
          rows: prompt.baseInput.rows.map((row, index) =>
            prompt.preview[index]?.sellingPriceMismatch ?
              { ...row, updateExistingSellingPrice: true }
            : row,
          ),
        }
      : prompt.baseInput;
    setIsSaving(true);
    void persistInput(input).finally(() => setIsSaving(false));
  };

  const dismissPriceMismatch = () => {
    if (priceMismatch === null) return;
    setPriceMismatch(null);
  };

  return (
    <>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
        <View style={styles.formCard}>
          <Text style={styles.intro}>
            Record all products received in one delivery. Matching an existing
            batch adds stock and records a purchase without overwriting its
            cost.
          </Text>

          <LabeledInput
            label={t("Supplier (optional)")}
            placeholder={t("Enter Supplier name")}
            value={supplier}
            onChangeText={(value) => {
              setSubmitError(null);
              setSupplier(value);
              setErrors(withoutConflictErrors);
            }}
            labelColor={colors.textPrimary}
            inputBgColor={colors.inputBG}
            borderColor={colors.border}
            placeholderColor={colors.textMuted}
            labelStyle={styles.inputLabel}
            inputStyle={styles.inputText}
            inputContainerStyle={styles.inputContainer}
          />

          {aiVoiceEntry && (
            <Pressable
              style={[
                styles.voiceButton,
                isListening && styles.voiceButtonActive,
              ]}
              onPress={handleVoiceInput}>
              <MaterialCommunityIcons
                name={
                  isListening ? "stop-circle-outline" : "microphone-outline"
                }
                size={20}
                color={colors.primary}
              />
              <View>
                <Text style={styles.voiceTitle}>
                  {isListening ? t("Listening") : t("AI Voice")}
                </Text>
                <Text style={styles.voiceSubtitle}>
                  {isListening ? t("Speak now") : t("Fill with voice")}
                </Text>
              </View>
            </Pressable>
          )}

          {rows.map((row, index) => (
            <View key={row.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>
                  {t("Item")} {index + 1}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove item ${index + 1}`}
                  hitSlop={8}
                  disabled={rows.length <= 1}
                  onPress={() => handleRemoveRow(row.id)}
                  style={[
                    styles.removeButton,
                    rows.length <= 1 && styles.removeButtonDisabled,
                  ]}>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={
                      rows.length <= 1 ? colors.textMuted : colors.danger
                    }
                  />
                </Pressable>
              </View>

              <ProductNameField
                value={row.name}
                onChangeText={(value) => updateRow(row.id, "name", value)}
                onSelectProduct={(product) =>
                  handleSelectProduct(row.id, product)
                }
                products={inventory}
                duplicateNameKeys={duplicateNameKeys}
                colors={colors}
                styles={styles}
                error={errors[`${row.id}.name`]}
              />

              <View style={styles.field}>
                <LabeledInput
                  label={t("Category")}
                  placeholder="e.g. Grocery"
                  value={row.category}
                  onChangeText={(value) =>
                    updateRow(row.id, "category", value)
                  }
                  labelColor={colors.textPrimary}
                  inputBgColor={colors.inputBG}
                  borderColor={colors.border}
                  placeholderColor={colors.textMuted}
                  labelStyle={styles.inputLabel}
                  inputStyle={styles.inputText}
                  inputContainerStyle={styles.inputContainer}
                />
                {!!errors[`${row.id}.category`] && (
                  <Text style={styles.errorText}>
                    {errors[`${row.id}.category`]}
                  </Text>
                )}
              </View>

              <View style={styles.fieldRow}>
                <View style={styles.halfField}>
                  <LabeledInput
                    label={t("Quantity")}
                    placeholder="0"
                    keyboardType="decimal-pad"
                    value={row.quantity}
                    onChangeText={(value) =>
                      updateRow(row.id, "quantity", value)
                    }
                    labelColor={colors.textPrimary}
                    inputBgColor={colors.inputBG}
                    borderColor={colors.border}
                    placeholderColor={colors.textMuted}
                    labelStyle={styles.inputLabel}
                    inputStyle={styles.inputText}
                    inputContainerStyle={styles.inputContainer}
                  />
                  {!!errors[`${row.id}.quantity`] && (
                    <Text style={styles.errorText}>
                      {errors[`${row.id}.quantity`]}
                    </Text>
                  )}
                </View>
                <View style={styles.halfField}>
                  <LabeledInput
                    label={t("Cost Price")}
                    placeholder="Rs."
                    keyboardType="decimal-pad"
                    value={row.costPrice}
                    onChangeText={(value) =>
                      updateRow(row.id, "costPrice", value)
                    }
                    labelColor={colors.textPrimary}
                    inputBgColor={colors.inputBG}
                    borderColor={colors.border}
                    placeholderColor={colors.textMuted}
                    labelStyle={styles.inputLabel}
                    inputStyle={styles.inputText}
                    inputContainerStyle={styles.inputContainer}
                  />
                  {!!errors[`${row.id}.costPrice`] && (
                    <Text style={styles.errorText}>
                      {errors[`${row.id}.costPrice`]}
                    </Text>
                  )}
                </View>
              </View>

              <View style={styles.field}>
                <LabeledInput
                  label={t("Selling Price")}
                  placeholder="Rs."
                  keyboardType="decimal-pad"
                  value={row.sellingPrice}
                  onChangeText={(value) =>
                    updateRow(row.id, "sellingPrice", value)
                  }
                  labelColor={colors.textPrimary}
                  inputBgColor={colors.inputBG}
                  borderColor={colors.border}
                  placeholderColor={colors.textMuted}
                  labelStyle={styles.inputLabel}
                  inputStyle={styles.inputText}
                  inputContainerStyle={styles.inputContainer}
                />
                {!!errors[`${row.id}.sellingPrice`] && (
                  <Text style={styles.errorText}>
                    {errors[`${row.id}.sellingPrice`]}
                  </Text>
                )}
              </View>
            </View>
          ))}

          <Pressable
            accessibilityRole="button"
            onPress={handleAddRow}
            style={({ pressed }) => [
              styles.addRowButton,
              pressed && styles.addRowButtonPressed,
            ]}>
            <MaterialCommunityIcons
              name="plus"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.addRowText}>{t("Add row")}</Text>
          </Pressable>

          <View style={styles.totalCard}>
            <View style={styles.totalItem}>
              <Text style={styles.totalLabel}>Items</Text>
              <Text style={styles.totalValue}>{rows.length}</Text>
            </View>
            <View style={styles.totalDivider} />
            <View style={styles.totalItem}>
              <Text style={styles.totalLabel}>{t("Quantity")}</Text>
              <Text style={styles.totalValue}>{total.units}</Text>
            </View>
            <View style={styles.totalDivider} />
            <View style={styles.totalItem}>
              <Text style={styles.totalLabel}>Cost</Text>
              <Text style={[styles.totalValue, { color: colors.primary }]}>
                {formatCurrency(total.cost)}
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              style={styles.resetButton}
              onPress={() => {
                hapticSelection();
                resetForm();
              }}>
              <MaterialCommunityIcons
                name="refresh"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.resetText}>{t("Reset")}</Text>
            </Pressable>
            <PrimaryButton
              style={[
                styles.saveButton,
                priceMismatch !== null && styles.disabledButton,
              ]}
              title={t("Save stock in")}
              loading={isSaving}
              disabled={priceMismatch !== null}
              onPress={() => {
                void handleSave();
              }}
              gradient={[colors.primary, colors.primaryDeep]}
            />
          </View>

          {!!submitError && (
            <Text style={styles.errorText}>{submitError}</Text>
          )}
        </View>
      </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        animationType="fade"
        transparent
        visible={priceMismatch !== null}
        onRequestClose={dismissPriceMismatch}>
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss selling price prompt"
            onPress={dismissPriceMismatch}
            style={StyleSheet.absoluteFill}
          />
          {priceMismatch && (
            <View accessibilityViewIsModal style={styles.modalCard}>
              <View style={styles.modalIconBadge}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={24}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.modalTitle}>Update selling price?</Text>
              <Text style={styles.modalBody}>
                The selling price differs from the existing batch for:
              </Text>
              <View style={styles.modalLines}>
                {priceMismatch.mismatches.map((row) => {
                  const categoryLabel =
                    row.category ? ` (${row.category})` : "";
                  const existing =
                    row.existingSellingPrice !== null ?
                      formatCurrency(row.existingSellingPrice)
                    : "—";
                  return (
                    <Text key={row.index} style={styles.modalLineText}>
                      • {row.name}
                      {categoryLabel}: existing {existing}, entered{" "}
                      {formatCurrency(row.incomingSellingPrice)}
                    </Text>
                  );
                })}
              </View>
              <Text style={styles.modalHint}>
                Updating changes future sales only. Keeping the existing price
                saves this delivery without changing the batch price.
              </Text>
              <View style={styles.modalButtons}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => handlePriceMismatchChoice(true)}
                  style={({ pressed }) => [
                    styles.modalPrimaryButton,
                    pressed && styles.modalButtonPressed,
                  ]}>
                  <Text style={styles.modalPrimaryText}>
                    {t("Update price")}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => handlePriceMismatchChoice(false)}
                  style={({ pressed }) => [
                    styles.modalSecondaryButton,
                    pressed && styles.modalButtonPressed,
                  ]}>
                  <Text style={styles.modalSecondaryText}>
                    {t("Keep existing price")}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={dismissPriceMismatch}
                  style={({ pressed }) => [
                    styles.modalBackButton,
                    pressed && styles.modalButtonPressed,
                  ]}>
                  <Text style={styles.modalBackText}>{t("Go back")}</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </Modal>
    </>
  );
}

type ProductNameFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  onSelectProduct: (product: Product) => void;
  products: Product[];
  duplicateNameKeys: ReadonlySet<string>;
  colors: PageColors;
  styles: ReturnType<typeof createStyles>;
  error?: string;
};

function ProductNameField({
  value,
  onChangeText,
  onSelectProduct,
  products,
  duplicateNameKeys,
  colors,
  styles,
  error,
}: ProductNameFieldProps) {
  const { t } = useCopy();
  const [focused, setFocused] = useState(false);
  const query = value.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!query) return products.slice(0, 5);
    return products
      .filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          (product.category ?? "").toLowerCase().includes(query),
      )
      .slice(0, 5);
  }, [products, query]);

  return (
    <View style={styles.field}>
      <LabeledInput
        label={t("Product")}
        placeholder={t("Enter Product name")}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        labelColor={colors.textPrimary}
        inputBgColor={colors.inputBG}
        borderColor={colors.border}
        placeholderColor={colors.textMuted}
        labelStyle={styles.inputLabel}
        inputStyle={styles.inputText}
        inputContainerStyle={styles.inputContainer}
      />
      {!!error && <Text style={styles.errorText}>{error}</Text>}
      {focused && matches.length > 0 && (
        <View
          style={[
            styles.suggestions,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          {matches.map((product) => {
            const showCategory = duplicateNameKeys.has(
              normalizeProductName(product.name),
            );
            return (
              <Pressable
                key={product.id}
                onPressIn={() => {
                  onSelectProduct(product);
                  setFocused(false);
                }}
                style={({ pressed }) => [
                  styles.suggestion,
                  pressed && { backgroundColor: colors.surfaceAlt },
                ]}>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.suggestionName,
                    { color: colors.textPrimary },
                  ]}>
                  {product.name}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.suggestionMeta, { color: colors.textMuted }]}>
                  {showCategory ?
                    `${categoryDisplayLabel(product.category)} · `
                  : ""}
                  {product.stockQuantity} in stock
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

function createStyles(colors: PageColors, tier: DeviceTier) {
  return StyleSheet.create({
    flex: {
      flex: 1,
    },
    content: {
      flexGrow: 1,
      paddingTop: Spacing.lg,
      paddingBottom: 170,
      paddingHorizontal: Spacing.lg,
    },
    formCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: Spacing.lg,
      boxShadow: tierBoxShadow(tier, {
        y: 6,
        blur: 16,
        color: "#0F172A",
        opacity: 0.05,
      }),
    },
    intro: {
      color: colors.textSecondary,
      fontSize: FontSize.sm,
      lineHeight: 20,
    },
    field: {
      gap: Spacing.xs,
    },
    fieldRow: {
      flexDirection: "row",
      gap: Spacing.md,
      alignItems: "flex-start",
    },
    halfField: {
      flex: 1,
      gap: Spacing.xs,
    },
    inputLabel: {
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
      lineHeight: 20,
    },
    inputContainer: {
      borderRadius: Radius.md,
      borderWidth: BorderWidth.thin,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.lg,
      minHeight: 52,
    },
    inputText: {
      color: colors.textPrimary,
      fontSize: FontSize.lg,
      fontWeight: FontWeight.regular,
    },
    errorText: {
      color: colors.danger,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.medium,
    },
    voiceButton: {
      minHeight: 54,
      borderWidth: BorderWidth.base,
      borderColor: colors.primary,
      borderRadius: Radius.md,
      paddingHorizontal: Spacing.md,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.sm,
    },
    voiceButtonActive: {
      backgroundColor: colors.surfaceAlt,
    },
    voiceTitle: {
      color: colors.primary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.bold,
    },
    voiceSubtitle: {
      color: colors.textMuted,
      fontSize: 10,
    },
    itemCard: {
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      borderRadius: Radius.lg,
      padding: Spacing.md,
      gap: Spacing.md,
      backgroundColor: colors.surfaceAlt,
    },
    itemHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    itemTitle: {
      color: colors.textPrimary,
      fontSize: FontSize.lg,
      fontWeight: FontWeight.bold,
    },
    removeButton: {
      padding: Spacing.xs,
      borderRadius: Radius.pill,
    },
    removeButtonDisabled: {
      opacity: 0.4,
    },
    suggestions: {
      borderWidth: BorderWidth.thin,
      borderRadius: Radius.md,
      overflow: "hidden",
    },
    suggestion: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
      gap: 2,
    },
    suggestionName: {
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
    },
    suggestionMeta: {
      fontSize: FontSize.sm,
    },
    addRowButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.sm,
      borderWidth: BorderWidth.thin,
      borderStyle: "dashed",
      borderColor: colors.primary,
      borderRadius: Radius.md,
      paddingVertical: Spacing.md,
    },
    addRowButtonPressed: {
      backgroundColor: colors.surfaceAlt,
    },
    addRowText: {
      color: colors.primary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
    },
    totalCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surfaceAlt,
      borderRadius: Radius.md,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.sm,
    },
    totalItem: {
      flex: 1,
      alignItems: "center",
      gap: Spacing.xxs,
    },
    totalLabel: {
      color: colors.textMuted,
      fontSize: FontSize.xs,
      fontWeight: FontWeight.semibold,
      textTransform: "uppercase",
      letterSpacing: 0.8,
    },
    totalValue: {
      color: colors.textPrimary,
      fontSize: FontSize.lg,
      fontWeight: FontWeight.bold,
      textAlign: "center",
    },
    totalDivider: {
      width: BorderWidth.thin,
      alignSelf: "stretch",
      backgroundColor: colors.border,
    },
    actions: {
      flexDirection: "row",
      gap: Spacing.md,
      alignItems: "center",
    },
    resetButton: {
      flex: 1,
      minHeight: 52,
      borderWidth: BorderWidth.base,
      borderColor: colors.primary,
      borderRadius: Radius.md,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.sm,
    },
    resetText: {
      color: colors.primary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
    },
    saveButton: {
      flex: 1.4,
    },
    disabledButton: {
      opacity: 0.5,
    },
    modalOverlay: {
      flex: 1,
      justifyContent: "center",
      backgroundColor: "rgba(15, 23, 42, 0.6)",
      padding: Spacing.lg,
    },
    modalCard: {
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
    modalIconBadge: {
      width: 44,
      height: 44,
      borderRadius: Radius.pill,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primarySoft,
    },
    modalTitle: {
      color: colors.textPrimary,
      fontSize: FontSize.xl,
      fontWeight: FontWeight.bold,
    },
    modalBody: {
      color: colors.textSecondary,
      fontSize: FontSize.md,
      lineHeight: 21,
    },
    modalLines: {
      backgroundColor: colors.surfaceAlt,
      borderRadius: Radius.md,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      padding: Spacing.md,
      gap: Spacing.xs,
    },
    modalLineText: {
      color: colors.textPrimary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
      lineHeight: 19,
    },
    modalHint: {
      color: colors.textMuted,
      fontSize: FontSize.sm,
      lineHeight: 18,
    },
    modalButtons: {
      gap: Spacing.sm,
      marginTop: Spacing.xs,
    },
    modalPrimaryButton: {
      minHeight: 50,
      borderRadius: Radius.md,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
      paddingHorizontal: Spacing.md,
    },
    modalPrimaryText: {
      color: colors.onPrimary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
    },
    modalSecondaryButton: {
      minHeight: 50,
      borderRadius: Radius.md,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: BorderWidth.base,
      borderColor: colors.primary,
      backgroundColor: colors.surface,
      paddingHorizontal: Spacing.md,
    },
    modalSecondaryText: {
      color: colors.primary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
    },
    modalBackButton: {
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: Spacing.md,
    },
    modalBackText: {
      color: colors.textSecondary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
    },
    modalButtonPressed: {
      opacity: 0.75,
    },
  });
}
