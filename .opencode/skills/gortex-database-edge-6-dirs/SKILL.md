---
name: gortex-database-edge-6-dirs
description: "Work in the database/edge +6 dirs area — 28 symbols across 9 files (71% cohesion)"
---

# database/edge +6 dirs

28 symbols | 9 files | 71% cohesion

## When to Use

Use this skill when working on files in:
- `src/database/edge/types.ts`
- `src/database/edge/udaaroCustomers.ts`
- `src/database/helpers/index.ts`
- `src/features/purchase/PurchaseScreen.tsx`
- `src/features/purchase/data/purchase.repository.ts`
- `src/features/purchase/types.ts`
- `src/features/sales/components/SalesEntryForm.tsx`
- `src/features/sales/data/sales.repository.ts`
- `src/features/sales/types.ts`

## Key Files

| File | Symbols |
|------|---------|
| `src/database/edge/types.ts` | LocalUdaaroCustomer |
| `src/database/edge/udaaroCustomers.ts` | rows, db, fetchCustomers, id, fetchCustomerById, ... |
| `src/database/helpers/index.ts` | key, rows, camelKey, mapCamelCase, mapped, ... |
| `src/features/purchase/PurchaseScreen.tsx` | PurchaseEntryRowProps |
| `src/features/purchase/data/purchase.repository.ts` | fetchPurchaseEntries, rows, db |
| `src/features/purchase/types.ts` | PurchaseEntry |
| `src/features/sales/components/SalesEntryForm.tsx` | SalesEntryRowProps |
| `src/features/sales/data/sales.repository.ts` | rows, db, fetchSalesEntries |
| `src/features/sales/types.ts` | SalesEntry |

## Connected Communities

- **database/edge +13 dirs** (4 cross-edges)
- **. +4 dirs · DashboardOverview** (4 cross-edges)
- **. +2 dirs · translate** (1 cross-edges)
- **. +10 dirs** (1 cross-edges)
- **. +1 dirs · log** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-8")
explore(operation:"context", task:"understand database/edge +6 dirs", format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
