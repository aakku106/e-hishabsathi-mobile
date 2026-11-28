---
name: gortex-7-dirs
description: "Work in the . +7 dirs area — 38 symbols across 8 files (71% cohesion)"
---

# . +7 dirs

38 symbols | 8 files | 71% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/features/ai/components/AIOverlay.tsx`
- `src/features/business/businessType/BusinessTypeScreen.tsx`
- `src/features/inventory/InventoryScreen.tsx`
- `src/features/purchase/PurchaseScreen.tsx`
- `src/features/sales/components/SalesEntryForm.tsx`
- `src/features/udharo/components/UdharoEntryForm.tsx`
- `src/shared/utils/haptics.ts`

## Key Files

| File | Symbols |
|------|---------|
| `` | match |
| `src/features/ai/components/AIOverlay.tsx` | handleVoiceInput, recognition, Recognition, browserWindow |
| `src/features/business/businessType/BusinessTypeScreen.tsx` | handleContinue |
| `src/features/inventory/InventoryScreen.tsx` | onSuccess, input, parsed, fieldErrors, key, ... |
| `src/features/purchase/PurchaseScreen.tsx` | recognition, browserWindow, handleVoiceInput, Recognition |
| `src/features/sales/components/SalesEntryForm.tsx` | field, recognition, handleVoiceInput, value, id, ... |
| `src/features/udharo/components/UdharoEntryForm.tsx` | fieldErrors, browserWindow, key, issue, Recognition, ... |
| `src/shared/utils/haptics.ts` | hapticError |

## Entry Points

- `src/features/udharo/components/UdharoEntryForm.tsx::handleVoiceInput`
- `src/features/purchase/PurchaseScreen.tsx::handleVoiceInput`
- `src/features/ai/components/AIOverlay.tsx::handleVoiceInput`
- `src/features/inventory/InventoryScreen.tsx::handleSubmitProduct`
- `src/features/sales/components/SalesEntryForm.tsx::handleVoiceInput`

## Connected Communities

- **. +6 dirs · trim** (4 cross-edges)
- **. +4 dirs · hapticDestructive** (2 cross-edges)
- **settings/pages +8 dirs** (1 cross-edges)
- **. +10 dirs** (1 cross-edges)
- **. +2 dirs · translate** (1 cross-edges)
- **. +4 dirs · DashboardOverview** (1 cross-edges)
- **. +3 dirs · withAlpha** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-48")
explore(operation:"context", task:"understand . +7 dirs", format:"gcx")
relations(operation:"usages", target:{symbol:"src/features/udharo/components/UdharoEntryForm.tsx::handleVoiceInput"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
