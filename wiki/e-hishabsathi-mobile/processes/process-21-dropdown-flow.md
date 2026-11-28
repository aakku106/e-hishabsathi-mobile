---
title: Dropdown flow
process_id: process-21
steps: 28
---

# Process: Dropdown flow

28 steps across 3 files. Entry: `e-hishabsathi-mobile/src/shared/components/DatePicker/DropDown.tsx::Dropdown` (score 39.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+2_dirs_·_Dropdown as . +2 dirs · Dropdown
  participant n_unresolved_onSelect as unresolved::onSelect
  participant n_unresolved_setIsOpen as unresolved::setIsOpen
  participant n_unresolved_setSelectedItems as unresolved::setSelectedItems
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant n_unresolved___join as unresolved::*.join
  participant c_ai_components_+11_dirs as ai/components +11 dirs
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved___max as unresolved::*.max
  participant n_unresolved___min as unresolved::*.min
  participant n_unresolved_parseInt as unresolved::parseInt
  participant c___+3_dirs_·_SettingsScreen as . +3 dirs · SettingsScreen
  participant n_unresolved___round as unresolved::*.round
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant n_unresolved_useSyncExternalStore as unresolved::useSyncExternalStore
  participant n_unresolved_String as unresolved::String
  participant n_unresolved_useMemo as unresolved::useMemo
  participant n_unresolved_useState as unresolved::useState

  Note over c___+2_dirs_·_Dropdown: entry → Dropdown
  c___+2_dirs_·_Dropdown->>c___+2_dirs_·_Dropdown: handleOptionPress
  c___+2_dirs_·_Dropdown->>c___+2_dirs_·_Dropdown: filter
  c___+2_dirs_·_Dropdown->>c___+2_dirs_·_Dropdown: some
  c___+2_dirs_·_Dropdown->>n_unresolved_onSelect: onSelect
  c___+2_dirs_·_Dropdown->>n_unresolved_setIsOpen: setIsOpen
  c___+2_dirs_·_Dropdown->>n_unresolved_setSelectedItems: setSelectedItems
  c___+2_dirs_·_Dropdown->>c___+2_dirs_·_Dropdown: renderDisplayText
  c___+2_dirs_·_Dropdown->>c_database_edge_+12_dirs: map
  c___+2_dirs_·_Dropdown->>n_unresolved___join: *.join
  c___+2_dirs_·_Dropdown->>c_ai_components_+11_dirs: tierBoxShadow
  c_ai_components_+11_dirs->>c_ai_components_+11_dirs: boxShadow
  c_ai_components_+11_dirs->>c___+5_dirs_·_withAlpha: withAlpha
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: slice
  c___+5_dirs_·_withAlpha->>c___+14_dirs: match
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: split
  c___+5_dirs_·_withAlpha->>c___+14_dirs: trim
  c___+5_dirs_·_withAlpha->>n_unresolved___max: *.max
  c___+5_dirs_·_withAlpha->>n_unresolved___min: *.min
  c___+5_dirs_·_withAlpha->>n_unresolved_parseInt: parseInt
  c_ai_components_+11_dirs->>c___+3_dirs_·_SettingsScreen: push
  c_ai_components_+11_dirs->>n_unresolved___round: *.round
  c___+2_dirs_·_Dropdown->>c_settings_pages_+19_dirs: useDeviceTier
  c_settings_pages_+19_dirs->>n_unresolved_useSyncExternalStore: useSyncExternalStore
  c___+2_dirs_·_Dropdown->>c___+2_dirs_·_Dropdown: isArray
  c___+2_dirs_·_Dropdown->>n_unresolved_String: String
  c___+2_dirs_·_Dropdown->>n_unresolved_useMemo: useMemo
  c___+2_dirs_·_Dropdown->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `Dropdown` | `e-hishabsathi-mobile/src/shared/components/DatePicker/DropDown.tsx` |
| 2 | 1 | `handleOptionPress` | `e-hishabsathi-mobile/src/shared/components/DatePicker/DropDown.tsx` |
| 3 | 2 | `filter` | `` |
| 4 | 2 | `some` | `` |
| 5 | 2 | `unresolved::onSelect` | `` |
| 6 | 2 | `unresolved::setIsOpen` | `` |
| 7 | 2 | `unresolved::setSelectedItems` | `` |
| 8 | 1 | `renderDisplayText` | `e-hishabsathi-mobile/src/shared/components/DatePicker/DropDown.tsx` |
| 9 | 2 | `map` | `` |
| 10 | 2 | `unresolved::*.join` | `` |
| 11 | 1 | `tierBoxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 12 | 2 | `boxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 13 | 3 | `withAlpha` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 14 | 4 | `slice` | `` |
| 15 | 4 | `match` | `` |
| 16 | 4 | `split` | `` |
| 17 | 4 | `trim` | `` |
| 18 | 4 | `unresolved::*.max` | `` |
| 19 | 4 | `unresolved::*.min` | `` |
| 20 | 4 | `unresolved::parseInt` | `` |
| 21 | 3 | `push` | `` |
| 22 | 2 | `unresolved::*.round` | `` |
| 23 | 1 | `useDeviceTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 24 | 2 | `unresolved::useSyncExternalStore` | `` |
| 25 | 1 | `isArray` | `` |
| 26 | 1 | `unresolved::String` | `` |
| 27 | 1 | `unresolved::useMemo` | `` |
| 28 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/shared/components/DatePicker/DropDown.tsx`
- `e-hishabsathi-mobile/src/shared/constants/shadows.ts`
- `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts`

