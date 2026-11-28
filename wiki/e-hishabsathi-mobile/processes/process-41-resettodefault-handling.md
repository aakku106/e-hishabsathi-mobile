---
title: resetToDefault handling
process_id: process-41
steps: 16
---

# Process: resetToDefault handling

16 steps across 5 files. Entry: `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx::handleResetToDefault` (score 27.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c___+5_dirs_·_AIOverlay as . +5 dirs · AIOverlay
  participant n_unresolved___alert as unresolved::*.alert
  participant n_unresolved___confirm as unresolved::*.confirm
  participant n_unresolved_onConfirm as unresolved::onConfirm
  participant c_settings_pages_+8_dirs as settings/pages +8 dirs
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback

  Note over c_settings_pages_+19_dirs: entry → handleResetToDefault
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: t
  c_settings_pages_+19_dirs->>c___+5_dirs_·_withAlpha: translate
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: entries
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: find
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: split
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_AIOverlay: startsWith
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: confirmAction
  c_settings_pages_+19_dirs->>n_unresolved___alert: *.alert
  c_settings_pages_+19_dirs->>n_unresolved___confirm: *.confirm
  c_settings_pages_+19_dirs->>n_unresolved_onConfirm: onConfirm
  c_settings_pages_+19_dirs->>c_settings_pages_+8_dirs: hapticSelection
  c_settings_pages_+8_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c_settings_pages_+8_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleResetToDefault` | `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx` |
| 2 | 1 | `t` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 3 | 2 | `translate` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 4 | 3 | `entries` | `` |
| 5 | 3 | `find` | `` |
| 6 | 3 | `split` | `` |
| 7 | 3 | `startsWith` | `` |
| 8 | 1 | `confirmAction` | `e-hishabsathi-mobile/src/shared/utils/dialogs.ts` |
| 9 | 2 | `unresolved::*.alert` | `` |
| 10 | 2 | `unresolved::*.confirm` | `` |
| 11 | 2 | `unresolved::onConfirm` | `` |
| 12 | 1 | `hapticSelection` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 13 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 14 | 3 | `catch` | `` |
| 15 | 3 | `unresolved::feedback` | `` |
| 16 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |

## Files Touched

- `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx`
- `e-hishabsathi-mobile/src/shared/i18n.ts`
- `e-hishabsathi-mobile/src/shared/utils/dialogs.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

