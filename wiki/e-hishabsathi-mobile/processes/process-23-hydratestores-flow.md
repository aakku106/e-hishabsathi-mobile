---
title: hydrateStores flow
process_id: process-23
steps: 27
---

# Process: hydrateStores flow

27 steps across 5 files. Entry: `e-hishabsathi-mobile/src/lib/hydration.ts::hydrateStores` (score 37.05).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_database_helpers_+4_dirs as database/helpers +4 dirs
  participant c_database_edge_+13_dirs as database/edge +13 dirs
  participant c___+1_dirs_·_ensureTransparencyCheck as . +1 dirs · ensureTransparencyCheck
  participant n_unresolved_listener as unresolved::listener
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant c_providers_+6_dirs as providers +6 dirs
  participant n_unresolved___isReduceTransparencyEnabled as unresolved::*.isReduceTransparencyEnabled
  participant c___+1_dirs_·_getDeviceTierInfo as . +1 dirs · getDeviceTierInfo
  participant n_unresolved_String as unresolved::String
  participant c_shared_utils_+2_dirs as shared/utils +2 dirs
  participant n_unresolved_isGlassEffectAPIAvailable as unresolved::isGlassEffectAPIAvailable
  participant n_unresolved_isLiquidGlassAvailable as unresolved::isLiquidGlassAvailable
  participant n_unresolved_set as unresolved::set
  participant c___+5_dirs_·_all as . +5 dirs · all
  participant n_unresolved___getState as unresolved::*.getState
  participant n_unresolved___hydrate as unresolved::*.hydrate

  Note over c_database_helpers_+4_dirs: entry → hydrateStores
  c_database_helpers_+4_dirs->>c_database_helpers_+4_dirs: getSetting
  c_database_helpers_+4_dirs->>c_database_edge_+13_dirs: getDatabase
  c_database_helpers_+4_dirs->>c_database_helpers_+4_dirs: parseFlag
  c_database_helpers_+4_dirs->>c___+1_dirs_·_ensureTransparencyCheck: resolveDeviceTierForDefaults
  c___+1_dirs_·_ensureTransparencyCheck->>c___+1_dirs_·_ensureTransparencyCheck: ensureTransparencyCheck
  c___+1_dirs_·_ensureTransparencyCheck->>c___+1_dirs_·_ensureTransparencyCheck: publish
  c___+1_dirs_·_ensureTransparencyCheck->>n_unresolved_listener: listener
  c___+1_dirs_·_ensureTransparencyCheck->>c___+1_dirs_·_ensureTransparencyCheck: addEventListener
  c___+1_dirs_·_ensureTransparencyCheck->>c___+1_dirs_·_ensureTransparencyCheck: resolve
  c___+1_dirs_·_ensureTransparencyCheck->>c___+2_dirs_·_hapticDestructive: catch
  c___+1_dirs_·_ensureTransparencyCheck->>c_providers_+6_dirs: then
  c___+1_dirs_·_ensureTransparencyCheck->>n_unresolved___isReduceTransparencyEnabled: *.isReduceTransparencyEnabled
  c___+1_dirs_·_ensureTransparencyCheck->>c___+1_dirs_·_getDeviceTierInfo: getDeviceTierSnapshot
  c___+1_dirs_·_getDeviceTierInfo->>c___+1_dirs_·_getDeviceTierInfo: resolveDeviceTier
  c___+1_dirs_·_getDeviceTierInfo->>c___+1_dirs_·_getDeviceTierInfo: getAndroidApi
  c___+1_dirs_·_getDeviceTierInfo->>c___+1_dirs_·_getDeviceTierInfo: parseInt
  c___+1_dirs_·_getDeviceTierInfo->>n_unresolved_String: String
  c___+1_dirs_·_getDeviceTierInfo->>c___+1_dirs_·_getDeviceTierInfo: getIosVersion
  c___+1_dirs_·_getDeviceTierInfo->>c_shared_utils_+2_dirs: parseFloat
  c___+1_dirs_·_getDeviceTierInfo->>n_unresolved_isGlassEffectAPIAvailable: isGlassEffectAPIAvailable
  c___+1_dirs_·_getDeviceTierInfo->>n_unresolved_isLiquidGlassAvailable: isLiquidGlassAvailable
  c_database_helpers_+4_dirs->>c_database_helpers_+4_dirs: useSettingsStore.hydrate
  c_database_helpers_+4_dirs->>n_unresolved_set: set
  c_database_helpers_+4_dirs->>c___+5_dirs_·_all: all
  c_database_helpers_+4_dirs->>n_unresolved___getState: *.getState
  c_database_helpers_+4_dirs->>n_unresolved___hydrate: *.hydrate
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `hydrateStores` | `e-hishabsathi-mobile/src/lib/hydration.ts` |
| 2 | 1 | `getSetting` | `e-hishabsathi-mobile/src/database/helpers/settings.ts` |
| 3 | 2 | `getDatabase` | `e-hishabsathi-mobile/src/database/sqlite.ts` |
| 4 | 1 | `parseFlag` | `e-hishabsathi-mobile/src/lib/hydration.ts` |
| 5 | 1 | `resolveDeviceTierForDefaults` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 6 | 2 | `ensureTransparencyCheck` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 7 | 3 | `publish` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 8 | 4 | `unresolved::listener` | `` |
| 9 | 3 | `addEventListener` | `` |
| 10 | 3 | `resolve` | `` |
| 11 | 3 | `catch` | `` |
| 12 | 3 | `then` | `` |
| 13 | 3 | `unresolved::*.isReduceTransparencyEnabled` | `` |
| 14 | 2 | `getDeviceTierSnapshot` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 15 | 3 | `resolveDeviceTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 16 | 4 | `getAndroidApi` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 17 | 5 | `parseInt` | `` |
| 18 | 5 | `unresolved::String` | `` |
| 19 | 4 | `getIosVersion` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 20 | 5 | `parseFloat` | `` |
| 21 | 4 | `unresolved::isGlassEffectAPIAvailable` | `` |
| 22 | 4 | `unresolved::isLiquidGlassAvailable` | `` |
| 23 | 1 | `useSettingsStore.hydrate` | `e-hishabsathi-mobile/src/store/settings.store.ts` |
| 24 | 2 | `unresolved::set` | `` |
| 25 | 1 | `all` | `` |
| 26 | 1 | `unresolved::*.getState` | `` |
| 27 | 1 | `unresolved::*.hydrate` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/database/helpers/settings.ts`
- `e-hishabsathi-mobile/src/database/sqlite.ts`
- `e-hishabsathi-mobile/src/lib/hydration.ts`
- `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts`
- `e-hishabsathi-mobile/src/store/settings.store.ts`

