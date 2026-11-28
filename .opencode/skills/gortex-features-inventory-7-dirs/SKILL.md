---
name: gortex-features-inventory-7-dirs
description: "Work in the features/inventory +7 dirs area — 37 symbols across 8 files (75% cohesion)"
---

# features/inventory +7 dirs

37 symbols | 8 files | 75% cohesion

## When to Use

Use this skill when working on files in:
- `src/features/inventory/InventoryScreen.tsx`
- `src/features/inventory/components/ProductDetailsSheet.tsx`
- `src/features/purchase/PurchaseScreen.tsx`
- `src/features/sales/components/SalesEntryForm.tsx`
- `src/features/tax/TaxScreen.tsx`
- `src/features/tax/data/tax.repository.ts`
- `src/features/tax/hooks/useTax.ts`
- `src/shared/utils/formatter.ts`

## Key Files

| File | Symbols |
|------|---------|
| `src/features/inventory/InventoryScreen.tsx` | lowStock, ProductRow |
| `src/features/inventory/components/ProductDetailsSheet.tsx` | getStockStatus, colors, DetailRow, rows, createStyles, ... |
| `src/features/purchase/PurchaseScreen.tsx` | PurchaseEntryRow |
| `src/features/sales/components/SalesEntryForm.tsx` | SalesEntryRow |
| `src/features/tax/TaxScreen.tsx` | options, netPayable, selected, router, setSelected, ... |
| `src/features/tax/data/tax.repository.ts` | options, count, i, date, taxMonthOptions |
| `src/features/tax/hooks/useTax.ts` | useTaxSummary, month |
| `src/shared/utils/formatter.ts` | value, options, amount, formatCurrency |

## Entry Points

- `src/features/tax/TaxScreen.tsx::TaxScreen`

## Connected Communities

- **. +3 dirs · SettingsScreen** (3 cross-edges)
- **. +10 dirs** (1 cross-edges)
- **. +4 dirs · DashboardOverview** (1 cross-edges)
- **. +3 dirs · withAlpha** (1 cross-edges)
- **features/settings +11 dirs** (1 cross-edges)
- **shared/utils +1 dirs** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-88")
explore(operation:"context", task:"understand features/inventory +7 dirs", format:"gcx")
relations(operation:"usages", target:{symbol:"src/features/tax/TaxScreen.tsx::TaxScreen"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
