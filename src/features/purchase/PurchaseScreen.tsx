import { MaterialCommunityIcons } from "@expo/vector-icons";
import dayjs from "dayjs";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AIAssistant } from "@/features/ai/components/AIAssistant";
import { AppHeader } from "@/shared/components/Header/AppHeader";
import { PrimaryButton } from "@/shared/components/Button/PrimaryButton";
import { LabeledInput } from "@/shared/components/Input/LabledInput";
import {
  ProductPicker,
  type PickerProduct,
} from "@/shared/components/ProductPicker/ProductPicker";
import { Colors_PurchasesPage, getThemedColors } from "@/shared/constants/colors";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { tierBoxShadow } from "@/shared/constants/shadows";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import { nepalMonthForDate } from "@/shared/utils/date";
import { useDeviceTier, type DeviceTier } from "@/shared/utils/deviceTier";
import { formatCurrency } from "@/shared/utils/formatter";
import { hapticError, hapticSuccess } from "@/shared/utils/haptics";
import { useCopy } from "@/shared/i18n";
import { useTheme } from "@/providers/ThemeProvider";
import { useProducts } from "@/features/inventory/hooks/useInventory";
import { useSettingsStore } from "@/store/settings.store";

import {
  useCreatePurchaseEntry,
  usePurchaseEntries,
  usePurchaseSummary,
} from "./hooks/usePurchaseEntries";
import type { PurchaseEntry } from "./types";
import { CreatePurchaseEntrySchema } from "./validation";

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

