---
name: gortex-database-edge-9-dirs
description: "Work in the database/edge +9 dirs area — 47 symbols across 13 files (81% cohesion)"
---

# database/edge +9 dirs

47 symbols | 13 files | 81% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `external-call::stdlib:expo-crypto`
- `src/database/edge/backupLog.ts`
- `src/database/edge/syncQueue.ts`
- `src/database/edge/udaaroCustomers.ts`
- `src/database/helpers/transactions.ts`
- `src/features/purchase/data/purchase.repository.ts`
- `src/features/purchase/hooks/usePurchaseEntries.ts`
- `src/features/purchase/types.ts`
- `src/features/sales/data/sales.repository.ts`
- `src/features/sales/hooks/useSalesEntries.ts`
- `src/features/sales/types.ts`
- `src/shared/utils/uuid.ts`

## Key Files

| File | Symbols |
|------|---------|
| `` | stringify |
| `external-call::stdlib:expo-crypto` | expo-crypto |
| `src/database/edge/backupLog.ts` | CreateBackupLogInput, input, createBackupLog, id, db |
| `src/database/edge/syncQueue.ts` | enqueueRecord, input, database, db |
| `src/database/edge/udaaroCustomers.ts` | db, input, existing, db, input, ... |
| `src/database/helpers/transactions.ts` | withExclusiveTransaction, db, task |
| `src/features/purchase/data/purchase.repository.ts` | input, clientUuid, db, createPurchaseEntry |
| `src/features/purchase/hooks/usePurchaseEntries.ts` | input, mutationFn |
| `src/features/purchase/types.ts` | CreatePurchaseEntryInput |
| `src/features/sales/data/sales.repository.ts` | batchId, customerName, entryDate, createSalesEntry, createSalesBatch, ... |
| `src/features/sales/hooks/useSalesEntries.ts` | input, mutationFn, mutationFn, input |
| `src/features/sales/types.ts` | CreateSalesBatchInput, CreateSalesEntryInput |
| `src/shared/utils/uuid.ts` | generateUuid |

## Connected Communities

- **database/edge +13 dirs** (6 cross-edges)
- **database** (3 cross-edges)
- **database/edge +4 dirs** (3 cross-edges)
- **. +6 dirs · trim** (3 cross-edges)
- **database +2 dirs** (2 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-92")
explore(operation:"context", task:"understand database/edge +9 dirs", format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
