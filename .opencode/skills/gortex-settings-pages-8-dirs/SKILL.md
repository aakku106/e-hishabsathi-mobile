---
name: gortex-settings-pages-8-dirs
description: "Work in the settings/pages +8 dirs area — 69 symbols across 13 files (84% cohesion)"
---

# settings/pages +8 dirs

69 symbols | 13 files | 84% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/features/inventory/InventoryScreen.tsx`
- `src/features/purchase/PurchaseScreen.tsx`
- `src/features/settings/SettingsScreen.tsx`
- `src/features/settings/pages/BuyPage.tsx`
- `src/features/settings/pages/DashboardPage.tsx`
- `src/features/settings/pages/SalesPage.tsx`
- `src/features/settings/pages/UdharoPage.tsx`
- `src/features/settings/utils/persistSetting.ts`
- `src/features/udharo/components/UdharoEntryForm.tsx`
- `src/shared/components/TabBar/CustomTabBar.tsx`
- `src/shared/utils/dialogs.ts`
- `src/shared/utils/haptics.ts`

## Key Files

| File | Symbols |
|------|---------|
| `` | every |
| `src/features/inventory/InventoryScreen.tsx` | onSuccess, onSuccess |
| `src/features/purchase/PurchaseScreen.tsx` | onSuccess |
| `src/features/settings/SettingsScreen.tsx` | handleLanguageChange, enabled, handleTabSwipeChange, showSaveError, saved, ... |
| `src/features/settings/pages/BuyPage.tsx` | enabled, results, saved, enabled, onConfirm, ... |
| `src/features/settings/pages/DashboardPage.tsx` | saved, handleAiToggle, enabled, onConfirm, saved |
| `src/features/settings/pages/SalesPage.tsx` | handleRecentToggle, saved, showSaveError, enabled, results, ... |
| `src/features/settings/pages/UdharoPage.tsx` | handleVoiceEntryToggle, enabled, results, saved, saved, ... |
| `src/features/settings/utils/persistSetting.ts` | persistSetting, error, T |
| `src/features/udharo/components/UdharoEntryForm.tsx` | onSuccess |
| `src/shared/components/TabBar/CustomTabBar.tsx` | onPress, event |
| `src/shared/utils/dialogs.ts` | notify, title, message |
| `src/shared/utils/haptics.ts` | hapticSuccess, hapticSelection |

## Entry Points

- `src/features/settings/pages/SalesPage.tsx::onConfirm@103`
- `src/features/settings/pages/DashboardPage.tsx::handleAiToggle`

## Connected Communities

- **. +7 dirs** (6 cross-edges)
- **settings/pages +17 dirs** (5 cross-edges)
- **. +4 dirs · hapticDestructive** (4 cross-edges)
- **. +6 dirs · InventoryScreen** (3 cross-edges)
- **. +6 dirs · trim** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-47")
explore(operation:"context", task:"understand settings/pages +8 dirs", format:"gcx")
relations(operation:"usages", target:{symbol:"src/features/settings/pages/SalesPage.tsx::onConfirm@103"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
