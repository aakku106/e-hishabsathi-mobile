---
name: gortex-3-dirs-settingsscreen
description: "Work in the . +3 dirs · SettingsScreen area — 44 symbols across 4 files (79% cohesion)"
---

# . +3 dirs · SettingsScreen

44 symbols | 4 files | 79% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/database/edge/udaaroCustomers.ts`
- `src/features/settings/SettingsScreen.tsx`
- `src/shared/utils/date.ts`

## Key Files

| File | Symbols |
|------|---------|
| `` | charAt, push, toFixed |
| `src/database/edge/udaaroCustomers.ts` | input, assignments, params, id, updateCustomer, ... |
| `src/features/settings/SettingsScreen.tsx` | tabSwipeEnabled, router, handleThemeChange, bytes, setHeaderHeight, ... |
| `src/shared/utils/date.ts` | from, i, lastWeekdayLabels, date, result, ... |

## Entry Points

- `src/features/settings/SettingsScreen.tsx::SettingsScreen`
- `src/database/edge/udaaroCustomers.ts::updateCustomer`

## Connected Communities

- **settings/pages +17 dirs** (4 cross-edges)
- **. +3 dirs · withAlpha** (2 cross-edges)
- **. +10 dirs** (2 cross-edges)
- **. +4 dirs · DashboardOverview** (1 cross-edges)
- **settings/pages +8 dirs** (1 cross-edges)
- **. +1 dirs · getDeviceTierInfo** (1 cross-edges)
- **database/edge +13 dirs** (1 cross-edges)
- **. +1 dirs · log** (1 cross-edges)
- **features/settings +11 dirs** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-6")
explore(operation:"context", task:"understand . +3 dirs · SettingsScreen", format:"gcx")
relations(operation:"usages", target:{symbol:"src/features/settings/SettingsScreen.tsx::SettingsScreen"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
