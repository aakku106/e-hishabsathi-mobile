---
title: . +5 dirs · all
community_id: community-96
symbols: 32
files: 6
---

# . +5 dirs · all

32 symbols across 6 files | 74% cohesion | Community `community-96`

## Files

| File | Symbols |
|------|---------|
| `` | all |
| `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts` | business, onSuccess, onSuccess, onSuccess, queryClient, useUpdateBusiness |
| `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` | onSuccess, onSuccess, onSuccess, onSuccess |
| `e-hishabsathi-mobile/src/features/purchase/hooks/usePurchaseEntries.ts` | onSuccess, onSuccess, queryClient, queryClient, useCreatePurchaseEntry, useDeletePurchaseEntry |
| `e-hishabsathi-mobile/src/features/sales/hooks/useSalesEntries.ts` | onSuccess, onSuccess, onSuccess, queryClient, queryClient, queryClient, useCreateSalesBatch, useCreateSalesEntry, ... |
| `e-hishabsathi-mobile/src/features/udharo/hooks/useUdharoEntries.ts` | onSuccess, onSuccess, queryClient, queryClient, useCreateUdharoEntry, useDeleteUdharoEntry |

## Execution Flows

- [SalesEntryForm flow](../processes/process-2-salesentryform-flow.md) — 73 steps from `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::SalesEntryForm`
- [PurchaseScreen flow](../processes/process-3-purchasescreen-flow.md) — 51 steps from `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::PurchaseScreen`
- [UdharoEntryForm flow](../processes/process-6-udharoentryform-flow.md) — 42 steps from `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx::UdharoEntryForm`
- [hydrateStores flow](../processes/process-23-hydratestores-flow.md) — 27 steps from `e-hishabsathi-mobile/src/lib/hydration.ts::hydrateStores`
- [onConfirm flow](../processes/process-47-onconfirm-flow.md) — 22 steps from `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx::onConfirm@103`
- [logout handling](../processes/process-11-logout-handling.md) — 20 steps from `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx::handleLogout`
- [signIn handling](../processes/process-8-signin-handling.md) — 19 steps from `e-hishabsathi-mobile/src/features/auth/Login.tsx::handleSignIn`

## How to Explore

```
get_communities with id: "community-96"
smart_context with task: "understand . +5 dirs · all"
```