export default function PurchaseScreen() {
  const { t, language } = useCopy();
  const { isDark } = useTheme();
  const tier = useDeviceTier();
  const colors = useMemo(
    () => getThemedColors(Colors_PurchasesPage, isDark),
    [isDark],
  );
  const styles = useMemo(() => createStyles(colors, tier), [colors, tier]);
  const [quantity, setQuantity] = useState("");
  const [product, setProduct] = useState("");
  const [productId, setProductId] = useState<number | null>(null);
  const [stock, setStock] = useState<number | null>(null);
  const [price, setPrice] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isListening, setIsListening] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [monthLabel, setMonthLabel] = useState(() => nepalMonthForDate());
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const scheduleRefresh = () => {
      if (timer) clearTimeout(timer);
      const now = dayjs();
      const delay = Math.max(
        1000,
        now.add(1, "day").startOf("day").diff(now),
      );
      timer = setTimeout(() => {
        setMonthLabel(nepalMonthForDate());
        scheduleRefresh();
      }, delay);
    };

    scheduleRefresh();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setMonthLabel(nepalMonthForDate());
        scheduleRefresh();
      }
    });

    return () => {
      if (timer) clearTimeout(timer);
      subscription.remove();
    };
  }, []);

  const { data: entries = [], isLoading } = usePurchaseEntries();
  const { data: summary } = usePurchaseSummary();
  const { data: inventory = [] } = useProducts();
  const createEntry = useCreatePurchaseEntry();
  const recentBuys = useSettingsStore((state) => state.recent.buy);
  const aiVoiceEntry = useSettingsStore((state) => state.aiVoiceEntry.buy);
  const currentAmount =
    Number.parseFloat(quantity || "0") * Number.parseFloat(price || "0");

  const handleProductChange = (value: string) => {
    setProduct(value);
    // Link automatically when the typed name matches inventory exactly;
    // otherwise the repository resolves (or creates) it by name on save.
    const match = inventory.find(
      (item) => item.name.toLowerCase() === value.trim().toLowerCase(),
    );
    setProductId(match?.id ?? null);
    setStock(match?.stockQuantity ?? null);
  };

  const handleSelectProduct = (selected: PickerProduct) => {
    setProduct(selected.name);
    setProductId(selected.id);
    setStock(selected.stockQuantity);
    if (!price.trim()) {
      setPrice(String(selected.costPrice ?? selected.price));
    }
  };

  const handleVoiceInput = () => {
    if (Platform.OS !== "web") {
      hapticError();
      Alert.alert(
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
      Alert.alert(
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
      Alert.alert(
        "Voice input failed",
        "Please allow microphone access and try again.",
      );
    };
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      const quantityMatch = transcript.match(/(?:quantity|qty)\s*([\d.]+)/i);
      const priceMatch = transcript.match(/price\s*(?:is|of)?\s*([\d.]+)/i);
      const productMatch = transcript.match(
        /product\s*(?:is|called)?\s*([\w -]+?)(?=\s+price|\s+quantity|$)/i,
      );

      if (quantityMatch) setQuantity(quantityMatch[1]);
      if (priceMatch) setPrice(priceMatch[1]);
      if (productMatch) setProduct(productMatch[1].trim());
      if (!quantityMatch && !priceMatch && !productMatch)
        setProduct(transcript);
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleSubmit = () => {
    const parsed = CreatePurchaseEntrySchema.safeParse({
      product,
      quantity: quantity || "0",
      price: price || "0",
      amount:
        Number.parseFloat(quantity || "0") * Number.parseFloat(price || "0"),
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      hapticError();
      return;
    }

    setErrors({});
    createEntry.mutate(
      { ...parsed.data, productId },
      {
        onSuccess: () => {
          hapticSuccess();
          setQuantity("");
          setProduct("");
          setProductId(null);
          setStock(null);
          setPrice("");
        },
        onError: hapticError,
      },
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["bottom", "left", "right"]}>
      <View style={styles.headerOverlay} onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}>
        <AppHeader title={t("Buy")} colors={colors} edgeToEdge />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={[styles.content, { paddingTop: headerHeight + Spacing.lg }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.formCard}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>{t("Products")}</Text>
              <Pressable style={styles.addProductButton}>
                <MaterialCommunityIcons
                  name="plus"
                  size={24}
                  color={colors.primary}
                />
                <Text style={styles.addProductText}>{t("Add Product")}</Text>
              </Pressable>
            </View>
            {aiVoiceEntry && (
              <Pressable
                style={[
                  styles.voiceButton,
                  styles.voiceButtonFull,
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
            <View style={styles.form}>
              <View style={styles.itemCard}>
                <Text style={styles.itemTitle}>{t("Item 1")}</Text>
                <PurchaseField
                  label={t("Quantity")}
                  placeholder={t("Enter Quantity")}
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="number-pad"
                  error={errors.quantity}
                />
                <View style={styles.fieldInput}>
                  <ProductPicker
                    label={t("Product")}
                    placeholder={t("Enter Product name")}
                    value={product}
                    onChangeText={handleProductChange}
                    products={inventory}
                    onSelectProduct={handleSelectProduct}
                    stockQuantity={stock}
                    requestedQuantity={Number(quantity) || 0}
                    mutedColor={colors.textMuted}
                    dangerColor={colors.danger}
                    labelColor={colors.textPrimary}
                    inputBgColor={colors.inputBG}
                    borderColor={colors.border}
                    placeholderColor={colors.textMuted}
                    labelStyle={styles.inputLabel}
                    inputStyle={styles.inputText}
                    inputContainerStyle={styles.inputContainer}
                    returnKeyType="next"
                  />
                  {!!errors.product && (
                    <Text style={styles.errorText}>{errors.product}</Text>
                  )}
                </View>
                <PurchaseField
                  label={t("Price")}
                  placeholder={t("Enter Price")}
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="decimal-pad"
                  returnKeyType="done"
                  error={errors.price}
                />
                <PurchaseField
                  label={t("Supplier")}
                  placeholder={t("Enter Supplier name")}
                  value=""
                  onChangeText={() => undefined}
                />
                <Text style={styles.moreLabel}>{t("More")}</Text>
                <View style={styles.moreRow}>
                  <View style={styles.selectField}>
                    <Text style={styles.selectText}>
                      {t("Select extra detail")}
                    </Text>
                    <MaterialCommunityIcons
                      name="menu-down"
                      size={27}
                      color={colors.textPrimary}
                    />
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.totalCard}>
              <View style={styles.totalIcon}>
                <MaterialCommunityIcons
                  name="receipt-text-outline"
                  size={26}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.totalLabel}>{t("Total Amount")}</Text>
              <Text style={styles.totalValue}>
                {formatCurrency(currentAmount)}
              </Text>
            </View>
            <View style={styles.actions}>
              <Pressable
                style={styles.resetButton}
                onPress={() => {
                  setQuantity("");
                  setProduct("");
                  setPrice("");
                  setErrors({});
                }}>
                <MaterialCommunityIcons
                  name="refresh"
                  size={26}
                  color={colors.primary}
                />
                <Text style={styles.resetText}>{t("Reset")}</Text>
              </Pressable>
              <PrimaryButton
                style={styles.saveButton}
                title={t("Save Buy")}
                loading={createEntry.isPending}
                onPress={handleSubmit}
                gradient={[colors.primary, colors.primaryDeep]}
              />
            </View>
            {createEntry.isError && (
              <Text style={styles.errorText}>
                Could not save the entry. Please try again.
              </Text>
            )}
          </View>

          <View style={styles.summaryCard}>
            <SummaryMetric
              label="TOTAL BUYS"
              value={String(summary?.entryCount ?? 0)}
              icon="cart-outline"
            />
            <SummaryMetric
              label="QUANTITY"
              value={String(summary?.totalQuantity ?? 0)}
              icon="briefcase-outline"
            />
            <SummaryMetric
              label="TOTAL AMOUNT"
              value={formatCurrency(summary?.totalAmount ?? 0)}
              icon="currency-inr"
              accent
            />
            <Text style={styles.monthText}>
              This Month ({monthLabel}){" "}
              <MaterialCommunityIcons
                name="calendar-month-outline"
                size={18}
                color={colors.primary}
              />
            </Text>
          </View>

          {recentBuys && (
          <View style={styles.listSection}>
            <View style={styles.listHeading}>
              <Text style={styles.listTitle}>{t("Recent Buys")}</Text>
              <MaterialCommunityIcons
                name="chevron-right"
                size={28}
                color={colors.textPrimary}
              />
            </View>
            {isLoading ?
              <ActivityIndicator color={colors.primary} />
            : entries.length === 0 ?
              <View style={styles.emptyCard}>
                <MaterialCommunityIcons
                  name="cart-outline"
                  size={28}
                  color={colors.textMuted}
                />
                <Text style={styles.emptyText}>
                  No purchases yet. Add your first entry above.
                </Text>
              </View>
            : <View style={styles.listCard}>
                {entries.map((entry, index) => (
                  <PurchaseEntryRow
                    key={entry.id}
                    entry={entry}
                    isLast={index === entries.length - 1}
                    colors={colors}
                    styles={styles}
                  />
                ))}
              </View>
            }
          </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <AIAssistant page="buy" />
    </SafeAreaView>
  );
}

type PurchaseFieldProps = React.ComponentProps<typeof LabeledInput> & {
  error?: string;
};

function PurchaseField({ error, ...props }: PurchaseFieldProps) {
  const { isDark } = useTheme();
  const tier = useDeviceTier();
  const colors = useMemo(
    () => getThemedColors(Colors_PurchasesPage, isDark),
    [isDark],
  );
  const styles = useMemo(() => createStyles(colors, tier), [colors, tier]);

  return (
    <View style={styles.fieldInput}>
      <LabeledInput
        {...props}
        labelColor={colors.textPrimary}
        inputBgColor={colors.inputBG}
        borderColor={colors.border}
        placeholderColor={colors.textMuted}
        labelStyle={styles.inputLabel}
        inputStyle={styles.inputText}
        inputContainerStyle={styles.inputContainer}
      />
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

function SummaryMetric({
  label,
  value,
  icon,
  accent = false,
}: {
  label: string;
  value: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  accent?: boolean;
}) {
  const { isDark } = useTheme();
  const tier = useDeviceTier();
  const colors = useMemo(
    () => getThemedColors(Colors_PurchasesPage, isDark),
    [isDark],
  );
  const styles = useMemo(() => createStyles(colors, tier), [colors, tier]);

  return (
    <View style={styles.metric}>
      <Text style={[styles.metricLabel, accent && styles.accentText]}>
        {label}
      </Text>
      <Text style={[styles.metricValue, accent && styles.accentText]}>
        {value}
      </Text>
      <View style={styles.metricIcon}>
        <MaterialCommunityIcons name={icon} size={22} color={colors.primary} />
      </View>
    </View>
  );
}

type PurchaseEntryRowProps = {
  entry: PurchaseEntry;
  isLast: boolean;
  colors: typeof Colors_PurchasesPage;
  styles: ReturnType<typeof createStyles>;
};

/**
 * Memoized so typing in the form — which re-renders the whole screen — does
 * not re-render every recent-purchase row.
 */
const PurchaseEntryRow = memo(function PurchaseEntryRow({
  entry,
  isLast,
  colors,
  styles,
}: PurchaseEntryRowProps) {
  return (
    <View style={[styles.entryRow, !isLast && styles.entryDivider]}>
      <View style={styles.entryIcon}>
        <MaterialCommunityIcons
          name="package-variant-closed"
          size={18}
          color={colors.primary}
        />
      </View>
      <View style={styles.entryContent}>
        <Text style={styles.entryName}>{entry.product}</Text>
        <Text style={styles.entryMeta}>
          Qty {entry.quantity} × {formatCurrency(entry.price)}
        </Text>
      </View>
      <Text style={styles.entryAmount}>{formatCurrency(entry.amount)}</Text>
    </View>
  );
});

function createStyles(colors: typeof Colors_PurchasesPage, tier: DeviceTier) {
  return StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    paddingBottom: 160,
  },
  headerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    pointerEvents: "box-none",
  },
  formCard: {
    marginTop: Spacing.lg,
    marginHorizontal: Spacing.md,
    backgroundColor: colors.surface,
    borderRadius: Radius.lg,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
    padding: Spacing.md,
    gap: Spacing.lg,
    boxShadow: tierBoxShadow(tier, {
      y: 6,
      blur: 16,
      color: "#0F172A",
      opacity: 0.05,
    }),
  },
  form: {
    gap: Spacing.md,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.xs,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  addProductButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  addProductText: {
    color: colors.primary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  itemCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  itemTitle: {
    color: colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.xs,
  },
  fieldInput: { flex: 1, gap: Spacing.xs },
  field: {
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
    minHeight: 68,
  },
  inputText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.regular,
    color: colors.textPrimary,
  },
  errorText: {
    color: colors.danger,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  moreLabel: {
    color: colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginTop: Spacing.xs,
  },
  moreRow: { flexDirection: "row", gap: Spacing.md, alignItems: "stretch" },
  selectField: {
    flex: 1,
    minHeight: 58,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectText: { color: colors.textPrimary, fontSize: FontSize.md },
  voiceButton: {
    flex: 0.72,
    minHeight: 58,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
  },
  voiceButtonFull: { flex: 0, width: "100%", marginBottom: Spacing.md },
  voiceButtonActive: { backgroundColor: colors.surfaceAlt },
  voiceTitle: {
    color: colors.primary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  voiceSubtitle: { color: colors.textMuted, fontSize: 10 },
  totalCard: {
    minHeight: 86,
    borderRadius: Radius.md,
    backgroundColor: colors.surfaceAlt,
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    gap: Spacing.md,
  },
  totalIcon: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  totalLabel: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  totalValue: {
    color: colors.primaryDeep,
    fontSize: FontSize["2xl"],
    fontWeight: FontWeight.bold,
  },
  actions: { flexDirection: "row", gap: Spacing.md, alignItems: "center" },
  resetButton: {
    flex: 1,
    minHeight: 58,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: Radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  saveButton: { flex: 1 },
  resetText: {
    color: colors.primary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  summaryCard: {
    marginTop: Spacing.lg,
    marginHorizontal: Spacing.md,
    padding: Spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: Radius.lg,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    boxShadow: tierBoxShadow(tier, {
      y: 5,
      blur: 14,
      color: "#0F172A",
      opacity: 0.04,
    }),
  },
  metric: {
    width: "31%",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  metricLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: FontWeight.bold,
    textAlign: "center",
  },
  metricValue: {
    color: colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginVertical: Spacing.sm,
    textAlign: "center",
  },
  metricIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  accentText: { color: colors.primary },
  monthText: {
    width: "100%",
    textAlign: "center",
    color: colors.primaryDeep,
    fontSize: FontSize.md,
    marginTop: Spacing.lg,
  },
  listSection: {
    marginTop: Spacing["2xl"],
    marginHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  listTitle: {
    color: colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  listHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: Radius.lg,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
    overflow: "hidden",
  },
  entryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  entryDivider: {
    borderBottomWidth: BorderWidth.thin,
    borderBottomColor: colors.border,
  },
  entryIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  entryContent: {
    flex: 1,
    gap: 2,
  },
  entryName: {
    color: colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  entryMeta: {
    color: colors.textMuted,
    fontSize: FontSize.sm,
  },
  entryAmount: {
    color: colors.textPrimary,
    fontSize: FontSize.md,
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
  emptyText: {
    color: colors.textMuted,
    fontSize: FontSize.md,
    textAlign: "center",
  },
  });
}
