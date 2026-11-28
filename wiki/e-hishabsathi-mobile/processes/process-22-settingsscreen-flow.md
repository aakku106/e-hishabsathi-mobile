---
title: SettingsScreen flow
process_id: process-22
steps: 59
---

# Process: SettingsScreen flow

59 steps across 11 files. Entry: `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx::SettingsScreen` (score 37.50).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+3_dirs_·_SettingsScreen as . +3 dirs · SettingsScreen
  participant c_app__auth__+8_dirs as app/(auth) +8 dirs
  participant n_unresolved_useQuery as unresolved::useQuery
  participant c_ai_components_+11_dirs as ai/components +11 dirs
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved___join as unresolved::*.join
  participant n_unresolved___max as unresolved::*.max
  participant n_unresolved___min as unresolved::*.min
  participant n_unresolved_parseInt as unresolved::parseInt
  participant n_unresolved___round as unresolved::*.round
  participant c_settings_pages_+8_dirs as settings/pages +8 dirs
  participant n_unresolved___alert as unresolved::*.alert
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved_apply as unresolved::apply
  participant n_unresolved_persist as unresolved::persist
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant n_unresolved_useContext as unresolved::useContext
  participant c___+1_dirs_·_getDeviceTierInfo as . +1 dirs · getDeviceTierInfo
  participant n_unresolved_String as unresolved::String
  participant c_shared_utils_+2_dirs as shared/utils +2 dirs
  participant n_unresolved_isGlassEffectAPIAvailable as unresolved::isGlassEffectAPIAvailable
  participant n_unresolved_isLiquidGlassAvailable as unresolved::isLiquidGlassAvailable
  participant n_unresolved_useSyncExternalStore as unresolved::useSyncExternalStore
  participant c___+1_dirs_·_log as . +1 dirs · log
  participant n_unresolved_setHeaderHeight as unresolved::setHeaderHeight
  participant n_unresolved_useMemo as unresolved::useMemo
  participant n_unresolved_useRouter as unresolved::useRouter
  participant n_unresolved_useState as unresolved::useState

  Note over c___+3_dirs_·_SettingsScreen: entry → SettingsScreen
  c___+3_dirs_·_SettingsScreen->>c_app__auth__+8_dirs: useBusiness
  c_app__auth__+8_dirs->>n_unresolved_useQuery: useQuery
  c___+3_dirs_·_SettingsScreen->>c_ai_components_+11_dirs: createStyles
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
  c___+3_dirs_·_SettingsScreen->>c___+3_dirs_·_SettingsScreen: formatMemory
  c___+3_dirs_·_SettingsScreen->>c___+3_dirs_·_SettingsScreen: toFixed
  c___+3_dirs_·_SettingsScreen->>c___+14_dirs: replace
  c___+3_dirs_·_SettingsScreen->>c_settings_pages_+8_dirs: handleThemeChange
  c_settings_pages_+8_dirs->>c_settings_pages_+8_dirs: showSaveError
  c_settings_pages_+8_dirs->>c_settings_pages_+8_dirs: notify
  c_settings_pages_+8_dirs->>n_unresolved___alert: *.alert
  c_settings_pages_+8_dirs->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c_settings_pages_+8_dirs->>c_settings_pages_+8_dirs: persistSetting
  c_settings_pages_+8_dirs->>c___+14_dirs: error
  c_settings_pages_+8_dirs->>n_unresolved_apply: apply
  c_settings_pages_+8_dirs->>n_unresolved_persist: persist
  c_settings_pages_+8_dirs->>c_settings_pages_+8_dirs: hapticSelection
  c___+3_dirs_·_SettingsScreen->>c_settings_pages_+19_dirs: useTheme
  c_settings_pages_+19_dirs->>n_unresolved_useContext: useContext
  c___+3_dirs_·_SettingsScreen->>c_settings_pages_+19_dirs: getThemedColors
  c___+3_dirs_·_SettingsScreen->>c___+1_dirs_·_getDeviceTierInfo: getDeviceTierInfo
  c___+1_dirs_·_getDeviceTierInfo->>c___+1_dirs_·_getDeviceTierInfo: describeTier
  c___+1_dirs_·_getDeviceTierInfo->>c___+1_dirs_·_getDeviceTierInfo: getAndroidApi
  c___+1_dirs_·_getDeviceTierInfo->>c___+1_dirs_·_getDeviceTierInfo: parseInt
  c___+1_dirs_·_getDeviceTierInfo->>n_unresolved_String: String
  c___+1_dirs_·_getDeviceTierInfo->>c___+1_dirs_·_getDeviceTierInfo: getDeviceTierSnapshot
  c___+1_dirs_·_getDeviceTierInfo->>c___+1_dirs_·_getDeviceTierInfo: resolveDeviceTier
  c___+1_dirs_·_getDeviceTierInfo->>c___+1_dirs_·_getDeviceTierInfo: getIosVersion
  c___+1_dirs_·_getDeviceTierInfo->>c_shared_utils_+2_dirs: parseFloat
  c___+1_dirs_·_getDeviceTierInfo->>n_unresolved_isGlassEffectAPIAvailable: isGlassEffectAPIAvailable
  c___+1_dirs_·_getDeviceTierInfo->>n_unresolved_isLiquidGlassAvailable: isLiquidGlassAvailable
  c___+3_dirs_·_SettingsScreen->>c_settings_pages_+19_dirs: useDeviceTier
  c_settings_pages_+19_dirs->>n_unresolved_useSyncExternalStore: useSyncExternalStore
  c___+3_dirs_·_SettingsScreen->>c_settings_pages_+19_dirs: useSettingsStore
  c___+3_dirs_·_SettingsScreen->>c___+3_dirs_·_SettingsScreen: charAt
  c___+3_dirs_·_SettingsScreen->>c___+1_dirs_·_log: toUpperCase
  c___+3_dirs_·_SettingsScreen->>n_unresolved_setHeaderHeight: setHeaderHeight
  c___+3_dirs_·_SettingsScreen->>n_unresolved_useMemo: useMemo
  c___+3_dirs_·_SettingsScreen->>n_unresolved_useRouter: useRouter
  c___+3_dirs_·_SettingsScreen->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `SettingsScreen` | `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx` |
