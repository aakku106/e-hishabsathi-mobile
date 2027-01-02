import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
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
import { PrimaryButton } from "@/shared/components/Button/PrimaryButton";
import { LabeledInput } from "@/shared/components/Input/LabledInput";
import type { PageColors } from "@/shared/constants/colors";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { tierBoxShadow, withAlpha } from "@/shared/constants/shadows";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import { useCopy } from "@/shared/i18n";
import { useDeviceTier, type DeviceTier } from "@/shared/utils/deviceTier";
import { formatCurrency } from "@/shared/utils/formatter";
import {
  hapticError,
  hapticSelection,
  hapticSuccess,
} from "@/shared/utils/haptics";

import {
  useBatchHistory,
  useCorrectBatch,
  useRemoveStock,
  useUpdateBatchSellingPrice,
} from "../hooks/useStock";
import {
  CORRECTION_REASONS,
  MAX_POST_SALE_CORRECTIONS,
  REMOVAL_REASONS,
  type CorrectionReason,
  type RemovalReason,
  type StockDeliveryItem,
} from "../types";
import {
  auditActionLabel,
  auditReasonLabel,
  correctionReasonLabel,
  formatAuditChange,
  formatAuditDate,
  formatBatchReceivedDate,
  formatBsDateOrFallback,
  groupBatchDeliveries,
  removalReasonLabel,
} from "../utils/batchHistory";

type BatchDetailModalProps = {
  batchId: number | null;
  visible: boolean;
  colors: PageColors;
  onClose: () => void;
};

type BatchDetailStyles = ReturnType<typeof createStyles>;

/**
 * Full-screen batch history opened from a batch row in the product sheet.
 * It owns the three batch actions (selling price, corrections, stock removal),
 * lists every delivery for the batch, and renders the read-only audit timeline.
 * The blocking limits are enforced in the repository transaction; the form
 * mirrors them so the remaining allowances are visible before saving.
 */
