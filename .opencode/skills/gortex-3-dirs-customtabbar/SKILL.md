---
name: gortex-3-dirs-customtabbar
description: "Work in the . +3 dirs · CustomTabBar area — 29 symbols across 4 files (83% cohesion)"
---

# . +3 dirs · CustomTabBar

29 symbols | 4 files | 83% cohesion

## When to Use

Use this skill when working on files in:
- `external-call::stdlib:react`
- `src/app/_layout.tsx`
- `src/providers/SQLiteProvider.tsx`
- `src/shared/components/TabBar/CustomTabBar.tsx`

## Key Files

| File | Symbols |
|------|---------|
| `external-call::stdlib:react` | react |
| `src/app/_layout.tsx` | ready, StoreHydration |
| `src/providers/SQLiteProvider.tsx` | error, useSQLite, ready, db |
| `src/shared/components/TabBar/CustomTabBar.tsx` | hasPositioned, tier, routeCount, CustomTabBar, tabsRow, ... |

## Entry Points

- `src/shared/components/TabBar/CustomTabBar.tsx::CustomTabBar`

## Connected Communities

- **settings/pages +17 dirs** (4 cross-edges)
- **database/helpers +4 dirs** (1 cross-edges)
- **. +4 dirs · DashboardOverview** (1 cross-edges)
- **features/settings +11 dirs** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-57")
explore(operation:"context", task:"understand . +3 dirs · CustomTabBar", format:"gcx")
relations(operation:"usages", target:{symbol:"src/shared/components/TabBar/CustomTabBar.tsx::CustomTabBar"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
