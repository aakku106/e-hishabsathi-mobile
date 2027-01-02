import { MaterialCommunityIcons } from "@expo/vector-icons";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { PrimaryButton } from "@/shared/components/Button/PrimaryButton";
import { LabeledInput } from "@/shared/components/Input/LabledInput";
import SearchBar from "@/shared/components/SearchBar/SearchBar";
import type { PageColors } from "@/shared/constants/colors";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { tierBoxShadow } from "@/shared/constants/shadows";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { useCopy } from "@/shared/i18n";
import { confirmAction, notify } from "@/shared/utils/dialogs";
import type { DeviceTier } from "@/shared/utils/deviceTier";
import { formatCurrency } from "@/shared/utils/formatter";
import {
  hapticDestructive,
  hapticError,
  hapticSelection,
  hapticSuccess,
} from "@/shared/utils/haptics";
import {
  buildDuplicateNameSet,
  categoryDisplayLabel,
  normalizeProductName,
} from "@/shared/utils/productNames";

import { LOW_STOCK_THRESHOLD } from "@/features/inventory/constants";
import {
  useCreateProduct,
  useDeleteProduct,
  useDuplicateProductNames,
  usePagedProducts,
  useProductSummary,
  useUpdateProduct,
} from "@/features/inventory/hooks/useInventory";
import type { CreateProductInput, Product } from "@/features/inventory/types";
import { CreateProductSchema } from "@/features/inventory/validation";

import { BatchDetailModal } from "./BatchDetailModal";
import { ProductDetailsSheet } from "./ProductDetailsSheet";

const lowStockColors = {
  light: { bg: "#FEF3C7", border: "#FDE68A", text: "#92400E" },
  dark: { bg: "#3D2A00", border: "#854D0E", text: "#FDE68A" },
};

const keyExtractor = (product: Product) => String(product.id);

type StockProductsTabProps = {
  colors: PageColors;
  tier: DeviceTier;
  isDark: boolean;
};

