import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { useSQLite } from "@/shared/hooks/useSQLite";

import {
  correctBatch,
  fetchBatchHistory,
  fetchBatchesForProduct,
  fetchInStockBatches,
  fetchStockDeliveries,
  previewStockIn,
  removeStock,
  submitStockIn,
  updateBatchSellingPrice,
} from "../data/stock.repository";
import type {
  BatchCorrectionInput,
  StockInInput,
  StockRemovalInput,
} from "../types";

export const stockQueryKeys = {
  all: ["stock"] as const,
  deliveries: (limit: number) => ["stock", "deliveries", limit] as const,
  inStockBatches: ["stock", "batches", "in-stock"] as const,
  batchesForProduct: (productId: number | undefined) =>
    ["stock", "batches", productId ?? "all"] as const,
  batchHistory: (batchId: number | null) =>
    ["stock", "batches", "history", batchId ?? "none"] as const,
};

/** Batch writes can change stock, purchase rows, past sale costs, and tax. */
function invalidateStockRelatedQueries(queryClient: QueryClient) {
  const keys: (readonly unknown[])[] = [
    stockQueryKeys.all,
    ["inventory"],
    ["purchases"],
    ["sales"],
    ["dashboard"],
    ["tax"],
  ];
  for (const queryKey of keys) {
    queryClient.invalidateQueries({ queryKey });
  }
}

export function useStockDeliveries(limit = 10) {
  const { db, ready, error: databaseError } = useSQLite();
  const databaseReady = ready && db !== null;
  const query = useQuery({
    queryKey: stockQueryKeys.deliveries(limit),
    queryFn: () => fetchStockDeliveries(limit),
    enabled: databaseReady,
  });

  const error =
    databaseError ??
    (ready && !databaseReady ?
      new Error("The local database is unavailable.")
    : query.error);

  return {
    ...query,
    isLoading: !ready || (databaseReady && query.isLoading),
    error,
  };
}

export function useBatchesForProduct(
  productId: number | undefined,
  enabled = true,
) {
  const { db, ready } = useSQLite();
  return useQuery({
    queryKey: stockQueryKeys.batchesForProduct(productId),
    queryFn: () => fetchBatchesForProduct(productId),
    enabled: enabled && ready && db !== null,
  });
}

/** In-stock batches available for selection on the Sales form. */
export function useInStockBatches() {
  const { db, ready } = useSQLite();
  return useQuery({
    queryKey: stockQueryKeys.inStockBatches,
    queryFn: fetchInStockBatches,
    enabled: ready && db !== null,
  });
}

export function useBatchHistory(batchId: number | null, enabled = true) {
  const { db, ready } = useSQLite();
  return useQuery({
    queryKey: stockQueryKeys.batchHistory(batchId),
    queryFn: () => fetchBatchHistory(batchId as number),
    enabled: enabled && ready && db !== null && batchId !== null,
  });
}

export function usePreviewStockIn() {
  return useMutation({
    mutationFn: (input: StockInInput) => previewStockIn(input),
  });
}

export function useSubmitStockIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: StockInInput) => submitStockIn(input),
    onSuccess: () => {
      // Stock In creates or updates batches, adds purchase rows, and changes
      // the dashboard stock value; refresh every dependent list.
      invalidateStockRelatedQueries(queryClient);
    },
  });
}

export function useUpdateBatchSellingPrice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      batchId,
      sellingPrice,
    }: {
      batchId: number;
      sellingPrice: number;
    }) => updateBatchSellingPrice(batchId, sellingPrice),
    onSuccess: () => invalidateStockRelatedQueries(queryClient),
  });
}

export function useCorrectBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      batchId,
      input,
    }: {
      batchId: number;
      input: BatchCorrectionInput;
    }) => correctBatch(batchId, input),
    onSuccess: () => invalidateStockRelatedQueries(queryClient),
  });
}

export function useRemoveStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      batchId,
      input,
    }: {
      batchId: number;
      input: StockRemovalInput;
    }) => removeStock(batchId, input),
    onSuccess: () => invalidateStockRelatedQueries(queryClient),
  });
}