export function BatchDetailModal({
  batchId,
  visible,
  colors,
  onClose,
}: BatchDetailModalProps) {
  const { t } = useCopy();
  const tier = useDeviceTier();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(colors, tier), [colors, tier]);
  const [headerHeight, setHeaderHeight] = useState(() =>
    getAppHeaderHeight(insets.top),
  );
  const shown = visible && batchId !== null;

  return (
    <Modal visible={shown} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView
        style={styles.safeArea}
        edges={["bottom", "left", "right"]}>
        <View
          style={styles.headerOverlay}
          onLayout={(event) =>
            setHeaderHeight(event.nativeEvent.layout.height)
          }>
          <AppHeader
            title={t("Batch details")}
            colors={colors}
            onBack={onClose}
            showNotifications={false}
            edgeToEdge
          />
        </View>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}>
          {shown && batchId !== null ?
            <BatchDetailContent
              key={batchId}
              batchId={batchId}
              colors={colors}
              styles={styles}
              headerHeight={headerHeight}
            />
          : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

function BatchDetailContent({
  batchId,
  colors,
  styles,
  headerHeight,
}: {
  batchId: number;
  colors: PageColors;
  styles: BatchDetailStyles;
  headerHeight: number;
}) {
  const { t } = useCopy();
  const {
    data: history,
    isLoading,
    isError,
    error,
    refetch,
  } = useBatchHistory(batchId);
  const updateSellingPrice = useUpdateBatchSellingPrice();
  const correctBatch = useCorrectBatch();
  const removeStock = useRemoveStock();

  const [sellingPriceDraft, setSellingPriceDraft] = useState<string | null>(
    null,
  );
  const [priceError, setPriceError] = useState<string | null>(null);
  const [priceSuccess, setPriceSuccess] = useState<string | null>(null);

  const [costInput, setCostInput] = useState("");
  const [quantityInput, setQuantityInput] = useState("");
  const [selectedPurchaseId, setSelectedPurchaseId] = useState<number | null>(
    null,
  );
  const [correctionReason, setCorrectionReason] =
    useState<CorrectionReason | null>(null);
  const [correctionNote, setCorrectionNote] = useState("");
  const [correctionErrors, setCorrectionErrors] = useState<
    Record<string, string>
  >({});
  const [correctionSuccess, setCorrectionSuccess] = useState<string | null>(
    null,
  );

  const [removalQuantity, setRemovalQuantity] = useState("");
  const [removalReason, setRemovalReason] = useState<RemovalReason | null>(
    null,
  );
  const [removalNote, setRemovalNote] = useState("");
  const [removalErrors, setRemovalErrors] = useState<Record<string, string>>(
    {},
  );
  const [removalSuccess, setRemovalSuccess] = useState<string | null>(null);

  const batch = history?.batch ?? null;
  const purchases = useMemo(
    () => history?.purchases ?? [],
    [history?.purchases],
  );
  const audit = history?.audit ?? [];
  const deliveryGroups = useMemo(
    () => groupBatchDeliveries(purchases),
    [purchases],
  );

  const batchIdValue = batch?.id ?? batchId;

  if (isLoading && !history) {
    return (
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + Spacing.lg },
        ]}>
        <ActivityIndicator color={colors.primary} style={styles.loading} />
      </ScrollView>
    );
  }

  if (isError || !history || !batch) {
    return (
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + Spacing.lg },
        ]}>
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>
            {isError ?
              `${t("Could not load batch history")}: ${
                error instanceof Error ? error.message : t("Unknown error")
              }`
            : t("Batch not found")}
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => {
              void refetch();
            }}>
            <Text style={styles.retryText}>{t("Retry")}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  const isAfterFirstSale = batch.firstSaleAt !== null;
  const costCorrectionsUsed = batch.postSaleCostCorrections;
  const costRemaining = Math.max(
    0,
    MAX_POST_SALE_CORRECTIONS - costCorrectionsUsed,
  );
  const selectedLine =
    purchases.find((line) => line.id === selectedPurchaseId) ?? null;
  const selectedLineUsed = selectedLine?.postSaleQuantityCorrections ?? 0;
  const selectedLineRemaining = Math.max(
    0,
    MAX_POST_SALE_CORRECTIONS - selectedLineUsed,
  );
  const stockValue = (batch.costPrice ?? 0) * batch.currentQuantity;
  const sellingPriceInput =
    sellingPriceDraft ?? String(batch.sellingPrice);
  const unitLabel = (quantity: number) =>
    `${quantity} ${quantity === 1 ? t("unit") : t("units")}`;

  const handleSaveSellingPrice = () => {
    setPriceError(null);
    setPriceSuccess(null);
    const trimmed = sellingPriceInput.trim();
    const parsed = Number(trimmed);
    if (trimmed === "" || !Number.isFinite(parsed) || parsed < 0) {
      setPriceError(t("Selling price must be zero or more"));
      hapticError();
      return;
    }
    if (Math.abs(parsed - batch.sellingPrice) < 1e-9) {
      setPriceError(t("No changes to save"));
      hapticError();
      return;
    }
    updateSellingPrice.mutate(
      { batchId: batchIdValue, sellingPrice: parsed },
      {
        onSuccess: () => {
          hapticSuccess();
          setSellingPriceDraft(String(parsed));
          setPriceSuccess(
            t("Selling price updated. Earlier sales keep their recorded price."),
          );
        },
        onError: (mutationError) => {
          hapticError();
          setPriceError(
            mutationError instanceof Error ?
              mutationError.message
            : t("Could not update the selling price. Please try again."),
          );
        },
      },
    );
  };

  const handleSaveCorrection = () => {
    setCorrectionSuccess(null);
    const nextErrors: Record<string, string> = {};
    const costText = costInput.trim();
    const quantityText = quantityInput.trim();
    let costPrice: number | undefined;
    let quantity: number | undefined;

    if (costText !== "") {
      const parsed = Number(costText);
      if (!Number.isFinite(parsed) || parsed < 0) {
        nextErrors.cost = t("Cost price must be zero or more");
      } else {
        costPrice = parsed;
      }
    }

    if (quantityText !== "") {
      const parsed = Number(quantityText);
      if (!Number.isFinite(parsed) || parsed < 0) {
        nextErrors.quantity = t("Quantity must be zero or more");
      } else {
        quantity = parsed;
      }
    }

    if (
      !nextErrors.cost &&
      !nextErrors.quantity &&
      costPrice === undefined &&
      quantity === undefined
    ) {
      nextErrors.form = t("Enter a corrected cost or quantity");
    }

    if (quantity !== undefined && selectedLine === null) {
      nextErrors.delivery = t("Choose a delivery to correct");
    }

    if (!correctionReason) {
      nextErrors.reason = t("Choose a correction reason");
    } else if (
      correctionReason === "other" &&
      correctionNote.trim() === ""
    ) {
      nextErrors.note = t("Describe the reason for Other");
    }

    if (
      Object.keys(nextErrors).length === 0 &&
      costPrice !== undefined &&
      (batch.costPrice === null ||
        Math.abs(costPrice - batch.costPrice) >= 1e-9)
    ) {
      // Entering a missing cost for the first time is free; the others use
      // one of the batch's two post-sale cost corrections.
      const enteringMissingCost = batch.costPrice === null;
      if (
        isAfterFirstSale &&
        !enteringMissingCost &&
        costCorrectionsUsed >= MAX_POST_SALE_CORRECTIONS
      ) {
        nextErrors.cost = t(
          "This batch has already used both cost corrections",
        );
      }
    }

    if (
      Object.keys(nextErrors).length === 0 &&
      quantity !== undefined &&
      selectedLine !== null &&
      quantity !== selectedLine.quantity &&
      isAfterFirstSale &&
      selectedLine.postSaleQuantityCorrections >= MAX_POST_SALE_CORRECTIONS
    ) {
      nextErrors.quantity = t(
        "This delivery line has already used both quantity corrections",
      );
    }

    if (Object.keys(nextErrors).length === 0) {
      const effectiveCost =
        costPrice !== undefined &&
        (batch.costPrice === null ||
          Math.abs(costPrice - batch.costPrice) >= 1e-9) ?
          costPrice
        : undefined;
      const effectiveQuantity =
        quantity !== undefined &&
        selectedLine !== null &&
        quantity !== selectedLine.quantity ?
          quantity
        : undefined;
      if (effectiveCost === undefined && effectiveQuantity === undefined) {
        nextErrors.form = t("No changes to save");
      }
    }

    setCorrectionErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !correctionReason) {
      hapticError();
      return;
    }

    const costChanged =
      costPrice !== undefined &&
      (batch.costPrice === null ||
        Math.abs(costPrice - batch.costPrice) >= 1e-9);
    const quantityChanged =
      quantity !== undefined &&
      selectedLine !== null &&
      quantity !== selectedLine.quantity;

    correctBatch.mutate(
      {
        batchId: batchIdValue,
        input: {
          ...(costChanged ? { costPrice } : {}),
          ...(quantityChanged &&
          selectedLine &&
          quantity !== undefined ?
            { quantity: { purchaseId: selectedLine.id, quantity } }
          : {}),
          reason: correctionReason,
          reasonNote:
            correctionReason === "other" ? correctionNote.trim() : null,
        },
      },
      {
        onSuccess: () => {
          hapticSuccess();
          setCostInput("");
          setQuantityInput("");
          setSelectedPurchaseId(null);
          setCorrectionReason(null);
          setCorrectionNote("");
          setCorrectionErrors({});
          setCorrectionSuccess(t("Correction saved"));
        },
        onError: (mutationError) => {
          hapticError();
          setCorrectionErrors({
            form:
              mutationError instanceof Error ?
                mutationError.message
              : t("Could not save the correction. Please try again."),
          });
        },
      },
    );
  };

  const handleRemoveStock = () => {
    setRemovalSuccess(null);
    const nextErrors: Record<string, string> = {};
    const quantityText = removalQuantity.trim();
    const parsedQuantity = Number(quantityText);
    if (quantityText === "") {
      nextErrors.quantity = t("Enter a quantity to remove");
    } else if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      nextErrors.quantity = t("Quantity must be greater than zero");
    } else if (parsedQuantity > batch.currentQuantity) {
      nextErrors.quantity = t("Cannot remove more than the current stock");
    }
    if (!removalReason) {
      nextErrors.reason = t("Choose a removal reason");
    } else if (removalReason === "other" && removalNote.trim() === "") {
      nextErrors.note = t("Describe the reason for Other");
    }

    setRemovalErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !removalReason) {
      hapticError();
      return;
    }

    removeStock.mutate(
      {
        batchId: batchIdValue,
        input: {
          quantity: parsedQuantity,
          reason: removalReason,
          reasonNote: removalReason === "other" ? removalNote.trim() : null,
        },
      },
      {
        onSuccess: () => {
          hapticSuccess();
          setRemovalQuantity("");
          setRemovalReason(null);
          setRemovalNote("");
          setRemovalErrors({});
          setRemovalSuccess(t("Stock removal saved"));
        },
        onError: (mutationError) => {
          hapticError();
          setRemovalErrors({
            form:
              mutationError instanceof Error ?
                mutationError.message
              : t("Could not remove stock. Please try again."),
          });
        },
      },
    );
  };

  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingTop: headerHeight + Spacing.lg },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <View style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <View style={styles.iconBadge}>
            <MaterialCommunityIcons
              name="package-variant-closed"
              size={22}
              color={colors.primary}
            />
          </View>
          <View style={styles.summaryHeaderText}>
            <Text style={styles.batchName} numberOfLines={2}>
              {batch.name}
            </Text>
            <Text style={styles.batchMeta} numberOfLines={2}>
              {[batch.category, batch.supplier ?? t("No supplier")]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>
        </View>

        <Text style={styles.receivedText}>
          {t("Received")} {formatBatchReceivedDate(batch.createdAt)}
        </Text>

        <View style={styles.statsRow}>
          <StatCell
            label={t("Current stock")}
            value={String(batch.currentQuantity)}
            styles={styles}
          />
          <View style={styles.statDivider} />
          <StatCell
            label={t("Received quantity")}
            value={String(batch.receivedQuantity)}
            styles={styles}
          />
          <View style={styles.statDivider} />
          <StatCell
            label={t("Sold")}
            value={String(history.soldQuantity)}
            styles={styles}
          />
          <View style={styles.statDivider} />
          <StatCell
            label={t("Removed")}
            value={String(batch.removedQuantity)}
            styles={styles}
          />
        </View>

        <View style={styles.detailCard}>
          <DetailRow
            label={t("Cost Price")}
            value={
              batch.costPrice !== null ?
                formatCurrency(batch.costPrice)
              : t("Not set")
            }
            styles={styles}
          />
          <View style={styles.divider} />
          <DetailRow
            label={t("Selling Price")}
            value={formatCurrency(batch.sellingPrice)}
            styles={styles}
          />
          <View style={styles.divider} />
          <DetailRow
            label={t("Stock value")}
            value={formatCurrency(stockValue)}
            styles={styles}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t("Edit selling price")}</Text>
        <Text style={styles.cardHint}>
          {t("Changes apply to later sales only.")}
        </Text>
        <LabeledInput
          label={t("Selling Price")}
          placeholder="Rs."
          keyboardType="decimal-pad"
          value={sellingPriceInput}
          onChangeText={(value) => {
            setSellingPriceDraft(value);
            setPriceError(null);
            setPriceSuccess(null);
          }}
          labelColor={colors.textPrimary}
          inputBgColor={colors.inputBG}
          borderColor={colors.border}
          placeholderColor={colors.textMuted}
          labelStyle={styles.inputLabel}
          inputStyle={styles.inputText}
          inputContainerStyle={styles.inputContainer}
        />
        {!!priceError && <Text style={styles.errorText}>{priceError}</Text>}
        {!!priceSuccess && (
          <Text style={styles.successText}>{priceSuccess}</Text>
        )}
        <PrimaryButton
          title={t("Save selling price")}
          loading={updateSellingPrice.isPending}
          onPress={handleSaveSellingPrice}
          gradient={[colors.primary, colors.primaryDeep]}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t("Corrections")}</Text>
        {isAfterFirstSale ?
          <>
            <Text style={styles.cardHint}>
              {t("Cost corrections left")}: {costRemaining} (
              {costCorrectionsUsed}/{MAX_POST_SALE_CORRECTIONS}{" "}
              {t("used")})
            </Text>
            <Text style={styles.cardHint}>
              {selectedLine ?
                `${t("Delivery line corrections left")}: ${selectedLineRemaining} (${selectedLineUsed}/${MAX_POST_SALE_CORRECTIONS} ${t("used")})`
              : t(
                  "Each delivery line has its own 2-correction limit. Select a delivery to see what remains.",
                )}
            </Text>
          </>
        : <Text style={styles.cardHint}>
            {t("No sale yet — corrections are unlimited.")}
          </Text>}
        <Text style={styles.cardHint}>
          {t(
            "Saving cost and quantity together uses one of each allowance.",
          )}
        </Text>
        <Text style={styles.cardHint}>
          {t("Entering a missing cost for the first time is free.")}
        </Text>

        <LabeledInput
          label={t("Corrected cost price")}
          placeholder={
            batch.costPrice !== null ?
              String(batch.costPrice)
            : t("Not set")
          }
          keyboardType="decimal-pad"
          value={costInput}
          onChangeText={(value) => {
            setCostInput(value);
            setCorrectionErrors((previous) => {
              if (!previous.cost && !previous.form) return previous;
              const next = { ...previous };
              delete next.cost;
              delete next.form;
              return next;
            });
            setCorrectionSuccess(null);
          }}
          labelColor={colors.textPrimary}
          inputBgColor={colors.inputBG}
          borderColor={colors.border}
          placeholderColor={colors.textMuted}
          labelStyle={styles.inputLabel}
          inputStyle={styles.inputText}
          inputContainerStyle={styles.inputContainer}
        />
        <Text style={styles.fieldHint}>{t("Leave blank to keep current")}</Text>
        {!!correctionErrors.cost && (
          <Text style={styles.errorText}>{correctionErrors.cost}</Text>
        )}

        <LabeledInput
          label={t("Corrected received quantity")}
          placeholder="0"
          keyboardType="decimal-pad"
          value={quantityInput}
          onChangeText={(value) => {
            setQuantityInput(value);
            setCorrectionErrors((previous) => {
              if (
                !previous.quantity &&
                !previous.delivery &&
                !previous.form
              ) {
                return previous;
              }
              const next = { ...previous };
              delete next.quantity;
              delete next.delivery;
              delete next.form;
              return next;
            });
            setCorrectionSuccess(null);
          }}
          labelColor={colors.textPrimary}
          inputBgColor={colors.inputBG}
          borderColor={colors.border}
          placeholderColor={colors.textMuted}
          labelStyle={styles.inputLabel}
          inputStyle={styles.inputText}
          inputContainerStyle={styles.inputContainer}
        />
        <Text style={styles.fieldHint}>{t("Leave blank to keep current")}</Text>
        {!!correctionErrors.quantity && (
          <Text style={styles.errorText}>{correctionErrors.quantity}</Text>
        )}

        <Text style={styles.fieldLabel}>{t("Choose delivery line")}</Text>
        {purchases.length === 0 ?
          <Text style={styles.cardHint}>
            {t("No deliveries for this batch.")}
          </Text>
        : <View style={styles.optionList}>
            {purchases.map((line) => (
              <DeliveryOption
                key={line.id}
                line={line}
                selected={selectedPurchaseId === line.id}
                afterFirstSale={isAfterFirstSale}
                onPress={() => {
                  hapticSelection();
                  setSelectedPurchaseId(line.id);
                  setCorrectionErrors((previous) => {
                    if (!previous.delivery && !previous.form) return previous;
                    const next = { ...previous };
                    delete next.delivery;
                    delete next.form;
                    return next;
                  });
                  setCorrectionSuccess(null);
                }}
                colors={colors}
                styles={styles}
                t={t}
              />
            ))}
          </View>}
        {!!correctionErrors.delivery && (
          <Text style={styles.errorText}>{correctionErrors.delivery}</Text>
        )}

        <Text style={styles.fieldLabel}>{t("Reason")}</Text>
        <ReasonChips
          options={CORRECTION_REASONS}
          selected={correctionReason}
          onSelect={(reason) => {
            hapticSelection();
            setCorrectionReason(reason);
            if (reason !== "other") setCorrectionNote("");
            setCorrectionErrors((previous) => {
              if (!previous.reason && !previous.note && !previous.form) {
                return previous;
              }
              const next = { ...previous };
              delete next.reason;
              delete next.note;
              delete next.form;
              return next;
            });
            setCorrectionSuccess(null);
          }}
          labelFor={(reason) => t(correctionReasonLabel(reason))}
          colors={colors}
          styles={styles}
        />
        {!!correctionErrors.reason && (
          <Text style={styles.errorText}>{correctionErrors.reason}</Text>
        )}
        {correctionReason === "other" && (
          <>
            <LabeledInput
              label={t("Describe the reason")}
              placeholder={t("Required for Other")}
              value={correctionNote}
              onChangeText={(value) => {
                setCorrectionNote(value);
                setCorrectionErrors((previous) => {
                  if (!previous.note && !previous.form) return previous;
                  const next = { ...previous };
                  delete next.note;
                  delete next.form;
                  return next;
                });
                setCorrectionSuccess(null);
              }}
              labelColor={colors.textPrimary}
              inputBgColor={colors.inputBG}
              borderColor={colors.border}
              placeholderColor={colors.textMuted}
              labelStyle={styles.inputLabel}
              inputStyle={styles.inputText}
              inputContainerStyle={styles.inputContainer}
            />
            {!!correctionErrors.note && (
              <Text style={styles.errorText}>{correctionErrors.note}</Text>
            )}
          </>
        )}
        <Text style={styles.fieldHint}>
          {t("Only Other needs a note.")}
        </Text>
        {!!correctionErrors.form && (
          <Text style={styles.errorText}>{correctionErrors.form}</Text>
        )}
        {!!correctionSuccess && (
          <Text style={styles.successText}>{correctionSuccess}</Text>
        )}
        <PrimaryButton
          title={t("Save correction")}
          loading={correctBatch.isPending}
          onPress={handleSaveCorrection}
          gradient={[colors.primary, colors.primaryDeep]}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t("Remove stock")}</Text>
        <View style={styles.noteBox}>
          <MaterialCommunityIcons
            name="information-outline"
            size={18}
            color={colors.primary}
          />
          <Text style={styles.noteText}>
            {t(
              "Removal does not change profit or COGS because it creates no sale or purchase. Stock units and stock value drop by removed quantity × batch cost. Purchase and tax totals stay unchanged, low stock may be triggered, and removed quantity lowers the minimum received quantity allowed for corrections.",
            )}
          </Text>
        </View>
        <Text style={styles.cardHint}>
          {`${t("Current stock")}: ${unitLabel(batch.currentQuantity)}`}
        </Text>
        <LabeledInput
          label={t("Quantity to remove")}
          placeholder="0"
          keyboardType="decimal-pad"
          value={removalQuantity}
          onChangeText={(value) => {
            setRemovalQuantity(value);
            setRemovalErrors((previous) => {
              if (!previous.quantity && !previous.form) return previous;
              const next = { ...previous };
              delete next.quantity;
              delete next.form;
              return next;
            });
            setRemovalSuccess(null);
          }}
          labelColor={colors.textPrimary}
          inputBgColor={colors.inputBG}
          borderColor={colors.border}
          placeholderColor={colors.textMuted}
          labelStyle={styles.inputLabel}
          inputStyle={styles.inputText}
          inputContainerStyle={styles.inputContainer}
        />
        {!!removalErrors.quantity && (
          <Text style={styles.errorText}>{removalErrors.quantity}</Text>
        )}

        <Text style={styles.fieldLabel}>{t("Reason")}</Text>
        <ReasonChips
          options={REMOVAL_REASONS}
          selected={removalReason}
          onSelect={(reason) => {
            hapticSelection();
            setRemovalReason(reason);
            if (reason !== "other") setRemovalNote("");
            setRemovalErrors((previous) => {
              if (!previous.reason && !previous.note && !previous.form) {
                return previous;
              }
              const next = { ...previous };
              delete next.reason;
              delete next.note;
              delete next.form;
              return next;
            });
            setRemovalSuccess(null);
          }}
          labelFor={(reason) => t(removalReasonLabel(reason))}
          colors={colors}
          styles={styles}
        />
        {!!removalErrors.reason && (
          <Text style={styles.errorText}>{removalErrors.reason}</Text>
        )}
        {removalReason === "other" && (
          <>
            <LabeledInput
              label={t("Describe the reason")}
              placeholder={t("Required for Other")}
              value={removalNote}
              onChangeText={(value) => {
                setRemovalNote(value);
                setRemovalErrors((previous) => {
                  if (!previous.note && !previous.form) return previous;
                  const next = { ...previous };
                  delete next.note;
                  delete next.form;
                  return next;
                });
                setRemovalSuccess(null);
              }}
              labelColor={colors.textPrimary}
              inputBgColor={colors.inputBG}
              borderColor={colors.border}
              placeholderColor={colors.textMuted}
              labelStyle={styles.inputLabel}
              inputStyle={styles.inputText}
              inputContainerStyle={styles.inputContainer}
            />
            {!!removalErrors.note && (
              <Text style={styles.errorText}>{removalErrors.note}</Text>
            )}
          </>
        )}
        <Text style={styles.fieldHint}>
          {t("Only Other needs a note.")}
        </Text>
        {!!removalErrors.form && (
          <Text style={styles.errorText}>{removalErrors.form}</Text>
        )}
        {!!removalSuccess && (
          <Text style={styles.successText}>{removalSuccess}</Text>
        )}
        <PrimaryButton
          title={t("Remove stock")}
          loading={removeStock.isPending}
          onPress={handleRemoveStock}
          gradient={[colors.danger, colors.danger]}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {t("Deliveries")} ({deliveryGroups.length})
        </Text>
        <Text style={styles.sectionHint}>
          {t("Every delivery for this batch is listed.")}
        </Text>
        {deliveryGroups.length === 0 ?
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              {t("No deliveries for this batch.")}
            </Text>
          </View>
        : deliveryGroups.map((group) => (
            <View key={group.key} style={styles.deliveryCard}>
              <View style={styles.deliveryHeader}>
                <View style={styles.deliveryHeaderLeft}>
                  <MaterialCommunityIcons
                    name="truck-outline"
                    size={18}
                    color={colors.primary}
                  />
                  <Text style={styles.supplierName} numberOfLines={1}>
                    {group.supplier ?? t("No supplier")}
                  </Text>
                </View>
                <Text style={styles.deliveryDate}>{group.dateLabel}</Text>
              </View>
              <View style={styles.itemsWrap}>
                {group.lines.map((line, index) => (
                  <View
                    key={line.id}
                    style={[styles.itemRow, index > 0 && styles.itemRowDivider]}>
                    <View style={styles.itemLeft}>
                      <Text style={styles.itemName} numberOfLines={1}>
                        {line.product}
                      </Text>
                      <Text style={styles.itemMeta} numberOfLines={1}>
                        {unitLabel(line.quantity)} ×{" "}
                        {formatCurrency(line.price)}
                        {line.postSaleQuantityCorrections > 0 ?
                          ` · ${line.postSaleQuantityCorrections}/${MAX_POST_SALE_CORRECTIONS} ${t("quantity corrections used")}`
                        : ""}
                      </Text>
                    </View>
                    <Text style={styles.itemAmount}>
                      {formatCurrency(line.amount)}
                    </Text>
                  </View>
                ))}
              </View>
              <View style={styles.deliveryFooter}>
                <Text style={styles.totalLabel}>
                  {t("Total")} · {unitLabel(group.totalQuantity)}
                </Text>
                <Text style={styles.totalValue}>
                  {formatCurrency(group.totalAmount)}
                </Text>
              </View>
            </View>
          ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {t("Audit history")} ({audit.length})
        </Text>
        <Text style={styles.sectionHint}>
          {t("Append-only record of corrections and removals.")}
        </Text>
        {audit.length === 0 ?
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              {t("No corrections or removals yet.")}
            </Text>
          </View>
        : <View style={styles.timeline}>
            {audit.map((entry, index) => (
              <View key={entry.id} style={styles.auditRow}>
                <View style={styles.timelineColumn}>
                  <View style={styles.timelineDot} />
                  {index < audit.length - 1 && (
                    <View style={styles.timelineLine} />
                  )}
                </View>
                <View style={styles.auditCard}>
                  <View style={styles.auditHeader}>
                    <Text style={styles.auditAction}>
                      {t(auditActionLabel(entry.action))}
                    </Text>
                    <Text style={styles.auditDate}>
                      {formatAuditDate(entry)}
                    </Text>
                  </View>
                  <Text style={styles.auditChange}>
                    {formatAuditChange(entry)}
                  </Text>
                  <Text style={styles.auditReason}>
                    {t(auditReasonLabel(entry.action, entry.reason))}
                    {entry.reasonNote ? ` — ${entry.reasonNote}` : ""}
                  </Text>
                </View>
              </View>
            ))}
          </View>}
      </View>
    </ScrollView>
  );
}

function StatCell({
  label,
  value,
  styles,
}: {
  label: string;
  value: string;
  styles: BatchDetailStyles;
}) {
  return (
    <View style={styles.statCell}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

function DetailRow({
  label,
  value,
  styles,
}: {
  label: string;
  value: string;
  styles: BatchDetailStyles;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function DeliveryOption({
  line,
  selected,
  afterFirstSale,
  onPress,
  colors,
  styles,
  t,
}: {
  line: StockDeliveryItem;
  selected: boolean;
  afterFirstSale: boolean;
  onPress: () => void;
  colors: PageColors;
  styles: BatchDetailStyles;
  t: (text: string) => string;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.optionRow,
        selected && {
          borderColor: colors.primary,
          backgroundColor: colors.primarySoft,
        },
        pressed && { opacity: 0.8 },
      ]}>
      <MaterialCommunityIcons
        name={selected ? "radiobox-marked" : "radiobox-blank"}
        size={20}
        color={selected ? colors.primary : colors.textMuted}
      />
      <View style={styles.optionText}>
        <Text style={styles.optionTitle} numberOfLines={1}>
          {formatBsDateOrFallback(line.bsDate, line.purchasedAt)} ·{" "}
          {line.supplier ?? t("No supplier")}
        </Text>
        <Text style={styles.optionMeta} numberOfLines={1}>
          {line.quantity} × {formatCurrency(line.price)}
          {afterFirstSale ?
            ` · ${line.postSaleQuantityCorrections}/${MAX_POST_SALE_CORRECTIONS} ${t("used")}`
          : ""}
        </Text>
      </View>
    </Pressable>
  );
}

function ReasonChips<T extends string>({
  options,
  selected,
  onSelect,
  labelFor,
  colors,
  styles,
}: {
  options: readonly T[];
  selected: T | null;
  onSelect: (value: T) => void;
  labelFor: (value: T) => string;
  colors: PageColors;
  styles: BatchDetailStyles;
}) {
  return (
    <View style={styles.chipRow}>
      {options.map((option) => {
        const isSelected = selected === option;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(option)}
            style={({ pressed }) => [
              styles.chip,
              {
                borderColor: isSelected ? colors.primary : colors.border,
                backgroundColor:
                  isSelected ? colors.primarySoft : colors.surfaceAlt,
              },
              pressed && { opacity: 0.8 },
            ]}>
            <Text
              style={[
                styles.chipText,
                { color: isSelected ? colors.primary : colors.textSecondary },
              ]}>
              {labelFor(option)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(colors: PageColors, tier: DeviceTier) {
  return StyleSheet.create({
    flex: {
      flex: 1,
    },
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
    },
    content: {
      paddingHorizontal: Spacing.lg,
      paddingBottom: 96,
      gap: Spacing.lg,
    },
    loading: {
      marginVertical: Spacing.xl,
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
    successText: {
      color: colors.success,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
    retryText: {
      color: colors.primary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
    summaryCard: {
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
    summaryHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
    },
    iconBadge: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.primarySoft,
      alignItems: "center",
      justifyContent: "center",
    },
    summaryHeaderText: {
      flex: 1,
      gap: 2,
    },
    batchName: {
      color: colors.textPrimary,
      fontSize: FontSize.xl,
      fontWeight: FontWeight.bold,
    },
    batchMeta: {
      color: colors.textMuted,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.medium,
    },
    receivedText: {
      color: colors.textSecondary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.medium,
    },
    statsRow: {
      flexDirection: "row",
      alignItems: "stretch",
      backgroundColor: colors.surfaceAlt,
      borderRadius: Radius.md,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.sm,
    },
    statCell: {
      flex: 1,
      alignItems: "center",
      gap: Spacing.xxs,
    },
    statValue: {
      color: colors.textPrimary,
      fontSize: FontSize.lg,
      fontWeight: FontWeight.bold,
      textAlign: "center",
    },
    statLabel: {
      color: colors.textMuted,
      fontSize: FontSize.xs,
      fontWeight: FontWeight.semibold,
      textAlign: "center",
    },
    statDivider: {
      width: BorderWidth.thin,
      alignSelf: "stretch",
      backgroundColor: colors.border,
    },
    detailCard: {
      borderRadius: Radius.md,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      backgroundColor: colors.surfaceAlt,
      paddingHorizontal: Spacing.md,
    },
    detailRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: Spacing.md,
      paddingVertical: Spacing.sm,
    },
    detailLabel: {
      color: colors.textSecondary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.medium,
    },
    detailValue: {
      color: colors.textPrimary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
    divider: {
      height: BorderWidth.thin,
      backgroundColor: colors.border,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: Spacing.sm,
      boxShadow: tierBoxShadow(tier, {
        y: 6,
        blur: 16,
        color: "#0F172A",
        opacity: 0.05,
      }),
    },
    cardTitle: {
      color: colors.textPrimary,
      fontSize: FontSize.lg,
      fontWeight: FontWeight.bold,
    },
    cardHint: {
      color: colors.textMuted,
      fontSize: FontSize.sm,
      lineHeight: 18,
    },
    fieldLabel: {
      color: colors.textPrimary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
      marginTop: Spacing.xs,
    },
    fieldHint: {
      color: colors.textMuted,
      fontSize: FontSize.xs,
      lineHeight: 16,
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
    optionList: {
      gap: Spacing.sm,
    },
    optionRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      borderRadius: Radius.md,
      backgroundColor: colors.surfaceAlt,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
    },
    optionText: {
      flex: 1,
      gap: 2,
    },
    optionTitle: {
      color: colors.textPrimary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
    optionMeta: {
      color: colors.textMuted,
      fontSize: FontSize.xs,
    },
    chipRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: Spacing.sm,
    },
    chip: {
      borderWidth: BorderWidth.thin,
      borderRadius: Radius.pill,
      paddingVertical: Spacing.xs,
      paddingHorizontal: Spacing.md,
    },
    chipText: {
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
    noteBox: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: Spacing.sm,
      borderRadius: Radius.md,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      backgroundColor: withAlpha(colors.primary, 0.08),
      padding: Spacing.md,
    },
    noteText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: FontSize.sm,
      lineHeight: 19,
    },
    section: {
      gap: Spacing.sm,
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
    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      paddingVertical: Spacing.xl,
      paddingHorizontal: Spacing.lg,
    },
    emptyText: {
      color: colors.textMuted,
      fontSize: FontSize.md,
      textAlign: "center",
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
    deliveryDate: {
      color: colors.textMuted,
      fontSize: FontSize.xs,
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
      fontSize: FontSize.xs,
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
      gap: Spacing.sm,
    },
    totalLabel: {
      color: colors.textSecondary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
    totalValue: {
      color: colors.primary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
    },
    timeline: {
      gap: Spacing.sm,
    },
    auditRow: {
      flexDirection: "row",
      gap: Spacing.sm,
    },
    timelineColumn: {
      width: 16,
      alignItems: "center",
    },
    timelineDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      marginTop: 6,
      backgroundColor: colors.primary,
    },
    timelineLine: {
      flex: 1,
      width: BorderWidth.thin,
      marginTop: 4,
      backgroundColor: colors.border,
    },
    auditCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: Radius.md,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      padding: Spacing.md,
      gap: 4,
    },
    auditHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: Spacing.sm,
    },
    auditAction: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.bold,
    },
    auditDate: {
      color: colors.textMuted,
      fontSize: FontSize.xs,
      fontWeight: FontWeight.medium,
    },
    auditChange: {
      color: colors.textPrimary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
    auditReason: {
      color: colors.textSecondary,
      fontSize: FontSize.sm,
    },
  });
}
