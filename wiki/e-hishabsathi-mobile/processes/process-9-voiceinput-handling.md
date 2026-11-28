---
title: voiceInput handling
process_id: process-9
steps: 15
---

# Process: voiceInput handling

15 steps across 3 files. Entry: `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::handleVoiceInput` (score 85.50).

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
  participant n_unresolved_setIsListening as unresolved::setIsListening
  participant n_unresolved_setPrice as unresolved::setPrice
  participant n_unresolved_setProduct as unresolved::setProduct
  participant n_unresolved_setQuantity as unresolved::setQuantity

  Note over c___+14_dirs: entry → handleVoiceInput
  c___+14_dirs->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c___+14_dirs->>c___+14_dirs: match
  c___+14_dirs->>c___+14_dirs: trim
  c___+14_dirs->>n_unresolved___alert: *.alert
  c___+14_dirs->>n_unresolved___start: *.start
  c___+14_dirs->>n_unresolved___stop: *.stop
  c___+14_dirs->>n_unresolved_setIsListening: setIsListening
  c___+14_dirs->>n_unresolved_setPrice: setPrice
  c___+14_dirs->>n_unresolved_setProduct: setProduct
  c___+14_dirs->>n_unresolved_setQuantity: setQuantity
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleVoiceInput` | `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx` |
| 2 | 1 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 3 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 4 | 3 | `catch` | `` |
| 5 | 3 | `unresolved::feedback` | `` |
| 6 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 7 | 1 | `match` | `` |
| 8 | 1 | `trim` | `` |
| 9 | 1 | `unresolved::*.alert` | `` |
| 10 | 1 | `unresolved::*.start` | `` |
| 11 | 1 | `unresolved::*.stop` | `` |
| 12 | 1 | `unresolved::setIsListening` | `` |
| 13 | 1 | `unresolved::setPrice` | `` |
| 14 | 1 | `unresolved::setProduct` | `` |
| 15 | 1 | `unresolved::setQuantity` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