| 2 | 1 | `useBusiness` | `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts` |
| 3 | 2 | `unresolved::useQuery` | `` |
| 4 | 1 | `createStyles` | `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx` |
| 5 | 2 | `tierBoxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 6 | 3 | `boxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 7 | 4 | `withAlpha` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 8 | 5 | `slice` | `` |
| 9 | 5 | `map` | `` |
| 10 | 5 | `match` | `` |
| 11 | 5 | `split` | `` |
| 12 | 5 | `trim` | `` |
| 13 | 5 | `unresolved::*.join` | `` |
| 14 | 5 | `unresolved::*.max` | `` |
| 15 | 5 | `unresolved::*.min` | `` |
| 16 | 5 | `unresolved::parseInt` | `` |
| 17 | 4 | `push` | `` |
| 18 | 3 | `unresolved::*.round` | `` |
| 19 | 2 | `create` | `` |
| 20 | 1 | `formatMemory` | `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx` |
| 21 | 2 | `toFixed` | `` |
| 22 | 2 | `replace` | `` |
| 23 | 1 | `handleThemeChange` | `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx` |
| 24 | 2 | `showSaveError` | `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx` |
| 25 | 3 | `notify` | `e-hishabsathi-mobile/src/shared/utils/dialogs.ts` |
| 26 | 4 | `unresolved::*.alert` | `` |
| 27 | 3 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 28 | 4 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 29 | 5 | `catch` | `` |
| 30 | 5 | `unresolved::feedback` | `` |
| 31 | 4 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 32 | 2 | `persistSetting` | `e-hishabsathi-mobile/src/features/settings/utils/persistSetting.ts` |
| 33 | 3 | `error` | `` |
| 34 | 3 | `unresolved::apply` | `` |
| 35 | 3 | `unresolved::persist` | `` |
| 36 | 2 | `hapticSelection` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 37 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 38 | 2 | `unresolved::useContext` | `` |
| 39 | 1 | `getThemedColors` | `e-hishabsathi-mobile/src/shared/constants/colors.ts` |
| 40 | 1 | `getDeviceTierInfo` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 41 | 2 | `describeTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 42 | 2 | `getAndroidApi` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 43 | 3 | `parseInt` | `` |
| 44 | 3 | `unresolved::String` | `` |
| 45 | 2 | `getDeviceTierSnapshot` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 46 | 3 | `resolveDeviceTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 47 | 4 | `getIosVersion` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 48 | 5 | `parseFloat` | `` |
| 49 | 4 | `unresolved::isGlassEffectAPIAvailable` | `` |
| 50 | 4 | `unresolved::isLiquidGlassAvailable` | `` |
| 51 | 1 | `useDeviceTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 52 | 2 | `unresolved::useSyncExternalStore` | `` |
| 53 | 1 | `useSettingsStore` | `e-hishabsathi-mobile/src/store/settings.store.ts` |
| 54 | 1 | `charAt` | `` |
| 55 | 1 | `toUpperCase` | `` |
| 56 | 1 | `unresolved::setHeaderHeight` | `` |
| 57 | 1 | `unresolved::useMemo` | `` |
| 58 | 1 | `unresolved::useRouter` | `` |
| 59 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts`
- `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx`
- `e-hishabsathi-mobile/src/features/settings/utils/persistSetting.ts`
- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/constants/colors.ts`
- `e-hishabsathi-mobile/src/shared/constants/shadows.ts`
- `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts`
- `e-hishabsathi-mobile/src/shared/utils/dialogs.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `e-hishabsathi-mobile/src/store/settings.store.ts`
- `external-call::stdlib:expo-haptics`

