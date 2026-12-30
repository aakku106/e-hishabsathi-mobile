import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAudioPlayer, type AudioPlayer } from "expo-audio";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import {
  AppHeader,
  getAppHeaderHeight,
} from "@/shared/components/Header/AppHeader";
import {
  Dropdown,
  DropdownOption,
} from "@/shared/components/DatePicker/DropDown";
import { LabeledInput } from "@/shared/components/Input/LabledInput";
import {
  ProductPicker,
  type PickerProduct,
} from "@/shared/components/ProductPicker/ProductPicker";
import { Colors_SalesPage, getThemedColors } from "@/shared/constants/colors";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { boxShadow, tierBoxShadow } from "@/shared/constants/shadows";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import { useTheme } from "@/providers/ThemeProvider";
import { useCopy } from "@/shared/i18n";
import { useDeviceTier, type DeviceTier } from "@/shared/utils/deviceTier";
import { formatCurrency } from "@/shared/utils/formatter";
import { hapticError, hapticSuccess } from "@/shared/utils/haptics";
import { useSettingsStore } from "@/store/settings.store";

import { AIAssistant } from "@/features/ai/components/AIAssistant";
import { useProducts } from "@/features/inventory/hooks/useInventory";

import {
  useCreateSalesBatch,
  useSalesEntries,
  useSalesSummary,
} from "../hooks/useSalesEntries";
import {
  CreateSalesEntryFormValues,
  CreateSalesEntrySchema,
} from "../validation";
import type { SalesEntry } from "../types";
import {
  SalesSuccessFeedback,
  type SalesSuccessFeedbackData,
} from "./SalesSuccessFeedback";

const SALE_SUCCESS_SOUND = require("@/assets/sounds/sale-success.wav");

/** Best-effort replay of a short UI sound; never blocks or breaks the save. */
function replaySuccessSound(player: AudioPlayer) {
  void (async () => {
    try {
      await player.seekTo(0);
    } catch {
      // Ignore: fall through and try playing from the current position.
    }
    try {
      player.play();
    } catch {
      // Audio feedback is a progressive enhancement.
    }
  })();
}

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

const extraDetailOptions: DropdownOption[] = [
  {
    label: "Select extra detail",
    value: "",
  },
  {
    label: "Age",
    value: "age",
  },
  {
    label: "Color",
    value: "color",
  },
  {
    label: "Size",
    value: "size",
  },
  {
    label: "Note",
    value: "note",
  },
];

const colorOptions = [
  {
    label: "Red",
    value: "#EF4444",
  },
  {
    label: "Blue",
    value: "#3B82F6",
  },
  {
    label: "Green",
    value: "#10B981",
  },
  {
    label: "Yellow",
    value: "#F59E0B",
  },
  {
    label: "Purple",
    value: "#8B5CF6",
  },
  {
    label: "Black",
    value: "#111827",
  },
];

const COLOR_HEX: Record<string, string> = Object.fromEntries(
  colorOptions.map((color) => [color.label, color.value]),
);

type ProductDraft = {
  id: string;
  product: string;
  productId: number | null;
  stock: number | null;
  quantity: string;
  price: string;
  extraDetail: DropdownOption | null;
  extraValue: string;
  selectedColor: (typeof colorOptions)[number];
};

