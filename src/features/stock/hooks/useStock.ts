import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useSQLite } from "@/shared/hooks/useSQLite";

import {
  fetchBatchesForProduct,
  fetchStockDeliveries,
  previewStockIn,
  submitStockIn,
} from "../data/stock.repository";
import type { StockInInput } from "../types";

export const stockQueryKeys = {
  all: ["stock"] as const,
  deliveries: (limit: number) => ["stock", "deliveries", limit] as const,
  batchesForProduct: (productId: number | undefined) =>
    ["stock", "batches", productId ?? "all"] as const,
};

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
      queryClient.invalidateQueries({ queryKey: stockQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["purchases"] });
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
