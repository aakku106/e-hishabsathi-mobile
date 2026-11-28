---
title: settings/pages +8 dirs
community_id: community-39
symbols: 69
files: 13
---

# settings/pages +8 dirs

69 symbols across 13 files | 84% cohesion | Community `community-39`

## Files

| File | Symbols |
|------|---------|
| `` | every |
| `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx` | onSuccess, onSuccess |
| `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx` | onSuccess |
| `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx` | enabled, handleLanguageChange, handleTabSwipeChange, handleThemeChange, mode, nextLanguage, saved, saved, ... |
| `e-hishabsathi-mobile/src/features/settings/pages/BuyPage.tsx` | enabled, enabled, enabled, handleAiToggle, handleRecentToggle, handleVoiceEntryToggle, onConfirm, results, ... |
| `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx` | enabled, handleAiToggle, onConfirm, saved, saved |
| `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx` | enabled, enabled, enabled, enabled, handleAiToggle, handleRecentToggle, handleStrictInventoryChange, handleVoiceEntryToggle, ... |
| `e-hishabsathi-mobile/src/features/settings/pages/UdharoPage.tsx` | enabled, enabled, enabled, handleAiToggle, handleRecentToggle, handleVoiceEntryToggle, onConfirm, results, ... |
| `e-hishabsathi-mobile/src/features/settings/utils/persistSetting.ts` | T, error, persistSetting |
| `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx` | onSuccess |
| `e-hishabsathi-mobile/src/shared/components/TabBar/CustomTabBar.tsx` | event, onPress |
| `e-hishabsathi-mobile/src/shared/utils/dialogs.ts` | message, notify, title |
| `e-hishabsathi-mobile/src/shared/utils/haptics.ts` | hapticSelection, hapticSuccess |

## Entry Points

- `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx::onConfirm@103`
- `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx::handleAiToggle`

## Execution Flows

- [InventoryScreen flow](../processes/process-0-inventoryscreen-flow.md) — 77 steps from `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx::InventoryScreen`
- [SettingsScreen flow](../processes/process-22-settingsscreen-flow.md) — 59 steps from `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx::SettingsScreen`
- [onConfirm flow](../processes/process-47-onconfirm-flow.md) — 22 steps from `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx::onConfirm@103`
- [logout handling](../processes/process-11-logout-handling.md) — 20 steps from `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx::handleLogout`
- [signIn handling](../processes/process-8-signin-handling.md) — 19 steps from `e-hishabsathi-mobile/src/features/auth/Login.tsx::handleSignIn`
- [aiToggle handling](../processes/process-49-aitoggle-handling.md) — 19 steps from `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx::handleAiToggle`
- [guest handling](../processes/process-16-guest-handling.md) — 17 steps from `e-hishabsathi-mobile/src/features/auth/Login.tsx::handleGuest`
- [BusinessTypeScreen flow](../processes/process-32-businesstypescreen-flow.md) — 16 steps from `e-hishabsathi-mobile/src/features/business/businessType/BusinessTypeScreen.tsx::BusinessTypeScreen`
- [resetToDefault handling](../processes/process-40-resettodefault-handling.md) — 16 steps from `e-hishabsathi-mobile/src/features/settings/pages/BuyPage.tsx::handleResetToDefault`
- [resetToDefault handling](../processes/process-41-resettodefault-handling.md) — 16 steps from `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx::handleResetToDefault`

## Connected Communities

| Community | Cross-edges |
|-----------|-------------|
| [. +14 dirs](../communities/2-14-dirs.md) | 7 |
| [settings/pages +19 dirs](../communities/1-settings-pages-19-dirs.md) | 5 |
| [. +2 dirs · hapticDestructive](../index.md) | 4 |
| [. +5 dirs · all](../communities/16-5-dirs-all.md) | 3 |

## How to Explore

```
get_communities with id: "community-39"
smart_context with task: "understand settings/pages +8 dirs"
find_usages with id: "e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx::onConfirm@103"
```