export default function SalesEntryForm() {
  const { t, language } = useCopy();
  const { isDark } = useTheme();
  const tier = useDeviceTier();
  const colors = useMemo(
    () => getThemedColors(Colors_SalesPage, isDark),
    [isDark],
  );
  const styles = useMemo(() => createStyles(colors, tier), [colors, tier]);
  const insets = useSafeAreaInsets();
  const [headerHeight, setHeaderHeight] = useState(() =>
    getAppHeaderHeight(insets.top),
  );
  const emptyProduct = (): ProductDraft => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    product: "",
    productId: null,
    stock: null,
    quantity: "",
    price: "",
    extraDetail: null,
    extraValue: "",
    selectedColor: colorOptions[0],
  });

  const [products, setProducts] = useState<ProductDraft[]>(() => [
    emptyProduct(),
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [paymentType, setPaymentType] = useState<"cash" | "udharo">("cash");
  const [customer, setCustomer] = useState("");
  const [listeningProductId, setListeningProductId] = useState<string | null>(
    null,
  );
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
    };
  }, []);

  const { data: entries = [], isLoading } = useSalesEntries();
  const { data: summary } = useSalesSummary();
  const { data: inventory = [] } = useProducts();
  const createSale = useCreateSalesBatch();
  const salesStrictInventory = useSettingsStore(
    (state) => state.salesStrictInventory,
  );
  const salesFeedback = useSettingsStore((state) => state.salesFeedback);
  const recentSales = useSettingsStore((state) => state.recent.sales);
  const aiVoiceEntry = useSettingsStore((state) => state.aiVoiceEntry.sales);
  const successSoundPlayer = useAudioPlayer(SALE_SUCCESS_SOUND);
  const [successFeedback, setSuccessFeedback] =
    useState<SalesSuccessFeedbackData | null>(null);
  const feedbackIdRef = useRef(0);
  const handleDismissSuccessFeedback = useCallback((id: number) => {
    setSuccessFeedback((current) => (current?.id === id ? null : current));
  }, []);

  const handleExtraDetailSelect = (id: string, selected: DropdownOption) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, extraDetail: selected, extraValue: "" } : p,
      ),
    );
  };

  const handleUpdateProduct = (
    id: string,
    field: string,
    value: string | DropdownOption | null,
  ) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (field === "product") {
          // Link automatically when the typed name matches inventory exactly;
          // otherwise the repository resolves (or creates) it by name on save.
          const text = typeof value === "string" ? value : "";
          const match = inventory.find(
            (product) =>
              product.name.toLowerCase() === text.trim().toLowerCase(),
          );
          return {
            ...p,
            product: text,
            productId: match?.id ?? null,
            stock: match?.stockQuantity ?? null,
          };
        }
        return { ...p, [field]: value } as ProductDraft;
      }),
    );
  };

  const handleSelectProduct = (id: string, product: PickerProduct) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ?
          {
            ...p,
            product: product.name,
            productId: product.id,
            stock: product.stockQuantity,
            price: p.price.trim() ? p.price : String(product.price),
          }
        : p,
      ),
    );
  };

  const handleAddProduct = () => {
    setProducts((prev) => [...prev, emptyProduct()]);
  };

  const handleRemoveProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const totalAmount = useMemo(() => {
    return products.reduce((sum, p) => {
      const qty = Number(p.quantity) || 0;
      const sellingPrice = Number(p.price) || 0;
      return sum + qty * sellingPrice;
    }, 0);
  }, [products]);

  const handleReset = () => {
    setProducts([emptyProduct()]);
    setErrors({});
    setPaymentType("cash");
    setCustomer("");
  };

  const handleVoiceInput = (id: string) => {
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
        "Try Chrome or Edge for microphone support.",
      );
      return;
    }

    if (listeningProductId === id) {
      recognitionRef.current?.stop();
      return;
    }

    recognitionRef.current?.stop();

    const recognition = new Recognition();
    recognition.lang = language === "np" ? "ne-NP" : "en-IN";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onstart = () => setListeningProductId(id);
    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        setListeningProductId(null);
        recognitionRef.current = null;
      }
    };
    recognition.onerror = () => {
      if (recognitionRef.current === recognition) {
        setListeningProductId(null);
        recognitionRef.current = null;
      }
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

      if (quantityMatch) handleUpdateProduct(id, "quantity", quantityMatch[1]);
      if (priceMatch) handleUpdateProduct(id, "price", priceMatch[1]);
      if (productMatch)
        handleUpdateProduct(id, "product", productMatch[1].trim());
      if (!quantityMatch && !priceMatch && !productMatch) {
        handleUpdateProduct(id, "product", transcript);
      }
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleSaveSale = () => {
    const validated: CreateSalesEntryFormValues[] = [];
    const fieldErrors: Record<string, string> = {};

    for (const item of products) {
      const parsed = CreateSalesEntrySchema.safeParse({
        product: item.product,
        quantity: item.quantity || "0",
        price: item.price || "0",
        amount: (Number(item.quantity) || 0) * (Number(item.price) || 0),
        extraDetail: item.extraDetail?.value ? item.extraDetail.label : null,
        extraValue: item.extraValue.trim() || null,
        color:
          item.extraDetail?.value === "color" ? item.selectedColor.label : null,
      });

      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const key = `${item.id}.${String(issue.path[0])}`;
          if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
        }
      } else {
        // The Sales page setting gates on-inventory selling; a product that was
        // only typed in (no linked inventory row) is rejected at this step.
        if (salesStrictInventory && item.productId === null) {
          fieldErrors[`${item.id}.product`] = t(
            "This product is not in Inventory",
          );
        }
        validated.push(parsed.data);
      }
    }

    if (paymentType === "udharo" && !customer.trim()) {
      fieldErrors.customer = "Customer name is required for an udharo sale";
    }

    setErrors(fieldErrors);
    if (
      validated.length !== products.length ||
      Object.keys(fieldErrors).length > 0
    ) {
      hapticError();
      return;
    }

    const savedTotal = validated.reduce((sum, item) => sum + item.amount, 0);
    const savedPaymentType = paymentType;
    const savedCustomer =
      savedPaymentType === "udharo" ? customer.trim() : null;

    createSale.mutate(
      {
        items: validated.map((data, index) => ({
          ...data,
          productId: products[index]?.productId ?? null,
        })),
        customer: savedCustomer,
        paymentType: savedPaymentType,
        requireInventory: salesStrictInventory,
      },
      {
        onSuccess: () => {
          hapticSuccess();
          if (salesFeedback.sound) {
            replaySuccessSound(successSoundPlayer);
          }
          if (salesFeedback.visual) {
            feedbackIdRef.current += 1;
            setSuccessFeedback({
              id: feedbackIdRef.current,
              total: savedTotal,
              paymentType: savedPaymentType,
              customer: savedCustomer,
            });
          }
          handleReset();
        },
        onError: hapticError,
      },
    );
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["bottom", "left", "right"]}>
      <View
        style={styles.headerOverlay}
        onLayout={(event) =>
          setHeaderHeight(event.nativeEvent.layout.height)
        }>
        <AppHeader title={t("Sales")} colors={colors} edgeToEdge />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + Spacing.lg },
        ]}>
        <View style={styles.formCard}>
          <View style={styles.productHeaderRow}>
            <Text style={styles.extraTitle}>{t("Products")}</Text>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleAddProduct}
              style={styles.addButton}>
              <MaterialCommunityIcons
                name="plus"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.addButtonText}>{t("Add Product")}</Text>
            </TouchableOpacity>
          </View>

          {salesStrictInventory && (
            <Text style={styles.inventoryRule}>
              {t("Only products in Inventory can be sold")}
            </Text>
          )}

          {aiVoiceEntry && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                const targetProduct = products[products.length - 1];
                if (targetProduct) handleVoiceInput(targetProduct.id);
              }}
              style={[
                styles.voiceButton,
                styles.voiceButtonFull,
                listeningProductId === products[products.length - 1]?.id &&
                  styles.voiceButtonActive,
              ]}>
              <MaterialCommunityIcons
                name={
                  listeningProductId === products[products.length - 1]?.id ?
                    "stop-circle-outline"
                  : "microphone-outline"
                }
                size={19}
                color={colors.primary}
              />
              <View>
                <Text style={styles.voiceTitle}>
                  {listeningProductId === products[products.length - 1]?.id ?
                    t("Listening")
                  : t("AI Voice")}
                </Text>
                <Text style={styles.voiceSubtitle}>
                  {listeningProductId === products[products.length - 1]?.id ?
                    t("Speak now")
                  : `${t("Fill with voice")} - ${t("Item")} ${products.length}`}
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {products.map((p, index) => {
            const hasExtraDetail = !!p.extraDetail?.value;
            const isColor = p.extraDetail?.value === "color";
            const selectedColorValue = p.selectedColor.value;

            return (
              <View key={p.id} style={styles.productCard}>
                <View style={styles.productCardHeader}>
                  <Text style={styles.inputLabel}>
                    {t("Item")} {index + 1}
                  </Text>

                  {products.length > 1 && (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => handleRemoveProduct(p.id)}>
                      <MaterialCommunityIcons
                        name="close-circle-outline"
                        size={22}
                        color={colors.primary}
                      />
                    </TouchableOpacity>
                  )}
                </View>

                <View style={styles.fieldRow}>
                  <View style={styles.fieldContent}>
                    <LabeledInput
                      label={t("Quantity")}
                      placeholder={t("Enter Quantity")}
                      value={p.quantity}
                      onChangeText={(v) =>
                        handleUpdateProduct(p.id, "quantity", v)
                      }
                      keyboardType="numeric"
                      labelColor={colors.textPrimary}
                      inputBgColor={colors.inputBG}
                      borderColor={colors.border}
                      placeholderColor="rgba(31,31,31,0.55)"
                      containerStyle={styles.inputBlock}
                      labelStyle={styles.inputLabel}
                      inputStyle={styles.inputText}
                      inputContainerStyle={styles.inputContainer}
                    />
                    {!!errors[`${p.id}.quantity`] && (
                      <Text style={styles.errorText}>
                        {errors[`${p.id}.quantity`]}
                      </Text>
                    )}
                  </View>
                </View>

                <View style={styles.fieldRow}>
                  <View style={styles.fieldContent}>
                    <ProductPicker
                      label={t("Product")}
                      placeholder={t("Enter Product name")}
                      value={p.product}
                      onChangeText={(v) =>
                        handleUpdateProduct(p.id, "product", v)
                      }
                      products={inventory}
                      onSelectProduct={(product) =>
                        handleSelectProduct(p.id, product)
                      }
                      stockQuantity={p.stock}
                      requestedQuantity={Number(p.quantity) || 0}
                      mutedColor={colors.textMuted}
                      dangerColor={colors.danger}
                      labelColor={colors.textPrimary}
                      inputBgColor={colors.inputBG}
                      borderColor={colors.border}
                      placeholderColor={colors.textMuted}
                      containerStyle={styles.inputBlock}
                      labelStyle={styles.inputLabel}
                      inputStyle={styles.inputText}
                      inputContainerStyle={styles.inputContainer}
                    />
                    {!!errors[`${p.id}.product`] && (
                      <Text style={styles.errorText}>
                        {errors[`${p.id}.product`]}
                      </Text>
                    )}
                  </View>
                </View>

                <View style={styles.fieldRow}>
                  <View style={styles.fieldContent}>
                    <LabeledInput
                      label={t("Price")}
                      placeholder={`Rs. ${t("Enter Price")}`}
                      value={p.price}
                      onChangeText={(v) =>
                        handleUpdateProduct(p.id, "price", v)
                      }
                      keyboardType="numeric"
                      labelColor={colors.textPrimary}
                      inputBgColor={colors.inputBG}
                      borderColor={colors.border}
                      placeholderColor="rgba(31,31,31,0.55)"
                      containerStyle={styles.inputBlock}
                      labelStyle={styles.inputLabel}
                      inputStyle={styles.inputText}
                      inputContainerStyle={styles.inputContainer}
                    />
                    {!!errors[`${p.id}.price`] && (
                      <Text style={styles.errorText}>
                        {errors[`${p.id}.price`]}
                      </Text>
                    )}
                  </View>
                </View>

                <View style={styles.moreContainer}>
                  <Text style={styles.moreTitle}>{t("More")}</Text>

                  <View style={styles.moreRow}>
                    <View style={styles.moreDropdown}>
                      <Dropdown
                        options={extraDetailOptions}
                        defaultValue={p.extraDetail ?? extraDetailOptions[0]}
                        placeholder="Optional"
                        onSelect={(selected) =>
                          handleExtraDetailSelect(p.id, selected)
                        }
                        bgColor={colors.inputBG}
                        borderColor={colors.border}
                        accentColor={colors.primary}
                        buttonStyle={styles.dropdownButton}
                      />
                    </View>
                  </View>
                </View>

                {hasExtraDetail && (
                  <View style={styles.extraSection}>
                    <View style={styles.extraHeader}>
                      <Text style={styles.extraTitle}>
                        {p.extraDetail?.label}
                      </Text>
                      <Text style={styles.optionalText}>Optional</Text>
                    </View>

                    {isColor ?
                      <View style={styles.colorSection}>
                        <Text style={styles.detailLabel}>Choose Color</Text>

                        <View style={styles.colorGrid}>
                          {colorOptions.map((color) => {
                            const colorValue = color.value;
                            const selected =
                              p.selectedColor.value === colorValue;
                            return (
                              <TouchableOpacity
                                key={color.value}
                                activeOpacity={0.8}
                                onPress={() =>
                                  handleUpdateProduct(
                                    p.id,
                                    "selectedColor",
                                    color,
                                  )
                                }
                                style={[
                                  styles.colorCircle,
                                  { backgroundColor: colorValue },
                                  selected && styles.selectedColor,
                                ]}>
                                {selected && (
                                  <MaterialCommunityIcons
                                    name="check"
                                    size={18}
                                    color="#FFFFFF"
                                  />
                                )}
                              </TouchableOpacity>
                            );
                          })}
                        </View>

                        <View style={styles.selectedColorBox}>
                          <View
                            style={[
                              styles.selectedColorCircle,
                              { backgroundColor: selectedColorValue },
                            ]}
                          />
                          <Text style={styles.selectedColorText}>
                            {p.selectedColor.label}
                          </Text>
                        </View>
                      </View>
                    : <LabeledInput
                        label={p.extraDetail?.label || "Detail"}
                        placeholder={
                          p.extraDetail?.label ?
                            `Enter ${p.extraDetail.label.toLowerCase()}`
                          : "Enter detail"
                        }
                        value={p.extraValue}
                        onChangeText={(v) =>
                          handleUpdateProduct(p.id, "extraValue", v)
                        }
                        keyboardType={
                          p.extraDetail?.value === "age" ? "numeric" : "default"
                        }
                        labelColor={colors.textPrimary}
                        inputBgColor={colors.inputBG}
                        borderColor={colors.border}
                        placeholderColor="rgba(31,31,31,0.55)"
                        containerStyle={styles.inputBlock}
                        labelStyle={styles.inputLabel}
                        inputStyle={styles.inputText}
                        inputContainerStyle={styles.inputContainer}
                      />
                    }
                  </View>
                )}
              </View>
            );
          })}

          <View style={styles.paymentSection}>
            <Text style={styles.inputLabel}>{t("Payment")}</Text>
            <View style={styles.paymentRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setPaymentType("cash")}
                style={[
                  styles.paymentOption,
                  paymentType === "cash" && styles.paymentOptionActive,
                ]}>
                <MaterialCommunityIcons
                  name="cash"
                  size={18}
                  color={
                    paymentType === "cash" ? "#FFFFFF" : colors.textPrimary
                  }
                />
                <Text
                  style={[
                    styles.paymentText,
                    paymentType === "cash" && styles.paymentTextActive,
                  ]}>
                  {t("Cash")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setPaymentType("udharo")}
                style={[
                  styles.paymentOption,
                  paymentType === "udharo" && styles.paymentOptionActive,
                ]}>
                <MaterialCommunityIcons
                  name="account-clock-outline"
                  size={18}
                  color={
                    paymentType === "udharo" ? "#FFFFFF" : colors.textPrimary
                  }
                />
                <Text
                  style={[
                    styles.paymentText,
                    paymentType === "udharo" && styles.paymentTextActive,
                  ]}>
                  {t("Udharo")}
                </Text>
              </TouchableOpacity>
            </View>

            {paymentType === "udharo" && (
              <View style={styles.fieldRow}>
                <View style={styles.fieldContent}>
                  <LabeledInput
                    label={t("Customer")}
                    placeholder={t("Enter customer name")}
                    value={customer}
                    onChangeText={setCustomer}
                    labelColor={colors.textPrimary}
                    inputBgColor={colors.inputBG}
                    borderColor={colors.border}
                    placeholderColor={colors.textMuted}
                    containerStyle={styles.inputBlock}
                    labelStyle={styles.inputLabel}
                    inputStyle={styles.inputText}
                    inputContainerStyle={styles.inputContainer}
                  />
                  {!!errors.customer && (
                    <Text style={styles.errorText}>{errors.customer}</Text>
                  )}
                </View>
              </View>
            )}
          </View>

          <View style={styles.divider} />

          <View style={styles.totalBox}>
            <View style={styles.totalLeft}>
              <View style={styles.totalIconBox}>
                <MaterialCommunityIcons
                  name="receipt-text-outline"
                  size={27}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.totalLabel}>{t("Total Amount")}</Text>
            </View>

            <Text style={styles.totalAmount}>
              {formatCurrency(totalAmount)}
            </Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleReset}
              style={[styles.actionButton, styles.resetButton]}>
              <MaterialCommunityIcons
                name="refresh"
                size={24}
                color={colors.primary}
              />
              <Text style={styles.resetText}>{t("Reset")}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleSaveSale}
              disabled={createSale.isPending}
              style={[styles.actionButton, styles.saveButton]}>
              {createSale.isPending ?
                <ActivityIndicator color="#FFFFFF" />
              : <>
                  <MaterialCommunityIcons
                    name="content-save-outline"
                    size={24}
                    color="#FFFFFF"
                  />
                  <Text style={styles.saveText}>{t("Save Sale")}</Text>
                </>
              }
            </TouchableOpacity>
          </View>

          {createSale.isError && (
            <Text style={styles.errorText}>
              Could not save the entry. Please try again.
            </Text>
          )}
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>{t("Entries")}</Text>
            <Text style={styles.summaryValue}>{summary?.entryCount ?? 0}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>{t("Quantity")}</Text>
            <Text style={styles.summaryValue}>
              {summary?.totalQuantity ?? 0}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>{t("Total")}</Text>
            <Text style={[styles.summaryValue, { color: colors.primary }]}>
              {formatCurrency(summary?.totalAmount ?? 0)}
            </Text>
          </View>
        </View>

        {recentSales && (
        <View style={styles.listSection}>
          <Text style={styles.listTitle}>{t("Recent sales")}</Text>

          {isLoading ?
            <ActivityIndicator color={colors.primary} style={styles.loader} />
          : <View style={styles.listCard}>
              {entries.length === 0 && (
                <Text style={styles.emptyText}>
                  No sales yet. Add your first sale above.
                </Text>
              )}
              {entries.map((entry, index) => (
                <SalesEntryRow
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

      <SalesSuccessFeedback
        feedback={successFeedback}
        onDismiss={handleDismissSuccessFeedback}
      />

      <AIAssistant page="sales" />
    </SafeAreaView>
  );
}

type SalesEntryRowProps = {
  entry: SalesEntry;
  isLast: boolean;
  colors: typeof Colors_SalesPage;
  styles: ReturnType<typeof createStyles>;
};

/**
 * Memoized so typing in the form — which re-renders the whole screen — does
 * not re-render every recent-sale row.
 */
const SalesEntryRow = memo(function SalesEntryRow({
  entry,
  isLast,
  colors,
  styles,
}: SalesEntryRowProps) {
  return (
    <View style={[styles.entryRow, !isLast && styles.entryDivider]}>
      <View style={styles.entryIcon}>
        <MaterialCommunityIcons
          name="shopping-outline"
          size={18}
          color={colors.primary}
        />
      </View>

      <View style={styles.entryContent}>
        <Text style={styles.entryName}>{entry.product}</Text>
        <View style={styles.entryMetaRow}>
          {!!entry.color && (
            <View
              style={[
                styles.colorDot,
                { backgroundColor: COLOR_HEX[entry.color] ?? "#94A3B8" },
              ]}
            />
          )}
          <Text style={styles.entryMeta}>
            Qty {entry.quantity} × {formatCurrency(entry.price)}
            {entry.extraDetail ? ` · ${entry.extraDetail}` : ""}
          </Text>
        </View>
      </View>

      <Text style={styles.entryAmount}>{formatCurrency(entry.amount)}</Text>
    </View>
  );
});

function createStyles(colors: typeof Colors_SalesPage, tier: DeviceTier) {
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

  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 160,
  },

  formCard: {
    backgroundColor: colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
    boxShadow: tierBoxShadow(tier, {
      y: 6,
      blur: 16,
      color: "#0F172A",
      opacity: 0.05,
    }),
  },

  productHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },

  inventoryRule: {
    color: colors.textMuted,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.sm,
  },

  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    minHeight: 40,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: BorderWidth.base,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },

  addButtonText: {
    color: colors.primary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },

  productCard: {
    marginBottom: Spacing.md,
    padding: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },

  productCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },

  fieldRow: {
    marginBottom: Spacing.lg,
  },

  fieldContent: {
    flex: 1,
  },

  inputBlock: {
    gap: Spacing.xs,
  },

  inputContainer: {
    backgroundColor: colors.inputBG,
    borderColor: colors.border,
    boxShadow: boxShadow({ blur: 0, color: "transparent", opacity: 0 }),
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderWidth: BorderWidth.thin,
    borderRadius: Radius.md,
  },

  inputLabel: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    lineHeight: 24,
  },

  inputText: {
    color: colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.regular,
  },

  errorText: {
    color: colors.danger,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },

  moreContainer: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },

  moreTitle: {
    color: colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.xs,
  },

  moreRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: Spacing.sm,
  },

  moreDropdown: {
    flex: 1,
  },

  voiceButton: {
    flex: 0.72,
    minHeight: 52,
    borderWidth: BorderWidth.base,
    borderColor: colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
  },

  voiceButtonFull: {
    flex: 0,
    width: "100%",
    marginBottom: Spacing.md,
  },

  voiceButtonActive: {
    backgroundColor: colors.primarySoft,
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

  dropdownButton: {
    borderRadius: Radius.lg,
    borderWidth: BorderWidth.base,
    borderColor: colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },

  extraSection: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
    backgroundColor: colors.primarySoft,
    gap: Spacing.sm,
  },

  extraHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  extraTitle: {
    color: colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },

  optionalText: {
    color: colors.primary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },

  detailLabel: {
    color: colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },

  colorSection: {
    gap: Spacing.sm,
  },

  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },

  colorCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: BorderWidth.base,
    borderColor: "rgba(255,255,255,0.8)",
  },

  selectedColor: {
    borderColor: colors.textPrimary,
    transform: [{ scale: 1.08 }],
  },

  selectedColorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: colors.inputBG,
    borderWidth: BorderWidth.base,
    borderColor: colors.border,
  },

  selectedColorCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: BorderWidth.base,
    borderColor: colors.border,
  },

  selectedColorText: {
    color: colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },

  paymentSection: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },

  paymentRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },

  paymentOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  paymentOptionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  paymentText: {
    color: colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },

  paymentTextActive: {
    color: "#FFFFFF",
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: Spacing.md,
  },

  totalBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: colors.primarySoft,
  },

  totalLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },

  totalIconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },

  totalLabel: {
    color: colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.medium,
  },

  totalAmount: {
    color: colors.primary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },

  actionRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.md,
  },

  actionButton: {
    flex: 1,
    minHeight: 56,
    borderRadius: Radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },

  resetButton: {
    backgroundColor: colors.surface,
    borderWidth: BorderWidth.base,
    borderColor: colors.primary,
  },

  saveButton: {
    backgroundColor: colors.primary,
    borderWidth: BorderWidth.thin,
    borderColor: "rgba(255,255,255,0.3)",
  },

  resetText: {
    color: colors.primaryText,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },

  saveText: {
    color: "#FFFFFF",
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },

  summaryCard: {
    marginTop: Spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: Radius.lg,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.sm,
    boxShadow: tierBoxShadow(tier, {
      y: 6,
      blur: 16,
      color: "#0F172A",
      opacity: 0.05,
    }),
  },

  summaryItem: {
    flex: 1,
    alignItems: "center",
    gap: Spacing.xxs,
  },

  summaryLabel: {
    color: colors.textMuted,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },

  summaryValue: {
    color: colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    textAlign: "center",
  },

  summaryDivider: {
    width: BorderWidth.thin,
    alignSelf: "stretch",
    backgroundColor: colors.border,
  },

  listSection: {
    marginTop: Spacing["2xl"],
    gap: Spacing.md,
  },

  listTitle: {
    color: colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },

  loader: {
    alignSelf: "center",
    marginTop: Spacing.lg,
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

  entryMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },

  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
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

  emptyText: {
    color: colors.textMuted,
    fontSize: FontSize.md,
    textAlign: "center",
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  });
}