export function StockProductsTab({
  colors,
  tier,
  isDark,
}: StockProductsTabProps) {
  const { t } = useCopy();
  const styles = useMemo(() => createStyles(colors, tier), [colors, tier]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [detailsProduct, setDetailsProduct] = useState<Product | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [pendingBatchId, setPendingBatchId] = useState<number | null>(null);
  const [batchDetailId, setBatchDetailId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formOffset, setFormOffset] = useState(0);
  const [scrollToFormRequest, setScrollToFormRequest] = useState(0);
  const listRef = useRef<FlatList<Product>>(null);
  const handledScrollRequest = useRef(0);
  /** Identifies the open draft so a late save cannot reset a newer one. */
  const formSession = useRef(0);
  const editingProductRef = useRef<Product | null>(null);

  const {
    products,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    error: productsError,
    refetch: refetchProducts,
  } = usePagedProducts(debouncedSearch);
  const {
    data: summary,
    isLoading: isSummaryLoading,
    error: summaryError,
    refetch: refetchSummary,
  } = useProductSummary();
  const { data: duplicateNames = [] } = useDuplicateProductNames();
  const duplicateNameKeys = useMemo(
    () => buildDuplicateNameSet(duplicateNames),
    [duplicateNames],
  );
  const dataError = productsError ?? summaryError;
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const { mutate: deleteProductById } = useDeleteProduct();

  const resetForm = useCallback(() => {
    // Invalidate any save still in flight for the draft being closed.
    formSession.current += 1;
    setEditingProduct(null);
    setName("");
    setCategory("");
    setPrice("");
    setCostPrice("");
    setErrors({});
    setShowForm(false);
  }, []);

  const handleSubmitProduct = () => {
    const parsed = CreateProductSchema.safeParse({
      name,
      category: category.trim() || null,
      price,
      costPrice: costPrice.trim() || null,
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
    const submittedSession = formSession.current;
    const onSuccess = () => {
      hapticSuccess();
      // Only reset the draft that submitted. If the user closed it and opened
      // another one while this save was pending, leave that newer draft alone.
      if (formSession.current === submittedSession) resetForm();
    };

    if (editingProduct) {
      const input: Partial<CreateProductInput> = { ...parsed.data };
      updateProduct.mutate(
        { id: editingProduct.id, input },
        { onSuccess, onError: hapticError },
      );
      return;
    }

    createProduct.mutate(parsed.data, {
      onSuccess,
      onError: hapticError,
    });
  };

  const handleOpenDetails = useCallback((product: Product) => {
    hapticSelection();
    setPendingBatchId(null);
    setDetailsProduct(product);
    setIsDetailsOpen(true);
  }, []);

  const handleCloseDetails = useCallback(() => setIsDetailsOpen(false), []);

  const handleOpenBatch = useCallback((batchId: number) => {
    hapticSelection();
    setIsDetailsOpen(false);
    setPendingBatchId(batchId);
  }, []);

  const handleCloseBatchDetail = useCallback(() => setBatchDetailId(null), []);

  /**
   * Open the full-screen batch modal only after the native product sheet has
   * dismissed; presenting two modals at once breaks on iOS.
   */
  useEffect(() => {
    if (isDetailsOpen || pendingBatchId === null) return;
    const timeout = setTimeout(() => {
      setBatchDetailId(pendingBatchId);
      setPendingBatchId(null);
    }, 400);
    return () => clearTimeout(timeout);
  }, [isDetailsOpen, pendingBatchId]);

  /** "Edit product" inside the sheet: close it and reveal the edit form. */
  const handleEditFromDetails = useCallback((product: Product) => {
    hapticSelection();
    formSession.current += 1;
    setIsDetailsOpen(false);
    setEditingProduct(product);
    setName(product.name);
    setCategory(product.category ?? "");
    setPrice(String(product.price));
    setCostPrice(product.costPrice !== null ? String(product.costPrice) : "");
    setErrors({});
    setScrollToFormRequest((request) => request + 1);
    setShowForm(true);
  }, []);

  /** Deleting is blocked by the data layer when sales or stock history exist. */
  const handleDeleteProduct = useCallback(
    (product: Product) => {
      hapticSelection();
      confirmAction({
        title: "Delete product",
        message: `Delete "${product.name}"? Products with sales or stock history cannot be deleted. Past sales and purchases keep the name they were recorded with.`,
        confirmLabel: "Delete",
        cancelLabel: "Cancel",
        destructive: true,
        onConfirm: () => {
          hapticDestructive();
          deleteProductById(product.id, {
            onSuccess: () => {
              hapticSuccess();
              setIsDetailsOpen(false);
              setDetailsProduct((current) =>
                current?.id === product.id ? null : current,
              );
              // Read the selection as it is now: the user may have opened
              // another product's edit form while the delete was pending.
              if (editingProductRef.current?.id === product.id) resetForm();
            },
            onError: (error) => {
              hapticError();
              notify(
                "Could not delete",
                error instanceof Error ?
                  error.message
                : "The product could not be deleted. Please try again.",
              );
            },
          });
        },
      });
    },
    [deleteProductById, resetForm],
  );

  /**
   * The form lives in the list header, so opening it from a scrolled list would
   * leave it off-screen. Once it has a measured offset, bring it up to sit just
   * below the search/header area. A new request is queued on every Edit action,
   * so it also scrolls when the form is already open.
   */
  useEffect(() => {
    if (!showForm || formOffset <= 0) return;
    if (scrollToFormRequest === handledScrollRequest.current) return;

    handledScrollRequest.current = scrollToFormRequest;
    requestAnimationFrame(() => {
      listRef.current?.scrollToOffset({
        offset: Math.max(0, formOffset + Spacing.lg),
        animated: true,
      });
    });
  }, [showForm, formOffset, scrollToFormRequest]);

  // Keep the latest edit selection available to async mutation callbacks.
  useEffect(() => {
    editingProductRef.current = editingProduct;
  }, [editingProduct]);

  const renderProduct = useCallback(
    ({ item, index }: { item: Product; index: number }) => (
      <ProductRow
        product={item}
        showCategory={duplicateNameKeys.has(normalizeProductName(item.name))}
        isFirst={index === 0}
        isLast={index === products.length - 1 && !hasNextPage}
        colors={colors}
        styles={styles}
        onOpenDetails={handleOpenDetails}
      />
    ),
    [
      colors,
      styles,
      products.length,
      hasNextPage,
      handleOpenDetails,
      duplicateNameKeys,
    ],
  );

  const renderProductSeparator = useCallback(
    () => <View style={styles.productDivider} />,
    [styles],
  );

  const formError =
    editingProduct ? updateProduct.error : createProduct.error;

  return (
    <>
      <FlatList
        ref={listRef}
        data={products}
        keyExtractor={keyExtractor}
        renderItem={renderProduct}
        ItemSeparatorComponent={renderProductSeparator}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={7}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            void fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        ListHeaderComponent={
          <>
            <View style={styles.searchWrap}>
              <SearchBar
                value={search}
                onChangeText={setSearch}
                placeholder={t("Search products")}
                backgroundColor={colors.surface}
                borderColor={colors.border}
                textColor={colors.textPrimary}
                placeholderColor={colors.textMuted}
                iconColor={colors.textMuted}
              />
            </View>

            <View style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>{t("Products")}</Text>
                <Text style={styles.summaryValue}>
                  {isSummaryLoading ? "…" : (summary?.productCount ?? 0)}
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Units</Text>
                <Text style={styles.summaryValue}>
                  {isSummaryLoading ? "…" : (summary?.totalUnits ?? 0)}
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Stock value</Text>
                <Text style={[styles.summaryValue, { color: colors.primary }]}>
                  {isSummaryLoading ?
                    "…"
                  : formatCurrency(summary?.totalStockValue ?? 0)}
                </Text>
              </View>
            </View>

            {!!(summary?.lowStockCount ?? 0) && (
              <View
                style={[
                  styles.lowStockNote,
                  {
                    backgroundColor:
                      isDark ?
                        lowStockColors.dark.bg
                      : lowStockColors.light.bg,
                    borderColor:
                      isDark ?
                        lowStockColors.dark.border
                      : lowStockColors.light.border,
                  },
                ]}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={16}
                  color={
                    isDark ?
                      lowStockColors.dark.text
                    : lowStockColors.light.text
                  }
                />
                <Text
                  style={[
                    styles.lowStockNoteText,
                    {
                      color:
                        isDark ?
                          lowStockColors.dark.text
                        : lowStockColors.light.text,
                    },
                  ]}>
                  {summary?.lowStockCount} product(s) have low stock (below{" "}
                  {LOW_STOCK_THRESHOLD} units).
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.toggleButton}
              activeOpacity={0.85}
              onPress={() => {
                if (showForm) {
                  resetForm();
                } else {
                  formSession.current += 1;
                  setScrollToFormRequest((request) => request + 1);
                  setShowForm(true);
                }
              }}>
              <View style={styles.toggleIcon}>
                <MaterialCommunityIcons
                  name={showForm ? "minus" : "plus"}
                  size={18}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.toggleButtonText}>
                {showForm ?
                  editingProduct ?
                    "Hide edit product"
                  : "Hide add product"
                : "Add product"}
              </Text>
              <MaterialCommunityIcons
                name={showForm ? "chevron-up" : "chevron-down"}
                size={22}
                color={colors.textMuted}
              />
            </TouchableOpacity>

            {showForm && (
              <View
                style={styles.formCard}
                onLayout={(event) =>
                  setFormOffset(event.nativeEvent.layout.y)
                }>
                <View style={styles.field}>
                  <LabeledInput
                    label={t("Product")}
                    placeholder="e.g. Black Pants"
                    value={name}
                    onChangeText={setName}
                    labelColor={colors.textPrimary}
                    inputBgColor={colors.inputBG}
                    borderColor={colors.border}
                    placeholderColor={colors.textMuted}
                    labelStyle={styles.inputLabel}
                    inputStyle={styles.inputText}
                    inputContainerStyle={styles.inputContainer}
                  />
                  {!!errors.name && (
                    <Text style={styles.errorText}>{errors.name}</Text>
                  )}
                </View>

                <View style={styles.field}>
                  <LabeledInput
                    label={`${t("Category")} (optional)`}
                    placeholder="e.g. Clothing"
                    value={category}
                    onChangeText={setCategory}
                    labelColor={colors.textPrimary}
                    inputBgColor={colors.inputBG}
                    borderColor={colors.border}
                    placeholderColor={colors.textMuted}
                    labelStyle={styles.inputLabel}
                    inputStyle={styles.inputText}
                    inputContainerStyle={styles.inputContainer}
                  />
                </View>

                <View style={styles.field}>
                  <LabeledInput
                    label={t("Selling Price")}
                    placeholder="Rs."
                    keyboardType="decimal-pad"
                    value={price}
                    onChangeText={setPrice}
                    labelColor={colors.textPrimary}
                    inputBgColor={colors.inputBG}
                    borderColor={colors.border}
                    placeholderColor={colors.textMuted}
                    labelStyle={styles.inputLabel}
                    inputStyle={styles.inputText}
                    inputContainerStyle={styles.inputContainer}
                  />
                  {!!errors.price && (
                    <Text style={styles.errorText}>{errors.price}</Text>
                  )}
                </View>

                <View style={styles.field}>
                  <LabeledInput
                    label={`${t("Cost Price")} (optional)`}
                    placeholder="Rs."
                    keyboardType="decimal-pad"
                    value={costPrice}
                    onChangeText={setCostPrice}
                    labelColor={colors.textPrimary}
                    inputBgColor={colors.inputBG}
                    borderColor={colors.border}
                    placeholderColor={colors.textMuted}
                    labelStyle={styles.inputLabel}
                    inputStyle={styles.inputText}
                    inputContainerStyle={styles.inputContainer}
                  />
                  {!!errors.costPrice && (
                    <Text style={styles.errorText}>{errors.costPrice}</Text>
                  )}
                </View>

                <Text style={styles.formHint}>
                  Stock is added through Stock In. Product details can be edited
                  here; batch cost and quantity corrections are in the batch
                  history.
                </Text>

                <PrimaryButton
                  title={editingProduct ? "Save changes" : "Add product"}
                  loading={
                    editingProduct ?
                      updateProduct.isPending
                    : createProduct.isPending
                  }
                  onPress={handleSubmitProduct}
                  gradient={[colors.primary, colors.primaryDeep]}
                />
                {formError && (
                  <Text style={styles.errorText}>
                    {formError instanceof Error ?
                      formError.message
                    : editingProduct ?
                      "Could not update the product. Please try again."
                    : "Could not add the product. Please try again."}
                  </Text>
                )}
              </View>
            )}

            <View style={styles.listSection}>
              <Text style={styles.sectionTitle}>{t("Products")}</Text>
            </View>
            {!!dataError && (
              <View style={styles.dataError}>
                <Text style={styles.errorText}>
                  Could not load stock products: {dataError.message}
                </Text>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => {
                    void refetchProducts();
                    void refetchSummary();
                  }}>
                  <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        }
        ListEmptyComponent={
          isLoading ?
            <ActivityIndicator
              color={colors.primary}
              style={styles.listLoading}
            />
          : <View style={styles.listCard}>
              <Text style={styles.emptyText}>
                {productsError ?
                  "Products could not be loaded."
                : debouncedSearch.trim() ?
                  `No products match "${debouncedSearch.trim()}".`
                : "No products yet. Add your first product above or record a delivery in Stock In."}
              </Text>
            </View>
        }
        ListFooterComponent={
          isFetchingNextPage ?
            <ActivityIndicator
              color={colors.primary}
              style={styles.listLoading}
            />
          : undefined
        }
      />

      <ProductDetailsSheet
        product={detailsProduct}
        showCategory={
          detailsProduct !== null &&
          duplicateNameKeys.has(normalizeProductName(detailsProduct.name))
        }
        isPresented={isDetailsOpen}
        colors={colors}
        onDismiss={handleCloseDetails}
        onEdit={handleEditFromDetails}
        onDelete={handleDeleteProduct}
        onOpenBatch={handleOpenBatch}
      />

      <BatchDetailModal
        batchId={batchDetailId}
        visible={batchDetailId !== null}
        colors={colors}
        onClose={handleCloseBatchDetail}
      />
    </>
  );
}

type ProductRowProps = {
  product: Product;
  showCategory: boolean;
  isFirst: boolean;
  isLast: boolean;
  colors: PageColors;
  styles: ReturnType<typeof createStyles>;
  onOpenDetails: (product: Product) => void;
};

/**
 * Memoized so typing in the search/form doesn't re-render every product row.
 * All props are stable (`colors`/`styles` are memoized by the parent and the
 * callback is `useCallback`-wrapped).
 */
const ProductRow = memo(function ProductRow({
  product,
  showCategory,
  isFirst,
  isLast,
  colors,
  styles,
  onOpenDetails,
}: ProductRowProps) {
  const lowStock = product.stockQuantity < LOW_STOCK_THRESHOLD;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={`View details for ${product.name}`}
      onPress={() => onOpenDetails(product)}
      style={[
        styles.productRow,
        isFirst && styles.productRowFirst,
        isLast && styles.productRowLast,
      ]}>
      <View style={styles.productIcon}>
        <MaterialCommunityIcons
          name="package-variant-closed"
          size={18}
          color={colors.primary}
        />
      </View>
      <View style={styles.productContent}>
        <Text style={styles.productName}>{product.name}</Text>
        <Text style={styles.productMeta} numberOfLines={2}>
          {showCategory ?
            `${categoryDisplayLabel(product.category)} · `
          : ""}
          {formatCurrency(product.price)}
          {product.costPrice !== null ?
            ` · Cost ${formatCurrency(product.costPrice)}`
          : ""}
        </Text>
        <Text style={[styles.stockText, lowStock && styles.stockTextLow]}>
          Stock: {product.stockQuantity}
          {lowStock ? " (low)" : ""}
        </Text>
      </View>

      <MaterialCommunityIcons
        name="chevron-right"
        size={22}
        color={colors.textMuted}
      />
    </TouchableOpacity>
  );
});

function createStyles(colors: PageColors, tier: DeviceTier) {
  return StyleSheet.create({
    content: {
      flexGrow: 1,
      paddingTop: Spacing.lg,
      paddingBottom: 160,
    },
    searchWrap: {
      marginHorizontal: Spacing.lg,
    },
    summaryCard: {
      marginTop: Spacing.lg,
      marginHorizontal: Spacing.lg,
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
    lowStockNote: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
      marginTop: Spacing.lg,
      marginHorizontal: Spacing.lg,
      borderRadius: Radius.md,
      borderWidth: BorderWidth.thin,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
    },
    lowStockNoteText: {
      flex: 1,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.medium,
    },
    toggleButton: {
      marginTop: Spacing.lg,
      marginHorizontal: Spacing.lg,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.sm,
      paddingVertical: Spacing.sm,
      borderRadius: Radius.pill,
      backgroundColor: colors.surface,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
    },
    toggleIcon: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.primarySoft,
      alignItems: "center",
      justifyContent: "center",
    },
    toggleButtonText: {
      color: colors.textPrimary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
    },
    formCard: {
      marginTop: Spacing.lg,
      marginHorizontal: Spacing.lg,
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
    field: {
      gap: Spacing.xs,
    },
    inputContainer: {
      borderRadius: Radius.md,
      borderWidth: BorderWidth.thin,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.lg,
      minHeight: 52,
    },
    inputLabel: {
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
      lineHeight: 20,
    },
    inputText: {
      color: colors.textPrimary,
      fontSize: FontSize.lg,
      fontWeight: FontWeight.regular,
    },
    formHint: {
      color: colors.textMuted,
      fontSize: FontSize.sm,
      lineHeight: 18,
    },
    errorText: {
      color: colors.danger,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.medium,
    },
    listSection: {
      marginTop: Spacing["2xl"],
      marginHorizontal: Spacing.lg,
      gap: Spacing.md,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: FontSize.lg,
      fontWeight: FontWeight.bold,
    },
    listCard: {
      marginHorizontal: Spacing.lg,
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: BorderWidth.thin,
      borderColor: colors.border,
      overflow: "hidden",
    },
    dataError: {
      marginTop: Spacing.md,
      marginHorizontal: Spacing.lg,
      padding: Spacing.md,
      gap: Spacing.sm,
      backgroundColor: colors.surface,
      borderRadius: Radius.md,
      borderWidth: BorderWidth.thin,
      borderColor: colors.danger,
    },
    retryText: {
      color: colors.primary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
    listLoading: {
      marginVertical: Spacing.xl,
    },
    productRow: {
      marginHorizontal: Spacing.lg,
      backgroundColor: colors.surface,
      borderLeftWidth: BorderWidth.thin,
      borderRightWidth: BorderWidth.thin,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      gap: Spacing.md,
    },
    productRowFirst: {
      borderTopWidth: BorderWidth.thin,
      borderTopLeftRadius: Radius.lg,
      borderTopRightRadius: Radius.lg,
    },
    productRowLast: {
      borderBottomWidth: BorderWidth.thin,
      borderBottomLeftRadius: Radius.lg,
      borderBottomRightRadius: Radius.lg,
    },
    productDivider: {
      borderBottomWidth: BorderWidth.thin,
      borderBottomColor: colors.border,
      marginHorizontal: Spacing.lg,
    },
    productIcon: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: colors.primarySoft,
      alignItems: "center",
      justifyContent: "center",
    },
    productContent: {
      flex: 1,
      gap: 2,
    },
    productName: {
      color: colors.textPrimary,
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
    },
    productMeta: {
      color: colors.textMuted,
      fontSize: FontSize.sm,
    },
    stockText: {
      color: colors.textSecondary,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.semibold,
    },
    stockTextLow: {
      color: colors.danger,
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
