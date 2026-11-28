---
title: submit handling
process_id: process-30
steps: 11
---

# Process: submit handling

11 steps across 3 files. Entry: `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::handleSubmit` (score 31.50).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_shared_utils_+2_dirs as shared/utils +2 dirs
  participant c___+14_dirs as . +14 dirs
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved___mutate as unresolved::*.mutate
  participant n_unresolved___safeParse as unresolved::*.safeParse
  participant n_unresolved_String as unresolved::String
  participant n_unresolved_setErrors as unresolved::setErrors

  Note over c_shared_utils_+2_dirs: entry → handleSubmit
  c_shared_utils_+2_dirs->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c_shared_utils_+2_dirs->>c_shared_utils_+2_dirs: parseFloat
  c_shared_utils_+2_dirs->>n_unresolved___mutate: *.mutate
  c_shared_utils_+2_dirs->>n_unresolved___safeParse: *.safeParse
  c_shared_utils_+2_dirs->>n_unresolved_String: String
  c_shared_utils_+2_dirs->>n_unresolved_setErrors: setErrors
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleSubmit` | `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx` |
| 2 | 1 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 3 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 4 | 3 | `catch` | `` |
| 5 | 3 | `unresolved::feedback` | `` |
| 6 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 7 | 1 | `parseFloat` | `` |
| 8 | 1 | `unresolved::*.mutate` | `` |
| 9 | 1 | `unresolved::*.safeParse` | `` |
| 10 | 1 | `unresolved::String` | `` |
| 11 | 1 | `unresolved::setErrors` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

