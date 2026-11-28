---
name: gortex-database-helpers-4-dirs
description: "Work in the database/helpers +4 dirs area — 46 symbols across 5 files (95% cohesion)"
---

# database/helpers +4 dirs

46 symbols | 5 files | 95% cohesion

## When to Use

Use this skill when working on files in:
- `src/database/helpers/settings.ts`
- `src/features/ai/components/AIAssistant.tsx`
- `src/lib/hydration.ts`
- `src/providers/ThemeProvider.tsx`
- `src/store/settings.store.ts`

## Key Files

| File | Symbols |
|------|---------|
| `src/database/helpers/settings.ts` | db, getSetting, key, row |
| `src/features/ai/components/AIAssistant.tsx` | AIAssistantProps |
| `src/lib/hydration.ts` | username, aiVoiceUdharo, pan, guest, tabSwipe, ... |
| `src/providers/ThemeProvider.tsx` | Theme, ThemeMode |
| `src/store/settings.store.ts` | AiAssistantSettings, PageKey, useSettingsStore.hydrate, SettingsState, pageSettings, ... |

## Entry Points

- `src/lib/hydration.ts::hydrateStores`

## Connected Communities

- **database/edge +13 dirs** (1 cross-edges)
- **. +6 dirs · InventoryScreen** (1 cross-edges)
- **. +1 dirs · ensureTransparencyCheck** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-95")
explore(operation:"context", task:"understand database/helpers +4 dirs", format:"gcx")
relations(operation:"usages", target:{symbol:"src/lib/hydration.ts::hydrateStores"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
