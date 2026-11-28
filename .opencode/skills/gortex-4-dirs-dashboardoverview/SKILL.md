---
name: gortex-4-dirs-dashboardoverview
description: "Work in the . +4 dirs · DashboardOverview area — 71 symbols across 5 files (66% cohesion)"
---

# . +4 dirs · DashboardOverview

71 symbols | 5 files | 66% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/features/dashboard/components/DashboardOverview.tsx`
- `src/features/dashboard/data/dashboard.repository.ts`
- `src/features/dashboard/hooks/useDashboardData.ts`
- `src/features/dashboard/types.ts`

## Key Files

| File | Symbols |
|------|---------|
| `` | get, reduce, endsWith, flatMap, map |
| `src/features/dashboard/components/DashboardOverview.tsx` | trendMode, stats, refetch, barHeights, DashboardOverview, ... |
| `src/features/dashboard/data/dashboard.repository.ts` | statsRow, period, maxBarAmount, fetchDashboardData, weekdayAmounts, ... |
| `src/features/dashboard/hooks/useDashboardData.ts` | DashboardData, query.queryFn, useDashboardData, period, databaseReady, ... |
| `src/features/dashboard/types.ts` | DashboardStat, DashboardBar, DashboardTrendPoint |

## Entry Points

- `src/features/dashboard/components/DashboardOverview.tsx::DashboardOverview`
- `src/features/dashboard/data/dashboard.repository.ts::fetchDashboardData`

## Connected Communities

- **settings/pages +17 dirs** (21 cross-edges)
- **features/inventory +7 dirs** (6 cross-edges)
- **features/tax +3 dirs** (2 cross-edges)
- **. +3 dirs · SettingsScreen** (1 cross-edges)
- **. +3 dirs · withAlpha** (1 cross-edges)
- **features/settings +11 dirs** (1 cross-edges)
- **. +2 dirs · translate** (1 cross-edges)
- **database/edge +13 dirs** (1 cross-edges)
- **shared/utils · lastMonths** (1 cross-edges)
- **inventory/hooks +1 dirs** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-17")
explore(operation:"context", task:"understand . +4 dirs · DashboardOverview", format:"gcx")
relations(operation:"usages", target:{symbol:"src/features/dashboard/components/DashboardOverview.tsx::DashboardOverview"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
