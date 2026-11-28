---
title: features/inventory +7 dirs
community_id: community-73
symbols: 37
files: 8
---

# features/inventory +7 dirs

37 symbols across 8 files | 75% cohesion | Community `community-73`

## Files

| File | Symbols |
|------|---------|
| `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx` | ProductRow, lowStock |
| `e-hishabsathi-mobile/src/features/inventory/components/ProductDetailsSheet.tsx` | DetailRow, ProductDetailsSheet, colors, colors, createStyles, getStockStatus, margin, profit, ... |
| `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx` | PurchaseEntryRow |
| `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` | SalesEntryRow |
| `e-hishabsathi-mobile/src/features/tax/TaxScreen.tsx` | TaxScreen, headerHeight, isLoading, netPayable, options, router, selected, setHeaderHeight, ... |
| `e-hishabsathi-mobile/src/features/tax/data/tax.repository.ts` | count, date, i, options, taxMonthOptions |
| `e-hishabsathi-mobile/src/features/tax/hooks/useTax.ts` | month, useTaxSummary |
| `e-hishabsathi-mobile/src/shared/utils/formatter.ts` | amount, formatCurrency, options, value |

## Entry Points

- `e-hishabsathi-mobile/src/features/tax/TaxScreen.tsx::TaxScreen`

## Execution Flows

- [InventoryScreen flow](../processes/process-0-inventoryscreen-flow.md) — 77 steps from `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx::InventoryScreen`
- [SalesEntryForm flow](../processes/process-2-salesentryform-flow.md) — 73 steps from `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::SalesEntryForm`
- [PurchaseScreen flow](../processes/process-3-purchasescreen-flow.md) — 51 steps from `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::PurchaseScreen`
- [DashboardOverview flow](../processes/process-1-dashboardoverview-flow.md) — 50 steps from `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx::DashboardOverview`
- [UdharoEntryForm flow](../processes/process-6-udharoentryform-flow.md) — 42 steps from `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx::UdharoEntryForm`
- [fetchDashboardData flow](../processes/process-35-fetchdashboarddata-flow.md) — 27 steps from `e-hishabsathi-mobile/src/features/dashboard/data/dashboard.repository.ts::fetchDashboardData`
- [TaxScreen flow](../processes/process-12-taxscreen-flow.md) — 21 steps from `e-hishabsathi-mobile/src/features/tax/TaxScreen.tsx::TaxScreen`

## Connected Communities

| Community | Cross-edges |
|-----------|-------------|
| [. +3 dirs · SettingsScreen](../communities/12-3-dirs-settingsscreen.md) | 3 |
| [. +14 dirs](../communities/2-14-dirs.md) | 1 |
| [. +5 dirs · withAlpha](../communities/11-5-dirs-withalpha.md) | 1 |
| [ai/components +11 dirs](../communities/14-ai-components-11-dirs.md) | 1 |
| [database/edge +12 dirs](../communities/4-database-edge-12-dirs.md) | 1 |
| [shared/utils +2 dirs](../index.md) | 1 |

## How to Explore

```
get_communities with id: "community-73"
smart_context with task: "understand features/inventory +7 dirs"
find_usages with id: "e-hishabsathi-mobile/src/features/tax/TaxScreen.tsx::TaxScreen"
```
