export type SalesEntry = {
  id: number;
  product: string;
  productId: number | null;
  batchId: number | null;
  category: string | null;
  quantity: number;
  price: number;
  amount: number;
  customer: string | null;
  costPrice: number | null;
  extraDetail: string | null;
  extraValue: string | null;
  color: string | null;
  clientBatchId: string | null;
  soldAt: string;
  bsDate: string | null;
};

export type CreateSalesEntryInput = {
  product: string;
  productId?: number | null;
  /** Batch being sold. Required by the batch picker; legacy callers are
   * resolved to the oldest in-stock batch for compatibility. */
  batchId?: number | null;
  quantity: number;
  price: number;
  amount: number;
  customer?: string | null;
  costPrice?: number | null;
  extraDetail?: string | null;
  extraValue?: string | null;
  color?: string | null;
};

export type CreateSalesBatchInput = {
  items: CreateSalesEntryInput[];
  /** Customer name, required when `paymentType` is `udharo`. */
  customer?: string | null;
  paymentType?: "cash" | "udharo";
  dueDate?: string | null;
  /**
   * When true, every line must match an in-stock batch; unknown names throw
   * instead of recording a free-text sale. Mirrors the Sales page setting.
   */
  requireInventory?: boolean;
};

export type SalesSummary = {
  totalAmount: number;
  totalQuantity: number;
  entryCount: number;
};
