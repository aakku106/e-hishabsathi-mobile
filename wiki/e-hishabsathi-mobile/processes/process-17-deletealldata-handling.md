---
title: deleteAllData handling
process_id: process-17
steps: 19
---

# Process: deleteAllData handling

19 steps across 3 files. Entry: `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx::handleDeleteAllData` (score 45.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved_setConfirmationStep as unresolved::setConfirmationStep
  participant n_unresolved_setErrorMessage as unresolved::setErrorMessage
  participant n_unresolved_setTypedConfirmation as unresolved::setTypedConfirmation
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved_setTimeout as unresolved::setTimeout
  participant n_unresolved___mutateAsync as unresolved::*.mutateAsync
  participant n_unresolved_logout as unresolved::logout
  participant n_unresolved_resetSettings as unresolved::resetSettings

  Note over c___+14_dirs: entry → handleDeleteAllData
  c___+14_dirs->>c___+14_dirs: closeConfirmation
  c___+14_dirs->>n_unresolved_setConfirmationStep: setConfirmationStep
  c___+14_dirs->>n_unresolved_setErrorMessage: setErrorMessage
  c___+14_dirs->>n_unresolved_setTypedConfirmation: setTypedConfirmation
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: hapticDestructive
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: wait
  c___+2_dirs_·_hapticDestructive->>n_unresolved_setTimeout: setTimeout
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c___+14_dirs->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+14_dirs: error
  c___+14_dirs->>c___+14_dirs: clear
  c___+14_dirs->>c___+14_dirs: replace
  c___+14_dirs->>n_unresolved___mutateAsync: *.mutateAsync
  c___+14_dirs->>n_unresolved_logout: logout
  c___+14_dirs->>n_unresolved_resetSettings: resetSettings
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleDeleteAllData` | `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx` |
| 2 | 1 | `closeConfirmation` | `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx` |
| 3 | 2 | `unresolved::setConfirmationStep` | `` |
| 4 | 2 | `unresolved::setErrorMessage` | `` |
| 5 | 2 | `unresolved::setTypedConfirmation` | `` |
| 6 | 1 | `hapticDestructive` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 7 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 8 | 3 | `catch` | `` |
| 9 | 3 | `unresolved::feedback` | `` |
| 10 | 2 | `wait` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 11 | 3 | `unresolved::setTimeout` | `` |
| 12 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 13 | 1 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 14 | 1 | `error` | `` |
| 15 | 1 | `clear` | `` |
| 16 | 1 | `replace` | `` |
| 17 | 1 | `unresolved::*.mutateAsync` | `` |
| 18 | 1 | `unresolved::logout` | `` |
| 19 | 1 | `unresolved::resetSettings` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

