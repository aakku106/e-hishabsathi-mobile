---
title: AppHeader flow
process_id: process-48
steps: 17
---

# Process: AppHeader flow

17 steps across 3 files. Entry: `e-hishabsathi-mobile/src/shared/components/Header/AppHeader.tsx::AppHeader` (score 24.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant n_unresolved_useContext as unresolved::useContext
  participant c_ai_components_+11_dirs as ai/components +11 dirs
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved___join as unresolved::*.join
  participant n_unresolved___max as unresolved::*.max
  participant n_unresolved___min as unresolved::*.min
  participant n_unresolved_parseInt as unresolved::parseInt
  participant n_unresolved_useMemo as unresolved::useMemo
  participant n_unresolved_useSafeAreaInsets as unresolved::useSafeAreaInsets

  Note over c___+5_dirs_·_withAlpha: entry → AppHeader
  c___+5_dirs_·_withAlpha->>c_settings_pages_+19_dirs: useTheme
  c_settings_pages_+19_dirs->>n_unresolved_useContext: useContext
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: createStyles
  c___+5_dirs_·_withAlpha->>c_ai_components_+11_dirs: create
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: withAlpha
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: slice
  c___+5_dirs_·_withAlpha->>c_database_edge_+12_dirs: map
  c___+5_dirs_·_withAlpha->>c___+14_dirs: match
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: split
  c___+5_dirs_·_withAlpha->>c___+14_dirs: trim
  c___+5_dirs_·_withAlpha->>n_unresolved___join: *.join
  c___+5_dirs_·_withAlpha->>n_unresolved___max: *.max
  c___+5_dirs_·_withAlpha->>n_unresolved___min: *.min
  c___+5_dirs_·_withAlpha->>n_unresolved_parseInt: parseInt
  c___+5_dirs_·_withAlpha->>n_unresolved_useMemo: useMemo
  c___+5_dirs_·_withAlpha->>n_unresolved_useSafeAreaInsets: useSafeAreaInsets
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `AppHeader` | `e-hishabsathi-mobile/src/shared/components/Header/AppHeader.tsx` |
| 2 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 3 | 2 | `unresolved::useContext` | `` |
| 4 | 1 | `createStyles` | `e-hishabsathi-mobile/src/shared/components/Header/AppHeader.tsx` |
| 5 | 2 | `create` | `` |
| 6 | 1 | `withAlpha` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 7 | 2 | `slice` | `` |
| 8 | 2 | `map` | `` |
| 9 | 2 | `match` | `` |
| 10 | 2 | `split` | `` |
| 11 | 2 | `trim` | `` |
| 12 | 2 | `unresolved::*.join` | `` |
| 13 | 2 | `unresolved::*.max` | `` |
| 14 | 2 | `unresolved::*.min` | `` |
| 15 | 2 | `unresolved::parseInt` | `` |
| 16 | 1 | `unresolved::useMemo` | `` |
| 17 | 1 | `unresolved::useSafeAreaInsets` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/components/Header/AppHeader.tsx`
- `e-hishabsathi-mobile/src/shared/constants/shadows.ts`

