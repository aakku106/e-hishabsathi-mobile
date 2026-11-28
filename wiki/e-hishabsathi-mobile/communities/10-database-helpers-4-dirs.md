---
title: database/helpers +4 dirs
community_id: community-78
symbols: 46
files: 5
---

# database/helpers +4 dirs

46 symbols across 5 files | 95% cohesion | Community `community-78`

## Files

| File | Symbols |
|------|---------|
| `e-hishabsathi-mobile/src/database/helpers/settings.ts` | db, getSetting, key, row |
| `e-hishabsathi-mobile/src/features/ai/components/AIAssistant.tsx` | AIAssistantProps |
| `e-hishabsathi-mobile/src/lib/hydration.ts` | aiAssistant, aiBuy, aiDashboard, aiSales, aiUdharo, aiVoiceBuy, aiVoiceEntry, aiVoiceSales, ... |
| `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` | Theme, ThemeMode |
| `e-hishabsathi-mobile/src/store/settings.store.ts` | AiAssistantSettings, AiVoiceEntryPage, AiVoiceEntrySettings, PageKey, PageSettings, RecentEntriesSettings, SettingsState, language, ... |

## Entry Points

- `e-hishabsathi-mobile/src/lib/hydration.ts::hydrateStores`

## Execution Flows

- [hydrateStores flow](../processes/process-23-hydratestores-flow.md) — 27 steps from `e-hishabsathi-mobile/src/lib/hydration.ts::hydrateStores`

## Connected Communities

| Community | Cross-edges |
|-----------|-------------|
| [. +1 dirs · ensureTransparencyCheck](../index.md) | 1 |
| [. +5 dirs · all](../communities/16-5-dirs-all.md) | 1 |
| [database/edge +13 dirs](../communities/5-database-edge-13-dirs.md) | 1 |

## How to Explore

```
get_communities with id: "community-78"
smart_context with task: "understand database/helpers +4 dirs"
find_usages with id: "e-hishabsathi-mobile/src/lib/hydration.ts::hydrateStores"
```
