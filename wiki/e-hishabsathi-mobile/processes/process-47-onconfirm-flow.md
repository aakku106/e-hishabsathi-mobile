---
title: onConfirm flow
process_id: process-47
steps: 22
---

# Process: onConfirm flow

22 steps across 6 files. Entry: `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx::onConfirm@103` (score 24.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_settings_pages_+8_dirs as settings/pages +8 dirs
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c___+5_dirs_·_AIOverlay as . +5 dirs · AIOverlay
  participant n_unresolved___alert as unresolved::*.alert
  participant c___+14_dirs as . +14 dirs
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved_apply as unresolved::apply
  participant n_unresolved_persist as unresolved::persist
  participant c___+5_dirs_·_all as . +5 dirs · all

  Note over c_settings_pages_+8_dirs: entry → onConfirm
  c_settings_pages_+8_dirs->>c_settings_pages_+8_dirs: showSaveError
  c_settings_pages_+8_dirs->>c_settings_pages_+19_dirs: t
  c_settings_pages_+19_dirs->>c___+5_dirs_·_withAlpha: translate
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: entries
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: find
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: split
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_AIOverlay: startsWith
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
  c_settings_pages_+8_dirs->>c_settings_pages_+8_dirs: hapticSuccess
  c_settings_pages_+8_dirs->>c_settings_pages_+8_dirs: every
  c_settings_pages_+8_dirs->>c___+5_dirs_·_all: all
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `onConfirm` | `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx` |
| 2 | 1 | `showSaveError` | `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx` |
| 3 | 2 | `t` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 4 | 3 | `translate` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 5 | 4 | `entries` | `` |
| 6 | 4 | `find` | `` |
| 7 | 4 | `split` | `` |
| 8 | 4 | `startsWith` | `` |
| 9 | 2 | `notify` | `e-hishabsathi-mobile/src/shared/utils/dialogs.ts` |
| 10 | 3 | `unresolved::*.alert` | `` |
| 11 | 2 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 12 | 3 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 13 | 4 | `catch` | `` |
| 14 | 4 | `unresolved::feedback` | `` |
| 15 | 3 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 16 | 1 | `persistSetting` | `e-hishabsathi-mobile/src/features/settings/utils/persistSetting.ts` |
| 17 | 2 | `error` | `` |
| 18 | 2 | `unresolved::apply` | `` |
| 19 | 2 | `unresolved::persist` | `` |
| 20 | 1 | `hapticSuccess` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 21 | 1 | `every` | `` |
| 22 | 1 | `all` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx`
- `e-hishabsathi-mobile/src/features/settings/utils/persistSetting.ts`
- `e-hishabsathi-mobile/src/shared/i18n.ts`
- `e-hishabsathi-mobile/src/shared/utils/dialogs.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

