---
title: logout handling
process_id: process-11
steps: 20
---

# Process: logout handling

20 steps across 6 files. Entry: `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx::handleLogout` (score 58.50).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+14_dirs as . +14 dirs
  participant c_database_edge_+13_dirs as database/edge +13 dirs
  participant n_unresolved___runAsync as unresolved::*.runAsync
  participant c_settings_pages_+8_dirs as settings/pages +8 dirs
  participant n_unresolved___alert as unresolved::*.alert
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved_setTimeout as unresolved::setTimeout
  participant c___+5_dirs_·_all as . +5 dirs · all
  participant n_unresolved_logout as unresolved::logout
  participant n_unresolved_setLogoutPending as unresolved::setLogoutPending
  participant n_unresolved_setLogoutVisible as unresolved::setLogoutVisible

  Note over c___+14_dirs: entry → handleLogout
  c___+14_dirs->>c___+14_dirs: removeSetting
  c___+14_dirs->>c_database_edge_+13_dirs: getDatabase
  c___+14_dirs->>n_unresolved___runAsync: *.runAsync
  c___+14_dirs->>c_settings_pages_+8_dirs: notify
  c_settings_pages_+8_dirs->>n_unresolved___alert: *.alert
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: hapticDestructive
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: wait
  c___+2_dirs_·_hapticDestructive->>n_unresolved_setTimeout: setTimeout
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c___+14_dirs->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+14_dirs: error
  c___+14_dirs->>c___+5_dirs_·_all: all
  c___+14_dirs->>c___+14_dirs: replace
  c___+14_dirs->>n_unresolved_logout: logout
  c___+14_dirs->>n_unresolved_setLogoutPending: setLogoutPending
  c___+14_dirs->>n_unresolved_setLogoutVisible: setLogoutVisible
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleLogout` | `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx` |
| 2 | 1 | `removeSetting` | `e-hishabsathi-mobile/src/database/helpers/settings.ts` |
| 3 | 2 | `getDatabase` | `e-hishabsathi-mobile/src/database/sqlite.ts` |
| 4 | 2 | `unresolved::*.runAsync` | `` |
| 5 | 1 | `notify` | `e-hishabsathi-mobile/src/shared/utils/dialogs.ts` |
| 6 | 2 | `unresolved::*.alert` | `` |
| 7 | 1 | `hapticDestructive` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 8 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 9 | 3 | `catch` | `` |
| 10 | 3 | `unresolved::feedback` | `` |
| 11 | 2 | `wait` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 12 | 3 | `unresolved::setTimeout` | `` |
| 13 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 14 | 1 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 15 | 1 | `error` | `` |
| 16 | 1 | `all` | `` |
| 17 | 1 | `replace` | `` |
| 18 | 1 | `unresolved::logout` | `` |
| 19 | 1 | `unresolved::setLogoutPending` | `` |
| 20 | 1 | `unresolved::setLogoutVisible` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/database/helpers/settings.ts`
- `e-hishabsathi-mobile/src/database/sqlite.ts`
- `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx`
- `e-hishabsathi-mobile/src/shared/utils/dialogs.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

