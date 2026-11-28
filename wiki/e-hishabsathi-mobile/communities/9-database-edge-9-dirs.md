---
title: database/edge +9 dirs
community_id: community-16
symbols: 46
files: 15
---

# database/edge +9 dirs

46 symbols across 15 files | 83% cohesion | Community `community-16`

## Files

| File | Symbols |
|------|---------|
| `` | stringify |
| `e-hishabsathi-mobile/src/database/edge/backupLog.ts` | CreateBackupLogInput, createBackupLog, db, id, input |
| `e-hishabsathi-mobile/src/database/edge/syncQueue.ts` | EnqueueInput, database, db, enqueueRecord, input |
| `e-hishabsathi-mobile/src/database/edge/types.ts` | EntityType |
| `e-hishabsathi-mobile/src/database/edge/udaaroCustomers.ts` | CreateCustomerInput, createCustomer, database, db, id, input |
| `e-hishabsathi-mobile/src/database/helpers/transactions.ts` | db, task, withExclusiveTransaction |
| `e-hishabsathi-mobile/src/features/purchase/data/purchase.repository.ts` | clientUuid, createPurchaseEntry, db, input |
| `e-hishabsathi-mobile/src/features/purchase/hooks/usePurchaseEntries.ts` | input, mutationFn |
| `e-hishabsathi-mobile/src/features/purchase/types.ts` | CreatePurchaseEntryInput |
| `e-hishabsathi-mobile/src/features/sales/data/sales.repository.ts` | batchId, createSalesBatch, createSalesEntry, customerName, db, entryDate, input, input |
| `e-hishabsathi-mobile/src/features/sales/hooks/useSalesEntries.ts` | input, input, mutationFn, mutationFn |
| `e-hishabsathi-mobile/src/features/sales/types.ts` | CreateSalesBatchInput, CreateSalesEntryInput |
| `e-hishabsathi-mobile/src/shared/utils/date.ts` | date, formatLocalDate |
| `e-hishabsathi-mobile/src/shared/utils/uuid.ts` | generateUuid |
| `external-call::stdlib:expo-crypto` | expo-crypto |

## Connected Communities

| Community | Cross-edges |
|-----------|-------------|
| [database/edge +13 dirs](../communities/5-database-edge-13-dirs.md) | 5 |
| [database](../index.md) | 3 |
| [. +14 dirs](../communities/2-14-dirs.md) | 2 |
| [database +2 dirs](../index.md) | 2 |
| [database/edge +3 dirs](../index.md) | 1 |

## How to Explore

```
get_communities with id: "community-16"
smart_context with task: "understand database/edge +9 dirs"
```
