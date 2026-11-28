---
title: settings/pages +19 dirs
community_id: community-56
symbols: 261
files: 24
---

# settings/pages +19 dirs

261 symbols across 24 files | 85% cohesion | Community `community-56`

## Files

| File | Symbols |
|------|---------|
| `` | endsWith, reduce |
| `e-hishabsathi-mobile/src/features/dashboard/DashboardScreen.tsx` | DashboardScreen, colors, isDark |
| `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx` | DashboardOverview, Toggle, axisAmounts, barHeights, bars, bestTrend, chartFade, colors, ... |
| `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx` | PurchaseField, PurchaseScreen, SummaryMetric, aiVoiceEntry, colors, colors, colors, createEntry, ... |
| `e-hishabsathi-mobile/src/features/purchase/hooks/usePurchaseEntries.ts` | usePurchaseEntries |
| `e-hishabsathi-mobile/src/features/sales/SalesScreen.tsx` | SalesScreen |
| `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` | SalesEntryForm, aiVoiceEntry, colors, createSale, customer, emptyProduct, entries, errors, ... |
| `e-hishabsathi-mobile/src/features/sales/hooks/useSalesEntries.ts` | useSalesEntries |
| `e-hishabsathi-mobile/src/features/settings/components/SettingsToggleRow.tsx` | SettingsToggleRow, styles |
| `e-hishabsathi-mobile/src/features/settings/pages/BuyPage.tsx` | BuyPage, aiAssistant, aiVoiceEntry, colors, colors, createStyles, handleAiToggle, handleRecentToggle, ... |
| `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx` | DashboardPage, aiAssistant, colors, colors, createStyles, handleAiToggle, handleResetToDefault, handleResetToDefault, ... |
| `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx` | SalesPage, aiAssistant, aiVoiceEntry, colors, colors, createStyles, handleAiToggle, handleRecentToggle, ... |
| `e-hishabsathi-mobile/src/features/settings/pages/UdharoPage.tsx` | UdharoPage, aiAssistant, aiVoiceEntry, colors, colors, createStyles, handleAiToggle, handleRecentToggle, ... |
| `e-hishabsathi-mobile/src/features/udharo/UdharoScreen.tsx` | UdharoScreen, colors, headerHeight, isDark, setHeaderHeight, t |
| `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx` | UdharoEntryForm, aiVoiceEntry, amount, colors, createEntry, dueDate, errors, handleSubmit, ... |
| `e-hishabsathi-mobile/src/features/udharo/hooks/useUdharoEntries.ts` | useUdharoEntries |
| `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` | useTheme |
| `e-hishabsathi-mobile/src/shared/components/Button/PrimaryButton.tsx` | PrimaryButton, PrimaryButtonProps |
| `e-hishabsathi-mobile/src/shared/components/Input/LabledInput.tsx` | LabeledInput, LabeledInputProps |
| `e-hishabsathi-mobile/src/shared/constants/colors.ts` | PageColors, T, colors, getThemedColors, isDark |
| `e-hishabsathi-mobile/src/shared/i18n.ts` | language, t, text, useCopy |
| `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` | useDeviceTier |
| `e-hishabsathi-mobile/src/shared/utils/dialogs.ts` | confirmAction |
| `e-hishabsathi-mobile/src/store/settings.store.ts` | useSettingsStore |

## Entry Points

- `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx::DashboardOverview`
- `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::SalesEntryForm`
- `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::PurchaseScreen`
- `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx::UdharoEntryForm`
- `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx::SalesPage`

## Execution Flows

- [InventoryScreen flow](../processes/process-0-inventoryscreen-flow.md) — 77 steps from `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx::InventoryScreen`
- [SalesEntryForm flow](../processes/process-2-salesentryform-flow.md) — 73 steps from `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::SalesEntryForm`
- [SettingsScreen flow](../processes/process-22-settingsscreen-flow.md) — 59 steps from `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx::SettingsScreen`
- [PurchaseScreen flow](../processes/process-3-purchasescreen-flow.md) — 51 steps from `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::PurchaseScreen`
- [DashboardOverview flow](../processes/process-1-dashboardoverview-flow.md) — 50 steps from `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx::DashboardOverview`
- [AIOverlay flow](../processes/process-4-aioverlay-flow.md) — 43 steps from `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx::AIOverlay`
- [UdharoEntryForm flow](../processes/process-6-udharoentryform-flow.md) — 42 steps from `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx::UdharoEntryForm`
- [CustomTabBar flow](../processes/process-20-customtabbar-flow.md) — 31 steps from `e-hishabsathi-mobile/src/shared/components/TabBar/CustomTabBar.tsx::CustomTabBar`
- [AccountScreen flow](../processes/process-5-accountscreen-flow.md) — 30 steps from `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx::AccountScreen`
- [Dropdown flow](../processes/process-21-dropdown-flow.md) — 28 steps from `e-hishabsathi-mobile/src/shared/components/DatePicker/DropDown.tsx::Dropdown`

## Connected Communities

| Community | Cross-edges |
|-----------|-------------|
| [database/edge +12 dirs](../communities/4-database-edge-12-dirs.md) | 17 |
| [ai/components +11 dirs](../communities/14-ai-components-11-dirs.md) | 8 |
| [features/inventory +7 dirs](../communities/15-features-inventory-7-dirs.md) | 8 |
| [. +14 dirs](../communities/2-14-dirs.md) | 7 |
| [settings/pages +8 dirs](../communities/7-settings-pages-8-dirs.md) | 4 |
| [. +5 dirs · AIOverlay](../communities/8-5-dirs-aioverlay.md) | 3 |
| [. +5 dirs · all](../communities/16-5-dirs-all.md) | 3 |
| [. +5 dirs · withAlpha](../communities/11-5-dirs-withalpha.md) | 3 |
| [dashboard/hooks +2 dirs](../communities/19-dashboard-hooks-2-dirs.md) | 3 |
| [. +2 dirs · Dropdown](../communities/20-2-dirs-dropdown.md) | 2 |
| [sales/components](../index.md) | 1 |
| [settings/components +1 dirs](../index.md) | 1 |
| [shared/utils +2 dirs](../index.md) | 1 |

## How to Explore

```
get_communities with id: "community-56"
smart_context with task: "understand settings/pages +19 dirs"
find_usages with id: "e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx::DashboardOverview"
```
