---
title: ProductPicker flow
process_id: process-15
steps: 21
---

# Process: ProductPicker flow

21 steps across 2 files. Entry: `e-hishabsathi-mobile/src/shared/components/ProductPicker/ProductPicker.tsx::ProductPicker` (score 51.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved___join as unresolved::*.join
  participant n_unresolved___max as unresolved::*.max
  participant n_unresolved___min as unresolved::*.min
  participant n_unresolved_parseInt as unresolved::parseInt
  participant c___+1_dirs_·_isWebDatabaseLockError as . +1 dirs · isWebDatabaseLockError
  participant c___+2_dirs_·_Dropdown as . +2 dirs · Dropdown
  participant n_unresolved_onBlur as unresolved::onBlur
  participant n_unresolved_onChangeText as unresolved::onChangeText
  participant n_unresolved_onFocus as unresolved::onFocus
  participant n_unresolved_onSelectProduct as unresolved::onSelectProduct
  participant n_unresolved_setFocused as unresolved::setFocused
  participant n_unresolved_useMemo as unresolved::useMemo
  participant n_unresolved_useState as unresolved::useState

  Note over c___+5_dirs_·_withAlpha: entry → ProductPicker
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
  c___+5_dirs_·_withAlpha->>c___+1_dirs_·_isWebDatabaseLockError: includes
  c___+5_dirs_·_withAlpha->>c___+2_dirs_·_Dropdown: filter
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: toLowerCase
  c___+5_dirs_·_withAlpha->>n_unresolved_onBlur: onBlur
  c___+5_dirs_·_withAlpha->>n_unresolved_onChangeText: onChangeText
  c___+5_dirs_·_withAlpha->>n_unresolved_onFocus: onFocus
  c___+5_dirs_·_withAlpha->>n_unresolved_onSelectProduct: onSelectProduct
  c___+5_dirs_·_withAlpha->>n_unresolved_setFocused: setFocused
  c___+5_dirs_·_withAlpha->>n_unresolved_useMemo: useMemo
  c___+5_dirs_·_withAlpha->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `ProductPicker` | `e-hishabsathi-mobile/src/shared/components/ProductPicker/ProductPicker.tsx` |
| 2 | 1 | `withAlpha` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 3 | 2 | `slice` | `` |
| 4 | 2 | `map` | `` |
| 5 | 2 | `match` | `` |
| 6 | 2 | `split` | `` |
| 7 | 2 | `trim` | `` |
| 8 | 2 | `unresolved::*.join` | `` |
| 9 | 2 | `unresolved::*.max` | `` |
| 10 | 2 | `unresolved::*.min` | `` |
| 11 | 2 | `unresolved::parseInt` | `` |
| 12 | 1 | `includes` | `` |
| 13 | 1 | `filter` | `` |
| 14 | 1 | `toLowerCase` | `` |
| 15 | 1 | `unresolved::onBlur` | `` |
| 16 | 1 | `unresolved::onChangeText` | `` |
| 17 | 1 | `unresolved::onFocus` | `` |
| 18 | 1 | `unresolved::onSelectProduct` | `` |
| 19 | 1 | `unresolved::setFocused` | `` |
| 20 | 1 | `unresolved::useMemo` | `` |
| 21 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/shared/components/ProductPicker/ProductPicker.tsx`
- `e-hishabsathi-mobile/src/shared/constants/shadows.ts`

