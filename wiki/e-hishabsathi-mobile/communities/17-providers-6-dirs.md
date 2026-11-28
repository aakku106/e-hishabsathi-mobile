---
title: providers +6 dirs
community_id: community-6
symbols: 31
files: 9
---

# providers +6 dirs

31 symbols across 9 files | 83% cohesion | Community `community-6`

## Files

| File | Symbols |
|------|---------|
| `` | info, then, warn |
| `e-hishabsathi-mobile/src/app/_layout.tsx` | RootLayout |
| `e-hishabsathi-mobile/src/database/migrations/index.ts` | currentVersion, db, error, migrateDatabase, migration, pending, row |
| `e-hishabsathi-mobile/src/database/seeds/index.ts` | db, sales, seedDatabase |
| `e-hishabsathi-mobile/src/database/sqlite.ts` | closeDatabase, db, db, enableForeignKeys, error, initDatabase, row |
| `e-hishabsathi-mobile/src/providers/QueryProvider.tsx` | QueryProvider, client |
| `e-hishabsathi-mobile/src/providers/SQLiteProvider.tsx` | SQLiteProvider, setValue, value |
| `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` | ThemeProvider, isDark, mode, systemScheme |
| `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts` | SQLiteContext |

## Entry Points

- `e-hishabsathi-mobile/src/providers/SQLiteProvider.tsx::SQLiteProvider`

## Execution Flows

- [hydrateStores flow](../processes/process-23-hydratestores-flow.md) — 27 steps from `e-hishabsathi-mobile/src/lib/hydration.ts::hydrateStores`
- [SQLiteProvider flow](../processes/process-33-sqliteprovider-flow.md) — 24 steps from `e-hishabsathi-mobile/src/providers/SQLiteProvider.tsx::SQLiteProvider`

## Connected Communities

| Community | Cross-edges |
|-----------|-------------|
| [. +14 dirs](../communities/2-14-dirs.md) | 2 |
| [. +2 dirs · hapticDestructive](../index.md) | 2 |
| [. +1 dirs · isWebDatabaseLockError](../index.md) | 1 |
| [. +2 dirs · Dropdown](../communities/20-2-dirs-dropdown.md) | 1 |
| [settings/pages +19 dirs](../communities/1-settings-pages-19-dirs.md) | 1 |

## How to Explore

```
get_communities with id: "community-6"
smart_context with task: "understand providers +6 dirs"
find_usages with id: "e-hishabsathi-mobile/src/providers/SQLiteProvider.tsx::SQLiteProvider"
```
