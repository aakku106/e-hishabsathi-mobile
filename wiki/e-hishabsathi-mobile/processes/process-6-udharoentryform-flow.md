---
title: UdharoEntryForm flow
process_id: process-6
steps: 42
---

# Process: UdharoEntryForm flow

42 steps across 9 files. Entry: `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx::UdharoEntryForm` (score 111.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant c_ai_components_+11_dirs as ai/components +11 dirs
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved___join as unresolved::*.join
  participant n_unresolved___max as unresolved::*.max
  participant n_unresolved___min as unresolved::*.min
  participant n_unresolved_parseInt as unresolved::parseInt
  participant c___+3_dirs_·_SettingsScreen as . +3 dirs · SettingsScreen
  participant n_unresolved___round as unresolved::*.round
  participant c___+5_dirs_·_all as . +5 dirs · all
  participant n_unresolved_useMutation as unresolved::useMutation
  participant n_unresolved_useQueryClient as unresolved::useQueryClient
  participant n_unresolved_useQuery as unresolved::useQuery
  participant c___+5_dirs_·_AIOverlay as . +5 dirs · AIOverlay
  participant n_unresolved_useContext as unresolved::useContext
  participant n_unresolved_useSyncExternalStore as unresolved::useSyncExternalStore
  participant c_features_inventory_+7_dirs as features/inventory +7 dirs
  participant c_shared_utils_+2_dirs as shared/utils +2 dirs
  participant n_unresolved___toLocaleString as unresolved::*.toLocaleString
  participant n_unresolved_setShowMore as unresolved::setShowMore
  participant n_unresolved_useMemo as unresolved::useMemo
  participant n_unresolved_useRef as unresolved::useRef
  participant n_unresolved_useState as unresolved::useState

  Note over c_settings_pages_+19_dirs: entry → UdharoEntryForm
  c_settings_pages_+19_dirs->>c_ai_components_+11_dirs: createStyles
  c_ai_components_+11_dirs->>c_ai_components_+11_dirs: tierBoxShadow
  c_ai_components_+11_dirs->>c_ai_components_+11_dirs: boxShadow
  c_ai_components_+11_dirs->>c___+5_dirs_·_withAlpha: withAlpha
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: slice
  c___+5_dirs_·_withAlpha->>c_database_edge_+12_dirs: map
  c___+5_dirs_·_withAlpha->>c___+14_dirs: match
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: split
  c___+5_dirs_·_withAlpha->>c___+14_dirs: trim
  c___+5_dirs_·_withAlpha->>n_unresolved___join: *.join
  c___+5_dirs_·_withAlpha->>n_unresolved___max: *.max
  c___+5_dirs_·_withAlpha->>n_unresolved___min: *.min
  c___+5_dirs_·_withAlpha->>n_unresolved_parseInt: parseInt
  c_ai_components_+11_dirs->>c___+3_dirs_·_SettingsScreen: push
  c_ai_components_+11_dirs->>n_unresolved___round: *.round
  c_ai_components_+11_dirs->>c_ai_components_+11_dirs: create
  c_settings_pages_+19_dirs->>c___+5_dirs_·_all: useCreateUdharoEntry
  c___+5_dirs_·_all->>n_unresolved_useMutation: useMutation
  c___+5_dirs_·_all->>n_unresolved_useQueryClient: useQueryClient
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useUdharoEntries
  c_settings_pages_+19_dirs->>n_unresolved_useQuery: useQuery
  c_settings_pages_+19_dirs->>c___+5_dirs_·_AIOverlay: useUdharoSummary
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useTheme
  c_settings_pages_+19_dirs->>n_unresolved_useContext: useContext
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: getThemedColors
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: t
  c_settings_pages_+19_dirs->>c___+5_dirs_·_withAlpha: translate
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: entries
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: find
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_AIOverlay: startsWith
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useCopy
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useSettingsStore
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useDeviceTier
  c_settings_pages_+19_dirs->>n_unresolved_useSyncExternalStore: useSyncExternalStore
  c_settings_pages_+19_dirs->>c_features_inventory_+7_dirs: formatCurrency
  c_features_inventory_+7_dirs->>c_shared_utils_+2_dirs: isFinite
  c_features_inventory_+7_dirs->>n_unresolved___toLocaleString: *.toLocaleString
  c_settings_pages_+19_dirs->>n_unresolved_setShowMore: setShowMore
  c_settings_pages_+19_dirs->>n_unresolved_useMemo: useMemo
  c_settings_pages_+19_dirs->>n_unresolved_useRef: useRef
  c_settings_pages_+19_dirs->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `UdharoEntryForm` | `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx` |
| 2 | 1 | `createStyles` | `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx` |
| 3 | 2 | `tierBoxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 4 | 3 | `boxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 5 | 4 | `withAlpha` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 6 | 5 | `slice` | `` |
| 7 | 5 | `map` | `` |
| 8 | 5 | `match` | `` |
| 9 | 5 | `split` | `` |
| 10 | 5 | `trim` | `` |
| 11 | 5 | `unresolved::*.join` | `` |
| 12 | 5 | `unresolved::*.max` | `` |
| 13 | 5 | `unresolved::*.min` | `` |
| 14 | 5 | `unresolved::parseInt` | `` |
| 15 | 4 | `push` | `` |
| 16 | 3 | `unresolved::*.round` | `` |
| 17 | 2 | `create` | `` |
| 18 | 1 | `useCreateUdharoEntry` | `e-hishabsathi-mobile/src/features/udharo/hooks/useUdharoEntries.ts` |
| 19 | 2 | `unresolved::useMutation` | `` |
| 20 | 2 | `unresolved::useQueryClient` | `` |
| 21 | 1 | `useUdharoEntries` | `e-hishabsathi-mobile/src/features/udharo/hooks/useUdharoEntries.ts` |
| 22 | 2 | `unresolved::useQuery` | `` |
| 23 | 1 | `useUdharoSummary` | `e-hishabsathi-mobile/src/features/udharo/hooks/useUdharoEntries.ts` |
| 24 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 25 | 2 | `unresolved::useContext` | `` |
| 26 | 1 | `getThemedColors` | `e-hishabsathi-mobile/src/shared/constants/colors.ts` |
| 27 | 1 | `t` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 28 | 2 | `translate` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 29 | 3 | `entries` | `` |
| 30 | 3 | `find` | `` |
| 31 | 3 | `startsWith` | `` |
| 32 | 1 | `useCopy` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 33 | 2 | `useSettingsStore` | `e-hishabsathi-mobile/src/store/settings.store.ts` |
| 34 | 1 | `useDeviceTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 35 | 2 | `unresolved::useSyncExternalStore` | `` |
| 36 | 1 | `formatCurrency` | `e-hishabsathi-mobile/src/shared/utils/formatter.ts` |
| 37 | 2 | `isFinite` | `` |
| 38 | 2 | `unresolved::*.toLocaleString` | `` |
| 39 | 1 | `unresolved::setShowMore` | `` |
| 40 | 1 | `unresolved::useMemo` | `` |
| 41 | 1 | `unresolved::useRef` | `` |
| 42 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx`
- `e-hishabsathi-mobile/src/features/udharo/hooks/useUdharoEntries.ts`
- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/constants/colors.ts`
- `e-hishabsathi-mobile/src/shared/constants/shadows.ts`
- `e-hishabsathi-mobile/src/shared/i18n.ts`
- `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts`
- `e-hishabsathi-mobile/src/shared/utils/formatter.ts`
- `e-hishabsathi-mobile/src/store/settings.store.ts`

