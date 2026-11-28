---
title: . +3 dirs · SettingsScreen
community_id: community-92
symbols: 44
files: 4
---

# . +3 dirs · SettingsScreen

44 symbols across 4 files | 79% cohesion | Community `community-92`

## Files

| File | Symbols |
|------|---------|
| `` | charAt, push, toFixed |
| `e-hishabsathi-mobile/src/database/edge/udaaroCustomers.ts` | assignments, db, id, input, params, updateCustomer |
| `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx` | SettingsLink, SettingsScreen, business, bytes, colors, copy, deviceInfo, formatMemory, ... |
| `e-hishabsathi-mobile/src/shared/utils/date.ts` | date, days, from, i, lastWeekdayLabels, result |

## Entry Points

- `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx::SettingsScreen`
- `e-hishabsathi-mobile/src/database/edge/udaaroCustomers.ts::updateCustomer`

## Execution Flows

- [InventoryScreen flow](../processes/process-0-inventoryscreen-flow.md) — 77 steps from `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx::InventoryScreen`
- [SalesEntryForm flow](../processes/process-2-salesentryform-flow.md) — 73 steps from `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::SalesEntryForm`
- [SettingsScreen flow](../processes/process-22-settingsscreen-flow.md) — 59 steps from `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx::SettingsScreen`
- [PurchaseScreen flow](../processes/process-3-purchasescreen-flow.md) — 51 steps from `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::PurchaseScreen`
- [DashboardOverview flow](../processes/process-1-dashboardoverview-flow.md) — 50 steps from `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx::DashboardOverview`
- [UdharoEntryForm flow](../processes/process-6-udharoentryform-flow.md) — 42 steps from `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx::UdharoEntryForm`
- [CustomTabBar flow](../processes/process-20-customtabbar-flow.md) — 31 steps from `e-hishabsathi-mobile/src/shared/components/TabBar/CustomTabBar.tsx::CustomTabBar`
- [Dropdown flow](../processes/process-21-dropdown-flow.md) — 28 steps from `e-hishabsathi-mobile/src/shared/components/DatePicker/DropDown.tsx::Dropdown`
- [AIAssistant flow](../processes/process-25-aiassistant-flow.md) — 27 steps from `e-hishabsathi-mobile/src/features/ai/components/AIAssistant.tsx::AIAssistant`
- [fetchDashboardData flow](../processes/process-35-fetchdashboarddata-flow.md) — 27 steps from `e-hishabsathi-mobile/src/features/dashboard/data/dashboard.repository.ts::fetchDashboardData`

## Connected Communities

| Community | Cross-edges |
|-----------|-------------|
| [settings/pages +19 dirs](../communities/1-settings-pages-19-dirs.md) | 4 |
| [. +5 dirs · withAlpha](../communities/11-5-dirs-withalpha.md) | 2 |
| [. +1 dirs · getDeviceTierInfo](../index.md) | 1 |
| [. +1 dirs · log](../index.md) | 1 |
| [. +14 dirs](../communities/2-14-dirs.md) | 1 |
| [ai/components +11 dirs](../communities/14-ai-components-11-dirs.md) | 1 |
| [app/(auth) +8 dirs](../communities/3-app-auth-8-dirs.md) | 1 |
| [database/edge +12 dirs](../communities/4-database-edge-12-dirs.md) | 1 |
| [database/edge +13 dirs](../communities/5-database-edge-13-dirs.md) | 1 |
| [settings/pages +8 dirs](../communities/7-settings-pages-8-dirs.md) | 1 |

## How to Explore

```
get_communities with id: "community-92"
smart_context with task: "understand . +3 dirs · SettingsScreen"
find_usages with id: "e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx::SettingsScreen"
```
