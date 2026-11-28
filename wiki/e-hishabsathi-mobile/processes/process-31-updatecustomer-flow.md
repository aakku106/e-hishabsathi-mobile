---
title: updateCustomer flow
process_id: process-31
steps: 5
---

# Process: updateCustomer flow

5 steps across 2 files. Entry: `e-hishabsathi-mobile/src/database/edge/udaaroCustomers.ts::updateCustomer` (score 30.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+3_dirs_·_SettingsScreen as . +3 dirs · SettingsScreen
  participant c_database_edge_+13_dirs as database/edge +13 dirs
  participant n_unresolved___join as unresolved::*.join
  participant n_unresolved___runAsync as unresolved::*.runAsync

  Note over c___+3_dirs_·_SettingsScreen: entry → updateCustomer
  c___+3_dirs_·_SettingsScreen->>c_database_edge_+13_dirs: getDatabase
  c___+3_dirs_·_SettingsScreen->>c___+3_dirs_·_SettingsScreen: push
  c___+3_dirs_·_SettingsScreen->>n_unresolved___join: *.join
  c___+3_dirs_·_SettingsScreen->>n_unresolved___runAsync: *.runAsync
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `updateCustomer` | `e-hishabsathi-mobile/src/database/edge/udaaroCustomers.ts` |
| 2 | 1 | `getDatabase` | `e-hishabsathi-mobile/src/database/sqlite.ts` |
| 3 | 1 | `push` | `` |
| 4 | 1 | `unresolved::*.join` | `` |
| 5 | 1 | `unresolved::*.runAsync` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/database/edge/udaaroCustomers.ts`
- `e-hishabsathi-mobile/src/database/sqlite.ts`

