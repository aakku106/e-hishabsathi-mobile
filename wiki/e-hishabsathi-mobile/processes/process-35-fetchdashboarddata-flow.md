---
title: fetchDashboardData flow
process_id: process-35
steps: 27
---

# Process: fetchDashboardData flow

27 steps across 4 files. Entry: `e-hishabsathi-mobile/src/features/dashboard/data/dashboard.repository.ts::fetchDashboardData` (score 27.30).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant c_database_edge_+13_dirs as database/edge +13 dirs
  participant n_unresolved___startOf as unresolved::*.startOf
  participant n_unresolved___subtract as unresolved::*.subtract
  participant n_unresolved_dayjs as unresolved::dayjs
  participant c_shared_utils_·_lastMonths as shared/utils · lastMonths
  participant n_unresolved___month as unresolved::*.month
  participant c___+3_dirs_·_SettingsScreen as . +3 dirs · SettingsScreen
  participant n_unresolved___format as unresolved::*.format
  participant n_unresolved___toDate as unresolved::*.toDate
  participant n_unresolved___day as unresolved::*.day
  participant c_features_tax_+3_dirs as features/tax +3 dirs
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved___toISOString as unresolved::*.toISOString
  participant c_features_inventory_+7_dirs as features/inventory +7 dirs
  participant c_shared_utils_+2_dirs as shared/utils +2 dirs
  participant n_unresolved___toLocaleString as unresolved::*.toLocaleString
  participant n_unresolved___max as unresolved::*.max
  participant n_unresolved___round as unresolved::*.round

  Note over c_database_edge_+12_dirs: entry → fetchDashboardData
  c_database_edge_+12_dirs->>c_database_edge_+13_dirs: getDatabase
  c_database_edge_+12_dirs->>c_database_edge_+12_dirs: periodStart
  c_database_edge_+12_dirs->>n_unresolved___startOf: *.startOf
  c_database_edge_+12_dirs->>n_unresolved___subtract: *.subtract
  c_database_edge_+12_dirs->>n_unresolved_dayjs: dayjs
  c_database_edge_+12_dirs->>c_shared_utils_·_lastMonths: lastMonths
  c_shared_utils_·_lastMonths->>c_shared_utils_·_lastMonths: nepalMonthForDate
  c_shared_utils_·_lastMonths->>n_unresolved___month: *.month
  c_shared_utils_·_lastMonths->>c___+3_dirs_·_SettingsScreen: push
  c_shared_utils_·_lastMonths->>n_unresolved___format: *.format
  c_shared_utils_·_lastMonths->>n_unresolved___toDate: *.toDate
  c_database_edge_+12_dirs->>c___+3_dirs_·_SettingsScreen: lastWeekdayLabels
  c___+3_dirs_·_SettingsScreen->>n_unresolved___day: *.day
  c_database_edge_+12_dirs->>c_features_tax_+3_dirs: toSqliteTimestamp
  c_features_tax_+3_dirs->>c___+5_dirs_·_withAlpha: slice
  c_features_tax_+3_dirs->>c___+14_dirs: replace
  c_features_tax_+3_dirs->>n_unresolved___toISOString: *.toISOString
  c_database_edge_+12_dirs->>c_features_inventory_+7_dirs: formatCurrency
  c_features_inventory_+7_dirs->>c_shared_utils_+2_dirs: isFinite
  c_features_inventory_+7_dirs->>n_unresolved___toLocaleString: *.toLocaleString
  c_database_edge_+12_dirs->>c___+5_dirs_·_withAlpha: find
  c_database_edge_+12_dirs->>c_database_edge_+12_dirs: flatMap
  c_database_edge_+12_dirs->>c_database_edge_+12_dirs: map
  c_database_edge_+12_dirs->>c_database_edge_+12_dirs: get
  c_database_edge_+12_dirs->>n_unresolved___max: *.max
  c_database_edge_+12_dirs->>n_unresolved___round: *.round
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `fetchDashboardData` | `e-hishabsathi-mobile/src/features/dashboard/data/dashboard.repository.ts` |
| 2 | 1 | `getDatabase` | `e-hishabsathi-mobile/src/database/sqlite.ts` |
| 3 | 1 | `periodStart` | `e-hishabsathi-mobile/src/features/dashboard/data/dashboard.repository.ts` |
| 4 | 2 | `unresolved::*.startOf` | `` |
| 5 | 2 | `unresolved::*.subtract` | `` |
| 6 | 2 | `unresolved::dayjs` | `` |
| 7 | 1 | `lastMonths` | `e-hishabsathi-mobile/src/shared/utils/date.ts` |
| 8 | 2 | `nepalMonthForDate` | `e-hishabsathi-mobile/src/shared/utils/date.ts` |
| 9 | 3 | `unresolved::*.month` | `` |
| 10 | 2 | `push` | `` |
| 11 | 2 | `unresolved::*.format` | `` |
| 12 | 2 | `unresolved::*.toDate` | `` |
| 13 | 1 | `lastWeekdayLabels` | `e-hishabsathi-mobile/src/shared/utils/date.ts` |
| 14 | 2 | `unresolved::*.day` | `` |
| 15 | 1 | `toSqliteTimestamp` | `e-hishabsathi-mobile/src/shared/utils/date.ts` |
| 16 | 2 | `slice` | `` |
| 17 | 2 | `replace` | `` |
| 18 | 2 | `unresolved::*.toISOString` | `` |
| 19 | 1 | `formatCurrency` | `e-hishabsathi-mobile/src/shared/utils/formatter.ts` |
| 20 | 2 | `isFinite` | `` |
| 21 | 2 | `unresolved::*.toLocaleString` | `` |
| 22 | 1 | `find` | `` |
| 23 | 1 | `flatMap` | `` |
| 24 | 1 | `map` | `` |
| 25 | 1 | `get` | `` |
| 26 | 1 | `unresolved::*.max` | `` |
| 27 | 1 | `unresolved::*.round` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/database/sqlite.ts`
- `e-hishabsathi-mobile/src/features/dashboard/data/dashboard.repository.ts`
- `e-hishabsathi-mobile/src/shared/utils/date.ts`
- `e-hishabsathi-mobile/src/shared/utils/formatter.ts`

