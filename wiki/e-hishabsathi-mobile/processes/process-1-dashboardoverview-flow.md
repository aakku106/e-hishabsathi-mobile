---
title: DashboardOverview flow
process_id: process-1
steps: 50
---

# Process: DashboardOverview flow

50 steps across 10 files. Entry: `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx::DashboardOverview` (score 240.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant c_ai_components_+11_dirs as ai/components +11 dirs
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved___join as unresolved::*.join
  participant n_unresolved___max as unresolved::*.max
  participant n_unresolved___min as unresolved::*.min
  participant n_unresolved_parseInt as unresolved::parseInt
  participant c___+3_dirs_·_SettingsScreen as . +3 dirs · SettingsScreen
  participant n_unresolved___round as unresolved::*.round
  participant c_dashboard_hooks_+2_dirs as dashboard/hooks +2 dirs
  participant n_unresolved_useContext as unresolved::useContext
  participant n_unresolved_useQuery as unresolved::useQuery
  participant c___+5_dirs_·_AIOverlay as . +5 dirs · AIOverlay
  participant n_unresolved_useSyncExternalStore as unresolved::useSyncExternalStore
  participant c_features_inventory_+7_dirs as features/inventory +7 dirs
  participant c_shared_utils_+2_dirs as shared/utils +2 dirs
  participant n_unresolved___toLocaleString as unresolved::*.toLocaleString
  participant n_unresolved___parallel as unresolved::*.parallel
  participant n_unresolved___start as unresolved::*.start
  participant n_unresolved___timing as unresolved::*.timing
  participant n_unresolved_refetch as unresolved::refetch
  participant n_unresolved_setHeaderHeight as unresolved::setHeaderHeight
  participant n_unresolved_setIncomeMode as unresolved::setIncomeMode
  participant n_unresolved_setPeriod as unresolved::setPeriod
  participant n_unresolved_setPeriodMenuOpen as unresolved::setPeriodMenuOpen
  participant n_unresolved_setTrendMode as unresolved::setTrendMode
  participant n_unresolved_useEffect as unresolved::useEffect
  participant n_unresolved_useMemo as unresolved::useMemo
  participant n_unresolved_useState as unresolved::useState

  Note over c_settings_pages_+19_dirs: entry → DashboardOverview
  c_settings_pages_+19_dirs->>c_ai_components_+11_dirs: createStyles
  c_ai_components_+11_dirs->>c_ai_components_+11_dirs: tierBoxShadow
  c_ai_components_+11_dirs->>c_ai_components_+11_dirs: boxShadow
  c_ai_components_+11_dirs->>c___+5_dirs_·_withAlpha: withAlpha
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: slice
  c___+5_dirs_·_withAlpha->>c_database_edge_+12_dirs: map
  c___+5_dirs_·_withAlpha->>c___+14_dirs: match
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: split
  c___+5_dirs_·_withAlpha->>c___+14_dirs: trim
  c___+5_dirs_·_withAlpha->>n_unresolved___join: *.join
  c___+5_dirs_·_withAlpha->>n_unresolved___max: *.max
  c___+5_dirs_·_withAlpha->>n_unresolved___min: *.min
  c___+5_dirs_·_withAlpha->>n_unresolved_parseInt: parseInt
  c_ai_components_+11_dirs->>c___+3_dirs_·_SettingsScreen: push
  c_ai_components_+11_dirs->>n_unresolved___round: *.round
  c_ai_components_+11_dirs->>c_ai_components_+11_dirs: create
  c_settings_pages_+19_dirs->>c_dashboard_hooks_+2_dirs: useDashboardData
  c_dashboard_hooks_+2_dirs->>c_dashboard_hooks_+2_dirs: useSQLite
  c_dashboard_hooks_+2_dirs->>n_unresolved_useContext: useContext
  c_dashboard_hooks_+2_dirs->>n_unresolved_useQuery: useQuery
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useTheme
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: getThemedColors
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: t
  c_settings_pages_+19_dirs->>c___+5_dirs_·_withAlpha: translate
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: entries
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: find
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_AIOverlay: startsWith
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useCopy
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useSettingsStore
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useDeviceTier
  c_settings_pages_+19_dirs->>n_unresolved_useSyncExternalStore: useSyncExternalStore
  c_settings_pages_+19_dirs->>c_features_inventory_+7_dirs: formatCurrency
  c_features_inventory_+7_dirs->>c_shared_utils_+2_dirs: isFinite
  c_features_inventory_+7_dirs->>n_unresolved___toLocaleString: *.toLocaleString
  c_settings_pages_+19_dirs->>c_database_edge_+12_dirs: flatMap
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: reduce
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: endsWith
  c_settings_pages_+19_dirs->>n_unresolved___parallel: *.parallel
  c_settings_pages_+19_dirs->>n_unresolved___start: *.start
  c_settings_pages_+19_dirs->>n_unresolved___timing: *.timing
  c_settings_pages_+19_dirs->>n_unresolved_refetch: refetch
  c_settings_pages_+19_dirs->>n_unresolved_setHeaderHeight: setHeaderHeight
  c_settings_pages_+19_dirs->>n_unresolved_setIncomeMode: setIncomeMode
  c_settings_pages_+19_dirs->>n_unresolved_setPeriod: setPeriod
  c_settings_pages_+19_dirs->>n_unresolved_setPeriodMenuOpen: setPeriodMenuOpen
  c_settings_pages_+19_dirs->>n_unresolved_setTrendMode: setTrendMode
  c_settings_pages_+19_dirs->>n_unresolved_useEffect: useEffect
  c_settings_pages_+19_dirs->>n_unresolved_useMemo: useMemo
  c_settings_pages_+19_dirs->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `DashboardOverview` | `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx` |
| 2 | 1 | `createStyles` | `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx` |
| 3 | 2 | `tierBoxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 4 | 3 | `boxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 5 | 4 | `withAlpha` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 6 | 5 | `slice` | `` |
| 7 | 5 | `map` | `` |
| 8 | 5 | `match` | `` |
| 9 | 5 | `split` | `` |
| 10 | 5 | `trim` | `` |
| 11 | 5 | `unresolved::*.join` | `` |
| 12 | 5 | `unresolved::*.max` | `` |
| 13 | 5 | `unresolved::*.min` | `` |
| 14 | 5 | `unresolved::parseInt` | `` |
| 15 | 4 | `push` | `` |
| 16 | 3 | `unresolved::*.round` | `` |
| 17 | 2 | `create` | `` |
| 18 | 1 | `useDashboardData` | `e-hishabsathi-mobile/src/features/dashboard/hooks/useDashboardData.ts` |
| 19 | 2 | `useSQLite` | `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts` |
| 20 | 3 | `unresolved::useContext` | `` |
| 21 | 2 | `unresolved::useQuery` | `` |
| 22 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 23 | 1 | `getThemedColors` | `e-hishabsathi-mobile/src/shared/constants/colors.ts` |
| 24 | 1 | `t` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 25 | 2 | `translate` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 26 | 3 | `entries` | `` |
| 27 | 3 | `find` | `` |
| 28 | 3 | `startsWith` | `` |
| 29 | 1 | `useCopy` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 30 | 2 | `useSettingsStore` | `e-hishabsathi-mobile/src/store/settings.store.ts` |
| 31 | 1 | `useDeviceTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 32 | 2 | `unresolved::useSyncExternalStore` | `` |
| 33 | 1 | `formatCurrency` | `e-hishabsathi-mobile/src/shared/utils/formatter.ts` |
| 34 | 2 | `isFinite` | `` |
| 35 | 2 | `unresolved::*.toLocaleString` | `` |
| 36 | 1 | `flatMap` | `` |
| 37 | 1 | `reduce` | `` |
| 38 | 1 | `endsWith` | `` |
| 39 | 1 | `unresolved::*.parallel` | `` |
| 40 | 1 | `unresolved::*.start` | `` |
| 41 | 1 | `unresolved::*.timing` | `` |
| 42 | 1 | `unresolved::refetch` | `` |
| 43 | 1 | `unresolved::setHeaderHeight` | `` |
| 44 | 1 | `unresolved::setIncomeMode` | `` |
| 45 | 1 | `unresolved::setPeriod` | `` |
| 46 | 1 | `unresolved::setPeriodMenuOpen` | `` |
| 47 | 1 | `unresolved::setTrendMode` | `` |
| 48 | 1 | `unresolved::useEffect` | `` |
| 49 | 1 | `unresolved::useMemo` | `` |
| 50 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx`
- `e-hishabsathi-mobile/src/features/dashboard/hooks/useDashboardData.ts`
- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/constants/colors.ts`
- `e-hishabsathi-mobile/src/shared/constants/shadows.ts`
- `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts`
- `e-hishabsathi-mobile/src/shared/i18n.ts`
- `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts`
- `e-hishabsathi-mobile/src/shared/utils/formatter.ts`
- `e-hishabsathi-mobile/src/store/settings.store.ts`

