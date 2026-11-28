---
title: . +14 dirs
community_id: community-97
symbols: 80
files: 15
---

# . +14 dirs

80 symbols across 15 files | 73% cohesion | Community `community-97`

## Files

| File | Symbols |
|------|---------|
| `` | clear, error, keys, match, replace, trim |
| `e-hishabsathi-mobile/src/database/edge/udaaroCustomers.ts` | database, db, existing, findOrCreateCustomer, input |
| `e-hishabsathi-mobile/src/database/helpers/settings.ts` | db, key, removeSetting |
| `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx` | Recognition, browserWindow, handleVoiceInput, recognition |
| `e-hishabsathi-mobile/src/features/auth/Login.tsx` | cause, cause, handleGuest, handleSignIn |
| `e-hishabsathi-mobile/src/features/business/businessType/BusinessTypeScreen.tsx` | handleContinue, onSuccess |
| `e-hishabsathi-mobile/src/features/business/onboarding/OnboardingScreen.tsx` | handleContinue, onSuccess, trimmedName |
| `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx` | fieldErrors, handleSubmitProduct, input, issue, key, onError, onSuccess, parsed, ... |
| `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx` | Recognition, browserWindow, handleSelectProduct, handleVoiceInput, recognition, selected |
| `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` | Recognition, browserWindow, field, fieldErrors, handleSaveSale, handleSelectProduct, handleUpdateProduct, handleVoiceInput, ... |
| `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx` | cause, closeConfirmation, error, handleDeleteAllData, handleLogout |
| `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx` | Recognition, browserWindow, fieldErrors, handleSubmit, handleVoiceInput, issue, key, parsed, ... |
| `e-hishabsathi-mobile/src/lib/hydration.ts` | isGuest, persistGuestSession |
| `e-hishabsathi-mobile/src/shared/components/ProductPicker/ProductPicker.tsx` | PickerProduct, ProductPickerProps |
| `e-hishabsathi-mobile/src/shared/utils/haptics.ts` | hapticError |

## Entry Points

- `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx::handleVoiceInput`
- `e-hishabsathi-mobile/src/features/auth/Login.tsx::handleSignIn`
- `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::handleVoiceInput`
- `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::handleSaveSale`
- `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx::handleLogout`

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
| [settings/pages +8 dirs](../communities/7-settings-pages-8-dirs.md) | 6 |
| [. +2 dirs · hapticDestructive](../index.md) | 4 |
| [database/edge +12 dirs](../communities/4-database-edge-12-dirs.md) | 3 |
| [database/helpers +2 dirs](../index.md) | 3 |
| [. +5 dirs · all](../communities/16-5-dirs-all.md) | 2 |
| [. +5 dirs · withAlpha](../communities/11-5-dirs-withalpha.md) | 2 |
| [database/edge +13 dirs](../communities/5-database-edge-13-dirs.md) | 2 |
| [. +3 dirs · SettingsScreen](../communities/12-3-dirs-settingsscreen.md) | 1 |
| [database/edge +9 dirs](../communities/9-database-edge-9-dirs.md) | 1 |
| [settings/pages +19 dirs](../communities/1-settings-pages-19-dirs.md) | 1 |

## How to Explore

```
get_communities with id: "community-97"
smart_context with task: "understand . +14 dirs"
find_usages with id: "e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx::handleVoiceInput"
```
