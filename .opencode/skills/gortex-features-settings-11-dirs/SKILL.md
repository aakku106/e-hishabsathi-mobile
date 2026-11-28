---
name: gortex-features-settings-11-dirs
description: "Work in the features/settings +11 dirs area — 43 symbols across 13 files (80% cohesion)"
---

# features/settings +11 dirs

43 symbols | 13 files | 80% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/features/ai/components/AIAssistant.tsx`
- `src/features/dashboard/components/DashboardOverview.tsx`
- `src/features/inventory/InventoryScreen.tsx`
- `src/features/purchase/PurchaseScreen.tsx`
- `src/features/sales/components/SalesEntryForm.tsx`
- `src/features/settings/AccountScreen.tsx`
- `src/features/settings/SettingsScreen.tsx`
- `src/features/settings/components/SettingsToggleRow.tsx`
- `src/features/udharo/components/UdharoEntryForm.tsx`
- `src/shared/components/TabBar/CustomTabBar.tsx`
- `src/shared/constants/shadows.ts`
- `src/shared/utils/deviceTier.ts`

## Key Files

| File | Symbols |
|------|---------|
| `` | create |
| `src/features/ai/components/AIAssistant.tsx` | tier, createStyles |
| `src/features/dashboard/components/DashboardOverview.tsx` | colors, progress, isDark, colors, tier, ... |
| `src/features/inventory/InventoryScreen.tsx` | isDark, colors, tier, createStyles |
| `src/features/purchase/PurchaseScreen.tsx` | tier, createStyles, colors |
| `src/features/sales/components/SalesEntryForm.tsx` | createStyles, tier, colors |
| `src/features/settings/AccountScreen.tsx` | colors, createStyles |
| `src/features/settings/SettingsScreen.tsx` | createStyles, colors, tier |
| `src/features/settings/components/SettingsToggleRow.tsx` | colors, createStyles |
| `src/features/udharo/components/UdharoEntryForm.tsx` | createStyles, tier, colors |
| `src/shared/components/TabBar/CustomTabBar.tsx` | isDark, createStyles |
| `src/shared/constants/shadows.ts` | BoxShadowOptions, tier, options, boxShadow, layers, ... |
| `src/shared/utils/deviceTier.ts` | DeviceTier |

## Connected Communities

- **settings/pages +17 dirs** (3 cross-edges)
- **. +3 dirs · SettingsScreen** (1 cross-edges)
- **. +3 dirs · withAlpha** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-63")
explore(operation:"context", task:"understand features/settings +11 dirs", format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
