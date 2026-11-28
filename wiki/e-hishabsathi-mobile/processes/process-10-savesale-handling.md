---
title: saveSale handling
process_id: process-10
steps: 21
---

# Process: saveSale handling

21 steps across 4 files. Entry: `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::handleSaveSale` (score 58.50).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+14_dirs as . +14 dirs
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c___+5_dirs_·_AIOverlay as . +5 dirs · AIOverlay
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant c___+3_dirs_·_SettingsScreen as . +3 dirs · SettingsScreen
  participant n_unresolved___mutate as unresolved::*.mutate
  participant n_unresolved___safeParse as unresolved::*.safeParse
  participant n_unresolved_Number as unresolved::Number
  participant n_unresolved_String as unresolved::String
  participant n_unresolved_setErrors as unresolved::setErrors

  Note over c___+14_dirs: entry → handleSaveSale
  c___+14_dirs->>c_settings_pages_+19_dirs: t
  c_settings_pages_+19_dirs->>c___+5_dirs_·_withAlpha: translate
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: entries
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: find
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: split
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_AIOverlay: startsWith
  c___+14_dirs->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c___+14_dirs->>c___+14_dirs: keys
  c___+14_dirs->>c_database_edge_+12_dirs: map
  c___+14_dirs->>c___+3_dirs_·_SettingsScreen: push
  c___+14_dirs->>c___+14_dirs: trim
  c___+14_dirs->>n_unresolved___mutate: *.mutate
  c___+14_dirs->>n_unresolved___safeParse: *.safeParse
  c___+14_dirs->>n_unresolved_Number: Number
  c___+14_dirs->>n_unresolved_String: String
  c___+14_dirs->>n_unresolved_setErrors: setErrors
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleSaveSale` | `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` |
| 2 | 1 | `t` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 3 | 2 | `translate` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 4 | 3 | `entries` | `` |
| 5 | 3 | `find` | `` |
| 6 | 3 | `split` | `` |
| 7 | 3 | `startsWith` | `` |
| 8 | 1 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 9 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 10 | 3 | `catch` | `` |
| 11 | 3 | `unresolved::feedback` | `` |
| 12 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 13 | 1 | `keys` | `` |
| 14 | 1 | `map` | `` |
| 15 | 1 | `push` | `` |
| 16 | 1 | `trim` | `` |
| 17 | 1 | `unresolved::*.mutate` | `` |
| 18 | 1 | `unresolved::*.safeParse` | `` |
| 19 | 1 | `unresolved::Number` | `` |
| 20 | 1 | `unresolved::String` | `` |
| 21 | 1 | `unresolved::setErrors` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx`
- `e-hishabsathi-mobile/src/shared/i18n.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

