---
title: aiToggle handling
process_id: process-49
steps: 19
---

# Process: aiToggle handling

19 steps across 6 files. Entry: `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx::handleAiToggle` (score 22.50).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_settings_pages_+8_dirs as settings/pages +8 dirs
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved_apply as unresolved::apply
  participant n_unresolved_persist as unresolved::persist
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c___+5_dirs_·_AIOverlay as . +5 dirs · AIOverlay
  participant n_unresolved___alert as unresolved::*.alert
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback

  Note over c_settings_pages_+8_dirs: entry → handleAiToggle
  c_settings_pages_+8_dirs->>c_settings_pages_+8_dirs: persistSetting
  c_settings_pages_+8_dirs->>c___+14_dirs: error
  c_settings_pages_+8_dirs->>n_unresolved_apply: apply
  c_settings_pages_+8_dirs->>n_unresolved_persist: persist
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
  c_settings_pages_+8_dirs->>c_settings_pages_+8_dirs: hapticSelection
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleAiToggle` | `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx` |
| 2 | 1 | `persistSetting` | `e-hishabsathi-mobile/src/features/settings/utils/persistSetting.ts` |
| 3 | 2 | `error` | `` |
| 4 | 2 | `unresolved::apply` | `` |
| 5 | 2 | `unresolved::persist` | `` |
| 6 | 1 | `t` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 7 | 2 | `translate` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 8 | 3 | `entries` | `` |
| 9 | 3 | `find` | `` |
| 10 | 3 | `split` | `` |
| 11 | 3 | `startsWith` | `` |
| 12 | 1 | `notify` | `e-hishabsathi-mobile/src/shared/utils/dialogs.ts` |
| 13 | 2 | `unresolved::*.alert` | `` |
| 14 | 1 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 15 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 16 | 3 | `catch` | `` |
| 17 | 3 | `unresolved::feedback` | `` |
| 18 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 19 | 1 | `hapticSelection` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |

## Files Touched

- `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx`
- `e-hishabsathi-mobile/src/features/settings/utils/persistSetting.ts`
- `e-hishabsathi-mobile/src/shared/i18n.ts`
- `e-hishabsathi-mobile/src/shared/utils/dialogs.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

