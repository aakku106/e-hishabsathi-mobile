---
title: continue handling
process_id: process-37
steps: 9
---

# Process: continue handling

9 steps across 3 files. Entry: `e-hishabsathi-mobile/src/features/business/onboarding/OnboardingScreen.tsx::handleContinue` (score 27.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+14_dirs as . +14 dirs
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved___mutate as unresolved::*.mutate
  participant n_unresolved_setError as unresolved::setError

  Note over c___+14_dirs: entry → handleContinue
  c___+14_dirs->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c___+14_dirs->>c___+14_dirs: trim
  c___+14_dirs->>n_unresolved___mutate: *.mutate
  c___+14_dirs->>n_unresolved_setError: setError
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleContinue` | `e-hishabsathi-mobile/src/features/business/onboarding/OnboardingScreen.tsx` |
| 2 | 1 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 3 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 4 | 3 | `catch` | `` |
| 5 | 3 | `unresolved::feedback` | `` |
| 6 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 7 | 1 | `trim` | `` |
| 8 | 1 | `unresolved::*.mutate` | `` |
| 9 | 1 | `unresolved::setError` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/business/onboarding/OnboardingScreen.tsx`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

