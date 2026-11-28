---
title: voiceInput handling
process_id: process-34
steps: 17
---

# Process: voiceInput handling

17 steps across 3 files. Entry: `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::handleVoiceInput` (score 29.25).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+14_dirs as . +14 dirs
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant n_unresolved_setProducts as unresolved::setProducts
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved___alert as unresolved::*.alert
  participant n_unresolved___start as unresolved::*.start
  participant n_unresolved___stop as unresolved::*.stop
  participant n_unresolved_setListeningProductId as unresolved::setListeningProductId

  Note over c___+14_dirs: entry → handleVoiceInput
  c___+14_dirs->>c___+14_dirs: handleUpdateProduct
  c___+14_dirs->>c___+5_dirs_·_withAlpha: find
  c___+14_dirs->>c_database_edge_+12_dirs: map
  c___+14_dirs->>c___+5_dirs_·_withAlpha: toLowerCase
  c___+14_dirs->>c___+14_dirs: trim
  c___+14_dirs->>n_unresolved_setProducts: setProducts
  c___+14_dirs->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c___+14_dirs->>c___+14_dirs: match
  c___+14_dirs->>n_unresolved___alert: *.alert
  c___+14_dirs->>n_unresolved___start: *.start
  c___+14_dirs->>n_unresolved___stop: *.stop
  c___+14_dirs->>n_unresolved_setListeningProductId: setListeningProductId
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleVoiceInput` | `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` |
| 2 | 1 | `handleUpdateProduct` | `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` |
| 3 | 2 | `find` | `` |
| 4 | 2 | `map` | `` |
| 5 | 2 | `toLowerCase` | `` |
| 6 | 2 | `trim` | `` |
| 7 | 2 | `unresolved::setProducts` | `` |
| 8 | 1 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 9 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 10 | 3 | `catch` | `` |
| 11 | 3 | `unresolved::feedback` | `` |
| 12 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 13 | 1 | `match` | `` |
| 14 | 1 | `unresolved::*.alert` | `` |
| 15 | 1 | `unresolved::*.start` | `` |
| 16 | 1 | `unresolved::*.stop` | `` |
| 17 | 1 | `unresolved::setListeningProductId` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

