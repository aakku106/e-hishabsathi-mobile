export type PurchaseEntry = {
  id: number;
  product: string;
  productId: number | null;
  batchId: number | null;
  deliveryId: number | null;
  postSaleQuantityCorrections: number;
  quantity: number;
  price: number;
  amount: number;
  purchasedAt: string;
  bsDate: string | null;
};

export type CreatePurchaseEntryInput = {
  product: string;
  productId?: number | null;
  quantity: number;
  price: number;
  amount: number;
};
