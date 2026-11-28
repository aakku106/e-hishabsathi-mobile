---
title: database/edge +13 dirs
community_id: community-5
symbols: 72
files: 17
---

# database/edge +13 dirs

72 symbols across 17 files | 76% cohesion | Community `community-5`

## Files

| File | Symbols |
|------|---------|
| `e-hishabsathi-mobile/src/database/edge/backupLog.ts` | db, id, remoteRef, status, updateBackupStatus |
| `e-hishabsathi-mobile/src/database/edge/syncQueue.ts` | cutoff, days, db, db, db, db, id, id, ... |
| `e-hishabsathi-mobile/src/database/edge/udaaroCustomers.ts` | db, deleteCustomer, id |
| `e-hishabsathi-mobile/src/database/edge/udaaroLedger.ts` | cleared, customerId, db, db, fetchCustomerBalance, id, markLedgerEntryCleared, row |
| `e-hishabsathi-mobile/src/database/sqlite.ts` | getDatabase |
| `e-hishabsathi-mobile/src/features/business/data/business.repository.ts` | db, db, id, id, input, type, updateBusiness, updateBusinessType |
| `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts` | mutationFn, mutationFn |
| `e-hishabsathi-mobile/src/features/dashboard/data/dashboard.repository.ts` | ProfitSummary, db, fetchProfitSummary, row, totalCost, totalSales |
| `e-hishabsathi-mobile/src/features/inventory/data/inventory.repository.ts` | db, db, fetchProductSummary, id, input, row, updateProduct |
| `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` | mutationFn |
| `e-hishabsathi-mobile/src/features/inventory/types.ts` | ProductSummary |
| `e-hishabsathi-mobile/src/features/purchase/data/purchase.repository.ts` | db, fetchPurchaseSummary, row |
| `e-hishabsathi-mobile/src/features/sales/data/sales.repository.ts` | db, fetchSalesSummary, row |
| `e-hishabsathi-mobile/src/features/sales/types.ts` | SalesSummary |
| `e-hishabsathi-mobile/src/features/settings/data/account.repository.ts` | db, deleteAllAccountData |
| `e-hishabsathi-mobile/src/features/udharo/data/udharo.repository.ts` | db, fetchUdharoSummary, row |
| `e-hishabsathi-mobile/src/features/udharo/types.ts` | UdharoSummary |

## Execution Flows

- [hydrateStores flow](../processes/process-23-hydratestores-flow.md) — 27 steps from `e-hishabsathi-mobile/src/lib/hydration.ts::hydrateStores`
- [fetchDashboardData flow](../processes/process-35-fetchdashboarddata-flow.md) — 27 steps from `e-hishabsathi-mobile/src/features/dashboard/data/dashboard.repository.ts::fetchDashboardData`
- [logout handling](../processes/process-11-logout-handling.md) — 20 steps from `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx::handleLogout`
- [signIn handling](../processes/process-8-signin-handling.md) — 19 steps from `e-hishabsathi-mobile/src/features/auth/Login.tsx::handleSignIn`
- [guest handling](../processes/process-16-guest-handling.md) — 17 steps from `e-hishabsathi-mobile/src/features/auth/Login.tsx::handleGuest`
- [updateCustomer flow](../processes/process-31-updatecustomer-flow.md) — 5 steps from `e-hishabsathi-mobile/src/database/edge/udaaroCustomers.ts::updateCustomer`

## How to Explore

```
get_communities with id: "community-5"
smart_context with task: "understand database/edge +13 dirs"
```
