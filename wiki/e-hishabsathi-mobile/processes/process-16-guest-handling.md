---
title: guest handling
process_id: process-16
steps: 17
---

# Process: guest handling

17 steps across 6 files. Entry: `e-hishabsathi-mobile/src/features/auth/Login.tsx::handleGuest` (score 45.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+14_dirs as . +14 dirs
  participant c_database_helpers_+2_dirs as database/helpers +2 dirs
  participant c_database_edge_+13_dirs as database/edge +13 dirs
  participant n_unresolved___runAsync as unresolved::*.runAsync
  participant n_unresolved_String as unresolved::String
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant c_settings_pages_+8_dirs as settings/pages +8 dirs
  participant n_unresolved_loginAsGuest as unresolved::loginAsGuest
  participant n_unresolved_setError as unresolved::setError
  participant n_unresolved_setIsSubmitting as unresolved::setIsSubmitting

  Note over c___+14_dirs: entry → handleGuest
  c___+14_dirs->>c___+14_dirs: persistGuestSession
  c___+14_dirs->>c_database_helpers_+2_dirs: setSetting
  c_database_helpers_+2_dirs->>c_database_edge_+13_dirs: getDatabase
  c_database_helpers_+2_dirs->>n_unresolved___runAsync: *.runAsync
  c___+14_dirs->>n_unresolved_String: String
  c___+14_dirs->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c___+14_dirs->>c_settings_pages_+8_dirs: hapticSelection
  c___+14_dirs->>c___+14_dirs: error
  c___+14_dirs->>c___+14_dirs: replace
  c___+14_dirs->>n_unresolved_loginAsGuest: loginAsGuest
  c___+14_dirs->>n_unresolved_setError: setError
  c___+14_dirs->>n_unresolved_setIsSubmitting: setIsSubmitting
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleGuest` | `e-hishabsathi-mobile/src/features/auth/Login.tsx` |
| 2 | 1 | `persistGuestSession` | `e-hishabsathi-mobile/src/lib/hydration.ts` |
| 3 | 2 | `setSetting` | `e-hishabsathi-mobile/src/database/helpers/settings.ts` |
| 4 | 3 | `getDatabase` | `e-hishabsathi-mobile/src/database/sqlite.ts` |
| 5 | 3 | `unresolved::*.runAsync` | `` |
| 6 | 2 | `unresolved::String` | `` |
| 7 | 1 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 8 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 9 | 3 | `catch` | `` |
| 10 | 3 | `unresolved::feedback` | `` |
| 11 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 12 | 1 | `hapticSelection` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 13 | 1 | `error` | `` |
| 14 | 1 | `replace` | `` |
| 15 | 1 | `unresolved::loginAsGuest` | `` |
| 16 | 1 | `unresolved::setError` | `` |
| 17 | 1 | `unresolved::setIsSubmitting` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/database/helpers/settings.ts`
- `e-hishabsathi-mobile/src/database/sqlite.ts`
- `e-hishabsathi-mobile/src/features/auth/Login.tsx`
- `e-hishabsathi-mobile/src/lib/hydration.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

