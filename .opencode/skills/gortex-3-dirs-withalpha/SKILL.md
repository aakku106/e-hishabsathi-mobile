---
name: gortex-3-dirs-withalpha
description: "Work in the . +3 dirs · withAlpha area — 35 symbols across 4 files (67% cohesion)"
---

# . +3 dirs · withAlpha

35 symbols | 4 files | 67% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/shared/components/Header/AppHeader.tsx`
- `src/shared/components/ProductPicker/ProductPicker.tsx`
- `src/shared/constants/shadows.ts`

## Key Files

| File | Symbols |
|------|---------|
| `` | toLowerCase, slice, split |
| `src/shared/components/Header/AppHeader.tsx` | colors, textPrimary, createStyles, AppHeader, isDark, ... |
| `src/shared/components/ProductPicker/ProductPicker.tsx` | helperColor, overStock, matches, focused, setFocused, ... |
| `src/shared/constants/shadows.ts` | clamped, value, rgb, digits, withAlpha, ... |

## Entry Points

- `src/shared/components/ProductPicker/ProductPicker.tsx::ProductPicker`
- `src/shared/components/Header/AppHeader.tsx::AppHeader`

## Connected Communities

- **. +4 dirs · DashboardOverview** (3 cross-edges)
- **. +6 dirs · trim** (2 cross-edges)
- **. +7 dirs** (2 cross-edges)
- **. +2 dirs · Dropdown** (1 cross-edges)
- **settings/pages +17 dirs** (1 cross-edges)
- **features/settings +11 dirs** (1 cross-edges)
- **. +1 dirs · isWebDatabaseLockError** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-64")
explore(operation:"context", task:"understand . +3 dirs · withAlpha", format:"gcx")
relations(operation:"usages", target:{symbol:"src/shared/components/ProductPicker/ProductPicker.tsx::ProductPicker"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
