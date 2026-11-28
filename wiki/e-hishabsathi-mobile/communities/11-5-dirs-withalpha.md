---
title: . +5 dirs · withAlpha
community_id: community-52
symbols: 44
files: 6
---

# . +5 dirs · withAlpha

44 symbols across 6 files | 68% cohesion | Community `community-52`

## Files

| File | Symbols |
|------|---------|
| `` | entries, find, slice, split, toLowerCase |
| `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx` | handleProductChange, match, value |
| `e-hishabsathi-mobile/src/shared/components/Header/AppHeader.tsx` | AppHeader, AppHeaderColors, AppHeaderProps, accent, colors, createStyles, insets, isDark, ... |
| `e-hishabsathi-mobile/src/shared/components/ProductPicker/ProductPicker.tsx` | ProductPicker, focused, helperColor, matches, overStock, query, setFocused |
| `e-hishabsathi-mobile/src/shared/constants/shadows.ts` | alpha, blue, blue, clamped, color, digits, green, green, ... |
| `e-hishabsathi-mobile/src/shared/i18n.ts` | language, match, text, translate |

## Entry Points

- `e-hishabsathi-mobile/src/shared/components/ProductPicker/ProductPicker.tsx::ProductPicker`
- `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::handleProductChange`
- `e-hishabsathi-mobile/src/shared/components/Header/AppHeader.tsx::AppHeader`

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
| [. +14 dirs](../communities/2-14-dirs.md) | 5 |
| [database/edge +12 dirs](../communities/4-database-edge-12-dirs.md) | 3 |
| [. +1 dirs · isWebDatabaseLockError](../index.md) | 1 |
| [. +2 dirs · Dropdown](../communities/20-2-dirs-dropdown.md) | 1 |
| [. +5 dirs · AIOverlay](../communities/8-5-dirs-aioverlay.md) | 1 |
| [ai/components +11 dirs](../communities/14-ai-components-11-dirs.md) | 1 |
| [settings/pages +19 dirs](../communities/1-settings-pages-19-dirs.md) | 1 |

## How to Explore

```
get_communities with id: "community-52"
smart_context with task: "understand . +5 dirs · withAlpha"
find_usages with id: "e-hishabsathi-mobile/src/shared/components/ProductPicker/ProductPicker.tsx::ProductPicker"
```
