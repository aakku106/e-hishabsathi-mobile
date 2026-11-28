---
name: gortex-settings-pages-17-dirs
description: "Work in the settings/pages +17 dirs area — 225 symbols across 22 files (83% cohesion)"
---

# settings/pages +17 dirs

225 symbols | 22 files | 83% cohesion

## When to Use

Use this skill when working on files in:
- `src/features/dashboard/DashboardScreen.tsx`
- `src/features/purchase/PurchaseScreen.tsx`
- `src/features/purchase/hooks/usePurchaseEntries.ts`
- `src/features/sales/SalesScreen.tsx`
- `src/features/sales/components/SalesEntryForm.tsx`
- `src/features/sales/hooks/useSalesEntries.ts`
- `src/features/settings/components/SettingsToggleRow.tsx`
- `src/features/settings/pages/BuyPage.tsx`
- `src/features/settings/pages/DashboardPage.tsx`
- `src/features/settings/pages/SalesPage.tsx`
- `src/features/settings/pages/UdharoPage.tsx`
- `src/features/udharo/UdharoScreen.tsx`
- `src/features/udharo/components/UdharoEntryForm.tsx`
- `src/features/udharo/hooks/useUdharoEntries.ts`
- `src/providers/ThemeProvider.tsx`
- `src/shared/components/Button/PrimaryButton.tsx`
- `src/shared/components/Input/LabledInput.tsx`
- `src/shared/constants/colors.ts`
- `src/shared/i18n.ts`
- `src/shared/utils/deviceTier.ts`
- `src/shared/utils/dialogs.ts`
- `src/store/settings.store.ts`

## Key Files

| File | Symbols |
|------|---------|
| `src/features/dashboard/DashboardScreen.tsx` | DashboardScreen, colors, isDark |
| `src/features/purchase/PurchaseScreen.tsx` | price, entries, t, setStock, setErrors, ... |
| `src/features/purchase/hooks/usePurchaseEntries.ts` | usePurchaseEntries, useCreatePurchaseEntry, queryClient |
| `src/features/sales/SalesScreen.tsx` | SalesScreen |
| `src/features/sales/components/SalesEntryForm.tsx` | customer, handleExtraDetailSelect, products, insets, language, ... |
| `src/features/sales/hooks/useSalesEntries.ts` | queryClient, useSalesEntries, useCreateSalesBatch |
| `src/features/settings/components/SettingsToggleRow.tsx` | SettingsToggleRow, styles |
| `src/features/settings/pages/BuyPage.tsx` | handleAiToggle, recent, setRecent, isDark, showSaveError, ... |
| `src/features/settings/pages/DashboardPage.tsx` | DashboardPage, handleResetToDefault, t, colors, colors, ... |
| `src/features/settings/pages/SalesPage.tsx` | t, SalesPage, colors, colors, handleStrictInventoryChange, ... |
| `src/features/settings/pages/UdharoPage.tsx` | aiAssistant, aiVoiceEntry, setAiVoiceEntry, handleResetToDefault, handleVoiceEntryToggle, ... |
| `src/features/udharo/UdharoScreen.tsx` | UdharoScreen, colors, isDark, setHeaderHeight, t, ... |
| `src/features/udharo/components/UdharoEntryForm.tsx` | isLoading, showMore, udharoEntries, setName, isListening, ... |
| `src/features/udharo/hooks/useUdharoEntries.ts` | useCreateUdharoEntry, useUdharoEntries, queryClient |
| `src/providers/ThemeProvider.tsx` | useTheme |
| `src/shared/components/Button/PrimaryButton.tsx` | PrimaryButton, PrimaryButtonProps |
| `src/shared/components/Input/LabledInput.tsx` | LabeledInputProps, LabeledInput |
| `src/shared/constants/colors.ts` | isDark, getThemedColors, PageColors, colors, T |
| `src/shared/i18n.ts` | useCopy, text, t, language |
| `src/shared/utils/deviceTier.ts` | useDeviceTier |
| `src/shared/utils/dialogs.ts` | confirmAction |
| `src/store/settings.store.ts` | useSettingsStore |

## Entry Points

- `src/features/sales/components/SalesEntryForm.tsx::SalesEntryForm`
- `src/features/purchase/PurchaseScreen.tsx::PurchaseScreen`
- `src/features/udharo/components/UdharoEntryForm.tsx::UdharoEntryForm`
- `src/features/settings/pages/SalesPage.tsx::SalesPage`
- `src/features/settings/pages/BuyPage.tsx::BuyPage`

## Connected Communities

- **. +4 dirs · DashboardOverview** (6 cross-edges)
- **features/settings +11 dirs** (6 cross-edges)
- **. +7 dirs** (6 cross-edges)
- **features/inventory +7 dirs** (6 cross-edges)
- **settings/pages +8 dirs** (4 cross-edges)
- **. +5 dirs · AIOverlay** (3 cross-edges)
- **inventory/hooks +1 dirs** (2 cross-edges)
- **. +2 dirs · Dropdown** (2 cross-edges)
- **. +6 dirs · trim** (1 cross-edges)
- **. +3 dirs · withAlpha** (1 cross-edges)
- **sales/components** (1 cross-edges)
- **settings/components +1 dirs** (1 cross-edges)
- **. +2 dirs · handleSubmit** (1 cross-edges)
- **. +2 dirs · translate** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-68")
explore(operation:"context", task:"understand settings/pages +17 dirs", format:"gcx")
relations(operation:"usages", target:{symbol:"src/features/sales/components/SalesEntryForm.tsx::SalesEntryForm"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
