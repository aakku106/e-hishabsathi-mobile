---
title: SwipeableTabScreen flow
process_id: process-45
steps: 15
---

# Process: SwipeableTabScreen flow

15 steps across 3 files. Entry: `e-hishabsathi-mobile/src/shared/components/TabBar/SwipeableTabScreen.tsx::SwipeableTabScreen` (score 27.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+1_dirs_·_SwipeableTabScreen as . +1 dirs · SwipeableTabScreen
  participant c_settings_pages_+8_dirs as settings/pages +8 dirs
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved_onNavigate as unresolved::onNavigate
  participant n_unresolved___Pan as unresolved::*.Pan
  participant n_unresolved___activeOffsetX as unresolved::*.activeOffsetX
  participant n_unresolved___enabled as unresolved::*.enabled
  participant n_unresolved___failOffsetY as unresolved::*.failOffsetY
  participant n_unresolved___onEnd as unresolved::*.onEnd
  participant n_unresolved___runOnJS as unresolved::*.runOnJS

  Note over c___+1_dirs_·_SwipeableTabScreen: entry → SwipeableTabScreen
  c___+1_dirs_·_SwipeableTabScreen->>c___+1_dirs_·_SwipeableTabScreen: goTo
  c___+1_dirs_·_SwipeableTabScreen->>c_settings_pages_+8_dirs: hapticSelection
  c_settings_pages_+8_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c_settings_pages_+8_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c___+1_dirs_·_SwipeableTabScreen->>n_unresolved_onNavigate: onNavigate
  c___+1_dirs_·_SwipeableTabScreen->>c___+1_dirs_·_SwipeableTabScreen: indexOf
  c___+1_dirs_·_SwipeableTabScreen->>n_unresolved___Pan: *.Pan
  c___+1_dirs_·_SwipeableTabScreen->>n_unresolved___activeOffsetX: *.activeOffsetX
  c___+1_dirs_·_SwipeableTabScreen->>n_unresolved___enabled: *.enabled
  c___+1_dirs_·_SwipeableTabScreen->>n_unresolved___failOffsetY: *.failOffsetY
  c___+1_dirs_·_SwipeableTabScreen->>n_unresolved___onEnd: *.onEnd
  c___+1_dirs_·_SwipeableTabScreen->>n_unresolved___runOnJS: *.runOnJS
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `SwipeableTabScreen` | `e-hishabsathi-mobile/src/shared/components/TabBar/SwipeableTabScreen.tsx` |
| 2 | 1 | `goTo` | `e-hishabsathi-mobile/src/shared/components/TabBar/SwipeableTabScreen.tsx` |
| 3 | 2 | `hapticSelection` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 4 | 3 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 5 | 4 | `catch` | `` |
| 6 | 4 | `unresolved::feedback` | `` |
| 7 | 3 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 8 | 2 | `unresolved::onNavigate` | `` |
| 9 | 1 | `indexOf` | `` |
| 10 | 1 | `unresolved::*.Pan` | `` |
| 11 | 1 | `unresolved::*.activeOffsetX` | `` |
| 12 | 1 | `unresolved::*.enabled` | `` |
| 13 | 1 | `unresolved::*.failOffsetY` | `` |
| 14 | 1 | `unresolved::*.onEnd` | `` |
| 15 | 1 | `unresolved::*.runOnJS` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/shared/components/TabBar/SwipeableTabScreen.tsx`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

