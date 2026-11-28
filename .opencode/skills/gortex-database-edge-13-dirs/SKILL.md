---
name: gortex-database-edge-13-dirs
description: "Work in the database/edge +13 dirs area — 77 symbols across 18 files (77% cohesion)"
---

# database/edge +13 dirs

77 symbols | 18 files | 77% cohesion

## When to Use

Use this skill when working on files in:
- `src/database/edge/backupLog.ts`
- `src/database/edge/syncQueue.ts`
- `src/database/edge/types.ts`
- `src/database/edge/udaaroCustomers.ts`
- `src/database/edge/udaaroLedger.ts`
- `src/database/sqlite.ts`
- `src/features/business/data/business.repository.ts`
- `src/features/business/hooks/useBusiness.ts`
- `src/features/dashboard/data/dashboard.repository.ts`
- `src/features/inventory/data/inventory.repository.ts`
- `src/features/inventory/hooks/useInventory.ts`
- `src/features/inventory/types.ts`
- `src/features/purchase/data/purchase.repository.ts`
- `src/features/sales/data/sales.repository.ts`
- `src/features/sales/types.ts`
- `src/features/settings/data/account.repository.ts`
- `src/features/udharo/data/udharo.repository.ts`
- `src/features/udharo/types.ts`

## Key Files

| File | Symbols |
|------|---------|
| `src/database/edge/backupLog.ts` | db, remoteRef, db, rows, fetchBackupLogs, ... |
| `src/database/edge/syncQueue.ts` | db, ids, ids, days, cutoff, ... |
| `src/database/edge/types.ts` | LocalUdaaroBackupLog, BackupStatus |
| `src/database/edge/udaaroCustomers.ts` | id, deleteCustomer, db |
| `src/database/edge/udaaroLedger.ts` | markLedgerEntryCleared, row, fetchCustomerBalance, db, customerId, ... |
| `src/database/sqlite.ts` | getDatabase |
| `src/features/business/data/business.repository.ts` | type, updateBusinessType, input, id, db, ... |
| `src/features/business/hooks/useBusiness.ts` | mutationFn, mutationFn |
| `src/features/dashboard/data/dashboard.repository.ts` | row, fetchProfitSummary, totalSales, totalCost, ProfitSummary, ... |
| `src/features/inventory/data/inventory.repository.ts` | fetchProductSummary, input, updateProduct, id, row, ... |
| `src/features/inventory/hooks/useInventory.ts` | mutationFn |
| `src/features/inventory/types.ts` | ProductSummary |
| `src/features/purchase/data/purchase.repository.ts` | db, fetchPurchaseSummary, row |
| `src/features/sales/data/sales.repository.ts` | db, row, fetchSalesSummary |
| `src/features/sales/types.ts` | SalesSummary |
| `src/features/settings/data/account.repository.ts` | deleteAllAccountData, db |
| `src/features/udharo/data/udharo.repository.ts` | db, row, fetchUdharoSummary |
| `src/features/udharo/types.ts` | UdharoSummary |

## Connected Communities

- **. +4 dirs · DashboardOverview** (1 cross-edges)
- **database/edge +6 dirs** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-10")
explore(operation:"context", task:"understand database/edge +13 dirs", format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
