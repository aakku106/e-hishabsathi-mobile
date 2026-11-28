---
title: database/edge +12 dirs
community_id: community-3
symbols: 74
files: 17
---

# database/edge +12 dirs

74 symbols across 17 files | 69% cohesion | Community `community-3`

## Files

| File | Symbols |
|------|---------|
| `` | flatMap, get, map |
| `e-hishabsathi-mobile/src/database/edge/backupLog.ts` | db, fetchBackupLogs, rows |
| `e-hishabsathi-mobile/src/database/edge/syncQueue.ts` | db, fetchQueueEntries, rows, status |
| `e-hishabsathi-mobile/src/database/edge/types.ts` | BackupStatus, LocalSyncQueueEntry, LocalUdaaroBackupLog, LocalUdaaroCustomer, SyncStatus |
| `e-hishabsathi-mobile/src/database/edge/udaaroCustomers.ts` | db, db, fetchCustomerById, fetchCustomers, id, row, rows |
| `e-hishabsathi-mobile/src/database/helpers/index.ts` | T, T, camelKey, key, mapCamelCase, mapRowsToCamelCase, mapped, row, ... |
| `e-hishabsathi-mobile/src/features/dashboard/data/dashboard.repository.ts` | DashboardPeriod, bars, db, fetchDashboardData, incomeBars, maxBarAmount, maxTrendAmount, monthTrend, ... |
| `e-hishabsathi-mobile/src/features/dashboard/hooks/useDashboardData.ts` | DashboardData, query.queryFn |
| `e-hishabsathi-mobile/src/features/dashboard/types.ts` | DashboardBar, DashboardStat, DashboardTrendPoint |
| `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx` | PurchaseEntryRowProps |
| `e-hishabsathi-mobile/src/features/purchase/data/purchase.repository.ts` | db, fetchPurchaseEntries, rows |
| `e-hishabsathi-mobile/src/features/purchase/types.ts` | PurchaseEntry |
| `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` | SalesEntryRowProps |
| `e-hishabsathi-mobile/src/features/sales/data/sales.repository.ts` | db, fetchSalesEntries, rows |
| `e-hishabsathi-mobile/src/features/sales/types.ts` | SalesEntry |
| `e-hishabsathi-mobile/src/features/udharo/data/udharo.repository.ts` | db, fetchUdharoEntries, rows, toStatus, value |
| `e-hishabsathi-mobile/src/features/udharo/types.ts` | UdharoEntry, UdharoStatus |

## Entry Points

- `e-hishabsathi-mobile/src/features/dashboard/data/dashboard.repository.ts::fetchDashboardData`

## Execution Flows

- [InventoryScreen flow](../processes/process-0-inventoryscreen-flow.md) — 77 steps from `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx::InventoryScreen`
- [SalesEntryForm flow](../processes/process-2-salesentryform-flow.md) — 73 steps from `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::SalesEntryForm`
- [SettingsScreen flow](../processes/process-22-settingsscreen-flow.md) — 59 steps from `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx::SettingsScreen`
- [PurchaseScreen flow](../processes/process-3-purchasescreen-flow.md) — 51 steps from `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::PurchaseScreen`
- [DashboardOverview flow](../processes/process-1-dashboardoverview-flow.md) — 50 steps from `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx::DashboardOverview`
- [AIOverlay flow](../processes/process-4-aioverlay-flow.md) — 43 steps from `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx::AIOverlay`
- [UdharoEntryForm flow](../processes/process-6-udharoentryform-flow.md) — 42 steps from `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx::UdharoEntryForm`
- [CustomTabBar flow](../processes/process-20-customtabbar-flow.md) — 31 steps from `e-hishabsathi-mobile/src/shared/components/TabBar/CustomTabBar.tsx::CustomTabBar`
- [Dropdown flow](../processes/process-21-dropdown-flow.md) — 28 steps from `e-hishabsathi-mobile/src/shared/components/DatePicker/DropDown.tsx::Dropdown`
- [AIAssistant flow](../processes/process-25-aiassistant-flow.md) — 27 steps from `e-hishabsathi-mobile/src/features/ai/components/AIAssistant.tsx::AIAssistant`

## Connected Communities

| Community | Cross-edges |
|-----------|-------------|
| [database/edge +13 dirs](../communities/5-database-edge-13-dirs.md) | 8 |
| [features/inventory +7 dirs](../communities/15-features-inventory-7-dirs.md) | 4 |
| [. +5 dirs · withAlpha](../communities/11-5-dirs-withalpha.md) | 2 |
| [features/tax +3 dirs](../index.md) | 2 |
| [. +1 dirs · log](../index.md) | 1 |
| [. +14 dirs](../communities/2-14-dirs.md) | 1 |
| [. +3 dirs · SettingsScreen](../communities/12-3-dirs-settingsscreen.md) | 1 |
| [shared/utils · lastMonths](../index.md) | 1 |

## How to Explore

```
get_communities with id: "community-3"
smart_context with task: "understand database/edge +12 dirs"
find_usages with id: "e-hishabsathi-mobile/src/features/dashboard/data/dashboard.repository.ts::fetchDashboardData"
```
