---
title: SQLiteProvider flow
process_id: process-33
steps: 24
---

# Process: SQLiteProvider flow

24 steps across 4 files. Entry: `e-hishabsathi-mobile/src/providers/SQLiteProvider.tsx::SQLiteProvider` (score 30.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_providers_+6_dirs as providers +6 dirs
  participant n_unresolved___closeAsync as unresolved::*.closeAsync
  participant c___+2_dirs_·_Dropdown as . +2 dirs · Dropdown
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved___execAsync as unresolved::*.execAsync
  participant n_unresolved___withTransactionAsync as unresolved::*.withTransactionAsync
  participant n_unresolved___runAsync as unresolved::*.runAsync
  participant c___+1_dirs_·_isWebDatabaseLockError as . +1 dirs · isWebDatabaseLockError
  participant n_unresolved_String as unresolved::String
  participant n_unresolved_openDatabaseAsync as unresolved::openDatabaseAsync
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_setValue as unresolved::setValue
  participant n_unresolved_useEffect as unresolved::useEffect
  participant n_unresolved_useState as unresolved::useState

  Note over c_providers_+6_dirs: entry → SQLiteProvider
  c_providers_+6_dirs->>c_providers_+6_dirs: closeDatabase
  c_providers_+6_dirs->>n_unresolved___closeAsync: *.closeAsync
  c_providers_+6_dirs->>c_providers_+6_dirs: initDatabase
  c_providers_+6_dirs->>c_providers_+6_dirs: migrateDatabase
  c_providers_+6_dirs->>c___+2_dirs_·_Dropdown: filter
  c_providers_+6_dirs->>c___+14_dirs: error
  c_providers_+6_dirs->>c_providers_+6_dirs: info
  c_providers_+6_dirs->>c_providers_+6_dirs: warn
  c_providers_+6_dirs->>n_unresolved___execAsync: *.execAsync
  c_providers_+6_dirs->>n_unresolved___withTransactionAsync: *.withTransactionAsync
  c_providers_+6_dirs->>c_providers_+6_dirs: seedDatabase
  c_providers_+6_dirs->>n_unresolved___runAsync: *.runAsync
  c_providers_+6_dirs->>c_providers_+6_dirs: enableForeignKeys
  c_providers_+6_dirs->>c___+1_dirs_·_isWebDatabaseLockError: openDatabase
  c___+1_dirs_·_isWebDatabaseLockError->>c___+1_dirs_·_isWebDatabaseLockError: isWebDatabaseLockError
  c___+1_dirs_·_isWebDatabaseLockError->>c___+1_dirs_·_isWebDatabaseLockError: includes
  c___+1_dirs_·_isWebDatabaseLockError->>n_unresolved_String: String
  c___+1_dirs_·_isWebDatabaseLockError->>n_unresolved_openDatabaseAsync: openDatabaseAsync
  c_providers_+6_dirs->>c___+2_dirs_·_hapticDestructive: catch
  c_providers_+6_dirs->>c_providers_+6_dirs: then
  c_providers_+6_dirs->>n_unresolved_setValue: setValue
  c_providers_+6_dirs->>n_unresolved_useEffect: useEffect
  c_providers_+6_dirs->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `SQLiteProvider` | `e-hishabsathi-mobile/src/providers/SQLiteProvider.tsx` |
| 2 | 1 | `closeDatabase` | `e-hishabsathi-mobile/src/database/sqlite.ts` |
| 3 | 2 | `unresolved::*.closeAsync` | `` |
| 4 | 1 | `initDatabase` | `e-hishabsathi-mobile/src/database/sqlite.ts` |
| 5 | 2 | `migrateDatabase` | `e-hishabsathi-mobile/src/database/migrations/index.ts` |
| 6 | 3 | `filter` | `` |
| 7 | 3 | `error` | `` |
| 8 | 3 | `info` | `` |
| 9 | 3 | `warn` | `` |
| 10 | 3 | `unresolved::*.execAsync` | `` |
| 11 | 3 | `unresolved::*.withTransactionAsync` | `` |
| 12 | 2 | `seedDatabase` | `e-hishabsathi-mobile/src/database/seeds/index.ts` |
| 13 | 3 | `unresolved::*.runAsync` | `` |
| 14 | 2 | `enableForeignKeys` | `e-hishabsathi-mobile/src/database/sqlite.ts` |
| 15 | 2 | `openDatabase` | `e-hishabsathi-mobile/src/database/sqlite.ts` |
| 16 | 3 | `isWebDatabaseLockError` | `e-hishabsathi-mobile/src/database/sqlite.ts` |
| 17 | 4 | `includes` | `` |
| 18 | 4 | `unresolved::String` | `` |
| 19 | 3 | `unresolved::openDatabaseAsync` | `` |
| 20 | 2 | `catch` | `` |
| 21 | 1 | `then` | `` |
| 22 | 1 | `unresolved::setValue` | `` |
| 23 | 1 | `unresolved::useEffect` | `` |
| 24 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/database/migrations/index.ts`
- `e-hishabsathi-mobile/src/database/seeds/index.ts`
- `e-hishabsathi-mobile/src/database/sqlite.ts`
- `e-hishabsathi-mobile/src/providers/SQLiteProvider.tsx`

