import type { Batch, BatchAuditEntry } from "@/database/batches";

export type {
  Batch,
  BatchAuditEntry,
  BatchCorrectionInput,
  CorrectionReason,
  RemovalReason,
  StockInInput,
  StockInPreviewRow,
  StockInRowInput,
  StockRemovalInput,
} from "@/database/batches";

export {
  CORRECTION_REASONS,
  MAX_POST_SALE_CORRECTIONS,
  REMOVAL_REASONS,
} from "@/database/batches";

export type StockDeliveryItem = {
  id: number;
  product: string;
  category: string | null;
  productId: number | null;
  batchId: number | null;
  deliveryId: number | null;
  supplier: string | null;
  postSaleQuantityCorrections: number;
  quantity: number;
  price: number;
  amount: number;
  purchasedAt: string;
  bsDate: string | null;
};

export type StockDelivery = {
  id: number;
  supplier: string | null;
  purchasedAt: string;
  bsDate: string | null;
  createdAt: string;
  items: StockDeliveryItem[];
  totalQuantity: number;
  totalAmount: number;
};

export type BatchHistory = {
  batch: Batch;
  soldQuantity: number;
  purchases: StockDeliveryItem[];
  audit: BatchAuditEntry[];
};
