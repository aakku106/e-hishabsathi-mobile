---
name: gortex-5-dirs-migratedatabase
description: "Work in the . +5 dirs · migrateDatabase area — 24 symbols across 6 files (82% cohesion)"
---

# . +5 dirs · migrateDatabase

24 symbols | 6 files | 82% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/database/migrations/index.ts`
- `src/database/seeds/index.ts`
- `src/database/sqlite.ts`
- `src/providers/SQLiteProvider.tsx`
- `src/shared/hooks/useSQLite.ts`

## Key Files

| File | Symbols |
|------|---------|
| `` | info, warn, then |
| `src/database/migrations/index.ts` | pending, currentVersion, migration, row, migrateDatabase, ... |
| `src/database/seeds/index.ts` | seedDatabase, db, sales |
| `src/database/sqlite.ts` | initDatabase, enableForeignKeys, row, closeDatabase, db, ... |
| `src/providers/SQLiteProvider.tsx` | value, setValue, SQLiteProvider |
| `src/shared/hooks/useSQLite.ts` | SQLiteContext |

## Entry Points

- `src/providers/SQLiteProvider.tsx::SQLiteProvider`

## Connected Communities

- **. +6 dirs · trim** (2 cross-edges)
- **. +4 dirs · hapticDestructive** (2 cross-edges)
- **. +2 dirs · Dropdown** (1 cross-edges)
- **. +1 dirs · isWebDatabaseLockError** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-11")
explore(operation:"context", task:"understand . +5 dirs · migrateDatabase", format:"gcx")
relations(operation:"usages", target:{symbol:"src/providers/SQLiteProvider.tsx::SQLiteProvider"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
