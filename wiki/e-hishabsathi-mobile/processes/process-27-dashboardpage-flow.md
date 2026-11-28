---
title: DashboardPage flow
process_id: process-27
steps: 14
---

# Process: DashboardPage flow

14 steps across 5 files. Entry: `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx::DashboardPage` (score 33.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant n_unresolved_useContext as unresolved::useContext
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c___+5_dirs_·_AIOverlay as . +5 dirs · AIOverlay
  participant n_unresolved_useMemo as unresolved::useMemo

  Note over c_settings_pages_+19_dirs: entry → DashboardPage
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: createStyles
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useTheme
  c_settings_pages_+19_dirs->>n_unresolved_useContext: useContext
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: getThemedColors
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: t
  c_settings_pages_+19_dirs->>c___+5_dirs_·_withAlpha: translate
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: entries
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: find
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: split
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_AIOverlay: startsWith
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useCopy
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useSettingsStore
  c_settings_pages_+19_dirs->>n_unresolved_useMemo: useMemo
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `DashboardPage` | `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx` |
| 2 | 1 | `createStyles` | `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx` |
| 3 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 4 | 2 | `unresolved::useContext` | `` |
| 5 | 1 | `getThemedColors` | `e-hishabsathi-mobile/src/shared/constants/colors.ts` |
| 6 | 1 | `t` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 7 | 2 | `translate` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 8 | 3 | `entries` | `` |
| 9 | 3 | `find` | `` |
| 10 | 3 | `split` | `` |
| 11 | 3 | `startsWith` | `` |
| 12 | 1 | `useCopy` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 13 | 2 | `useSettingsStore` | `e-hishabsathi-mobile/src/store/settings.store.ts` |
| 14 | 1 | `unresolved::useMemo` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx`
- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/constants/colors.ts`
- `e-hishabsathi-mobile/src/shared/i18n.ts`
- `e-hishabsathi-mobile/src/store/settings.store.ts`

