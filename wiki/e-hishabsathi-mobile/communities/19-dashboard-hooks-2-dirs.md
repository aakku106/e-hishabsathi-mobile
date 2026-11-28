---
title: dashboard/hooks +2 dirs
community_id: community-55
symbols: 28
files: 3
---

# dashboard/hooks +2 dirs

28 symbols across 3 files | 80% cohesion | Community `community-55`

## Files

| File | Symbols |
|------|---------|
| `e-hishabsathi-mobile/src/features/dashboard/hooks/useDashboardData.ts` | databaseError, databaseReady, db, error, period, query, ready, useDashboardData |
| `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` | databaseError, databaseError, databaseReady, databaseReady, db, db, db, error, ... |
| `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts` | SQLiteContextValue, useSQLite |

## Execution Flows

- [InventoryScreen flow](../processes/process-0-inventoryscreen-flow.md) — 77 steps from `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx::InventoryScreen`
- [SalesEntryForm flow](../processes/process-2-salesentryform-flow.md) — 73 steps from `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::SalesEntryForm`
- [PurchaseScreen flow](../processes/process-3-purchasescreen-flow.md) — 51 steps from `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::PurchaseScreen`
- [DashboardOverview flow](../processes/process-1-dashboardoverview-flow.md) — 50 steps from `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx::DashboardOverview`
- [AIOverlay flow](../processes/process-4-aioverlay-flow.md) — 43 steps from `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx::AIOverlay`

## Connected Communities

| Community | Cross-edges |
|-----------|-------------|
| [database/edge +12 dirs](../communities/4-database-edge-12-dirs.md) | 1 |

## How to Explore

```
get_communities with id: "community-55"
smart_context with task: "understand dashboard/hooks +2 dirs"
```
