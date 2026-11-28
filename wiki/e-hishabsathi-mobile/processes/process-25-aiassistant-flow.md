---
title: AIAssistant flow
process_id: process-25
steps: 27
---

# Process: AIAssistant flow

27 steps across 6 files. Entry: `e-hishabsathi-mobile/src/features/ai/components/AIAssistant.tsx::AIAssistant` (score 33.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_ai_components_+2_dirs as ai/components +2 dirs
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
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant n_unresolved_useContext as unresolved::useContext
  participant n_unresolved_useSyncExternalStore as unresolved::useSyncExternalStore
  participant n_unresolved_setOpen as unresolved::setOpen
  participant n_unresolved_useMemo as unresolved::useMemo
  participant n_unresolved_useState as unresolved::useState

  Note over c_ai_components_+2_dirs: entry → AIAssistant
  c_ai_components_+2_dirs->>c_ai_components_+11_dirs: createStyles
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
  c_ai_components_+2_dirs->>c_settings_pages_+19_dirs: useTheme
  c_settings_pages_+19_dirs->>n_unresolved_useContext: useContext
  c_ai_components_+2_dirs->>c_ai_components_+2_dirs: getAccentColor
  c_ai_components_+2_dirs->>c_ai_components_+2_dirs: getAccentForegroundColor
  c_ai_components_+2_dirs->>c_settings_pages_+19_dirs: useDeviceTier
  c_settings_pages_+19_dirs->>n_unresolved_useSyncExternalStore: useSyncExternalStore
  c_ai_components_+2_dirs->>c_settings_pages_+19_dirs: useSettingsStore
  c_ai_components_+2_dirs->>n_unresolved_setOpen: setOpen
  c_ai_components_+2_dirs->>n_unresolved_useMemo: useMemo
  c_ai_components_+2_dirs->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `AIAssistant` | `e-hishabsathi-mobile/src/features/ai/components/AIAssistant.tsx` |
| 2 | 1 | `createStyles` | `e-hishabsathi-mobile/src/features/ai/components/AIAssistant.tsx` |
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
| 18 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 19 | 2 | `unresolved::useContext` | `` |
| 20 | 1 | `getAccentColor` | `e-hishabsathi-mobile/src/shared/constants/colors.ts` |
| 21 | 1 | `getAccentForegroundColor` | `e-hishabsathi-mobile/src/shared/constants/colors.ts` |
| 22 | 1 | `useDeviceTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 23 | 2 | `unresolved::useSyncExternalStore` | `` |
| 24 | 1 | `useSettingsStore` | `e-hishabsathi-mobile/src/store/settings.store.ts` |
| 25 | 1 | `unresolved::setOpen` | `` |
| 26 | 1 | `unresolved::useMemo` | `` |
| 27 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/ai/components/AIAssistant.tsx`
- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/constants/colors.ts`
- `e-hishabsathi-mobile/src/shared/constants/shadows.ts`
- `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts`
- `e-hishabsathi-mobile/src/store/settings.store.ts`

