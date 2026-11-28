---
name: gortex-6-dirs-trim
description: "Work in the . +6 dirs · trim area — 38 symbols across 7 files (63% cohesion)"
---

# . +6 dirs · trim

38 symbols | 7 files | 63% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/features/ai/components/AIOverlay.tsx`
- `src/features/auth/Login.tsx`
- `src/features/business/onboarding/OnboardingScreen.tsx`
- `src/features/purchase/PurchaseScreen.tsx`
- `src/features/sales/components/SalesEntryForm.tsx`
- `src/shared/components/ProductPicker/ProductPicker.tsx`

## Key Files

| File | Symbols |
|------|---------|
| `` | focus, trim, keys, error |
| `src/features/ai/components/AIOverlay.tsx` | normalizedQuestion, appendAnswerError, asksAboutPurchases, trimmedQuestion, asksAboutSales, ... |
| `src/features/auth/Login.tsx` | cause, handleSignIn |
| `src/features/business/onboarding/OnboardingScreen.tsx` | trimmedName, handleContinue |
| `src/features/purchase/PurchaseScreen.tsx` | selected, handleSelectProduct |
| `src/features/sales/components/SalesEntryForm.tsx` | product, handleSelectProduct, issue, id, fieldErrors, ... |
| `src/shared/components/ProductPicker/ProductPicker.tsx` | PickerProduct, ProductPickerProps |

## Entry Points

- `src/features/auth/Login.tsx::handleSignIn`
- `src/features/sales/components/SalesEntryForm.tsx::handleSaveSale`
- `src/features/business/onboarding/OnboardingScreen.tsx::handleContinue`
- `src/features/purchase/PurchaseScreen.tsx::handleSelectProduct`

## Connected Communities

- **. +7 dirs** (5 cross-edges)
- **database/helpers +3 dirs** (3 cross-edges)
- **. +4 dirs · DashboardOverview** (2 cross-edges)
- **settings/pages +8 dirs** (1 cross-edges)
- **. +3 dirs · SettingsScreen** (1 cross-edges)
- **. +6 dirs · InventoryScreen** (1 cross-edges)
- **. +10 dirs** (1 cross-edges)
- **settings/pages +17 dirs** (1 cross-edges)
- **. +3 dirs · withAlpha** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-14")
explore(operation:"context", task:"understand . +6 dirs · trim", format:"gcx")
relations(operation:"usages", target:{symbol:"src/features/auth/Login.tsx::handleSignIn"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
