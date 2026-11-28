---
title: CustomTabBar flow
process_id: process-20
steps: 31
---

# Process: CustomTabBar flow

31 steps across 7 files. Entry: `e-hishabsathi-mobile/src/shared/components/TabBar/CustomTabBar.tsx::CustomTabBar` (score 45.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+3_dirs_·_CustomTabBar as . +3 dirs · CustomTabBar
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant n_unresolved_useContext as unresolved::useContext
  participant c_ai_components_+11_dirs as ai/components +11 dirs
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved___join as unresolved::*.join
  participant n_unresolved___max as unresolved::*.max
  participant n_unresolved___min as unresolved::*.min
  participant n_unresolved_parseInt as unresolved::parseInt
  participant c___+3_dirs_·_SettingsScreen as . +3 dirs · SettingsScreen
  participant c___+5_dirs_·_AIOverlay as . +5 dirs · AIOverlay
  participant n_unresolved_useSyncExternalStore as unresolved::useSyncExternalStore
  participant n_unresolved_useAnimatedStyle as unresolved::useAnimatedStyle
  participant n_unresolved_useSharedValue as unresolved::useSharedValue
  participant n_unresolved_withSpring as unresolved::withSpring
  participant n_unresolved_withTiming as unresolved::withTiming

  Note over c___+3_dirs_·_CustomTabBar: entry → CustomTabBar
  c___+3_dirs_·_CustomTabBar->>c_settings_pages_+19_dirs: useTheme
  c_settings_pages_+19_dirs->>n_unresolved_useContext: useContext
  c___+3_dirs_·_CustomTabBar->>c_ai_components_+11_dirs: createStyles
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
  c_ai_components_+11_dirs->>c_ai_components_+11_dirs: create
  c___+3_dirs_·_CustomTabBar->>c_settings_pages_+19_dirs: t
  c_settings_pages_+19_dirs->>c___+5_dirs_·_withAlpha: translate
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: entries
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: find
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_AIOverlay: startsWith
  c___+3_dirs_·_CustomTabBar->>c_settings_pages_+19_dirs: useCopy
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useSettingsStore
  c___+3_dirs_·_CustomTabBar->>c_settings_pages_+19_dirs: useDeviceTier
  c_settings_pages_+19_dirs->>n_unresolved_useSyncExternalStore: useSyncExternalStore
  c___+3_dirs_·_CustomTabBar->>c___+3_dirs_·_CustomTabBar: react
  c___+3_dirs_·_CustomTabBar->>n_unresolved_useAnimatedStyle: useAnimatedStyle
  c___+3_dirs_·_CustomTabBar->>n_unresolved_useSharedValue: useSharedValue
  c___+3_dirs_·_CustomTabBar->>n_unresolved_withSpring: withSpring
  c___+3_dirs_·_CustomTabBar->>n_unresolved_withTiming: withTiming
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `CustomTabBar` | `e-hishabsathi-mobile/src/shared/components/TabBar/CustomTabBar.tsx` |
| 2 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 3 | 2 | `unresolved::useContext` | `` |
| 4 | 1 | `createStyles` | `e-hishabsathi-mobile/src/shared/components/TabBar/CustomTabBar.tsx` |
| 5 | 2 | `boxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 6 | 3 | `withAlpha` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 7 | 4 | `slice` | `` |
| 8 | 4 | `map` | `` |
| 9 | 4 | `match` | `` |
| 10 | 4 | `split` | `` |
| 11 | 4 | `trim` | `` |
| 12 | 4 | `unresolved::*.join` | `` |
| 13 | 4 | `unresolved::*.max` | `` |
| 14 | 4 | `unresolved::*.min` | `` |
| 15 | 4 | `unresolved::parseInt` | `` |
| 16 | 3 | `push` | `` |
| 17 | 2 | `create` | `` |
| 18 | 1 | `t` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 19 | 2 | `translate` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 20 | 3 | `entries` | `` |
| 21 | 3 | `find` | `` |
| 22 | 3 | `startsWith` | `` |
| 23 | 1 | `useCopy` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 24 | 2 | `useSettingsStore` | `e-hishabsathi-mobile/src/store/settings.store.ts` |
| 25 | 1 | `useDeviceTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 26 | 2 | `unresolved::useSyncExternalStore` | `` |
| 27 | 1 | `react` | `external-call::stdlib:react` |
| 28 | 1 | `unresolved::useAnimatedStyle` | `` |
| 29 | 1 | `unresolved::useSharedValue` | `` |
| 30 | 1 | `unresolved::withSpring` | `` |
| 31 | 1 | `unresolved::withTiming` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/components/TabBar/CustomTabBar.tsx`
- `e-hishabsathi-mobile/src/shared/constants/shadows.ts`
- `e-hishabsathi-mobile/src/shared/i18n.ts`
- `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts`
- `e-hishabsathi-mobile/src/store/settings.store.ts`
- `external-call::stdlib:react`

