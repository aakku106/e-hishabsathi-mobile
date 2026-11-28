---
title: voiceInput handling
process_id: process-7
steps: 19
---

# Process: voiceInput handling

19 steps across 3 files. Entry: `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx::handleVoiceInput` (score 108.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+14_dirs as . +14 dirs
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved___alert as unresolved::*.alert
  participant n_unresolved___start as unresolved::*.start
  participant n_unresolved___stop as unresolved::*.stop
  participant n_unresolved_Boolean as unresolved::Boolean
  participant n_unresolved_setAmount as unresolved::setAmount
  participant n_unresolved_setDueDate as unresolved::setDueDate
  participant n_unresolved_setIsListening as unresolved::setIsListening
  participant n_unresolved_setName as unresolved::setName
  participant n_unresolved_setPhoneNumber as unresolved::setPhoneNumber
  participant n_unresolved_setShowMore as unresolved::setShowMore

  Note over c___+14_dirs: entry → handleVoiceInput
  c___+14_dirs->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c___+14_dirs->>c___+14_dirs: match
  c___+14_dirs->>c___+14_dirs: replace
  c___+14_dirs->>c___+14_dirs: trim
  c___+14_dirs->>n_unresolved___alert: *.alert
  c___+14_dirs->>n_unresolved___start: *.start
  c___+14_dirs->>n_unresolved___stop: *.stop
  c___+14_dirs->>n_unresolved_Boolean: Boolean
  c___+14_dirs->>n_unresolved_setAmount: setAmount
  c___+14_dirs->>n_unresolved_setDueDate: setDueDate
  c___+14_dirs->>n_unresolved_setIsListening: setIsListening
  c___+14_dirs->>n_unresolved_setName: setName
  c___+14_dirs->>n_unresolved_setPhoneNumber: setPhoneNumber
  c___+14_dirs->>n_unresolved_setShowMore: setShowMore
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleVoiceInput` | `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx` |
| 2 | 1 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 3 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 4 | 3 | `catch` | `` |
| 5 | 3 | `unresolved::feedback` | `` |
| 6 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 7 | 1 | `match` | `` |
| 8 | 1 | `replace` | `` |
| 9 | 1 | `trim` | `` |
| 10 | 1 | `unresolved::*.alert` | `` |
| 11 | 1 | `unresolved::*.start` | `` |
| 12 | 1 | `unresolved::*.stop` | `` |
| 13 | 1 | `unresolved::Boolean` | `` |
| 14 | 1 | `unresolved::setAmount` | `` |
| 15 | 1 | `unresolved::setDueDate` | `` |
| 16 | 1 | `unresolved::setIsListening` | `` |
| 17 | 1 | `unresolved::setName` | `` |
| 18 | 1 | `unresolved::setPhoneNumber` | `` |
| 19 | 1 | `unresolved::setShowMore` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

