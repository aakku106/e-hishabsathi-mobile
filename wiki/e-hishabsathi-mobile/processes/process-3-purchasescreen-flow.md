---
title: PurchaseScreen flow
process_id: process-3
steps: 51
---

# Process: PurchaseScreen flow

51 steps across 11 files. Entry: `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::PurchaseScreen` (score 162.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant c_dashboard_hooks_+2_dirs as dashboard/hooks +2 dirs
  participant n_unresolved_useContext as unresolved::useContext
  participant n_unresolved_useQuery as unresolved::useQuery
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
  participant c___+5_dirs_·_AIOverlay as . +5 dirs · AIOverlay
  participant n_unresolved_useSyncExternalStore as unresolved::useSyncExternalStore
  participant c_features_inventory_+7_dirs as features/inventory +7 dirs
  participant c_shared_utils_+2_dirs as shared/utils +2 dirs
  participant n_unresolved___toLocaleString as unresolved::*.toLocaleString
  participant n_unresolved_Number as unresolved::Number
  participant n_unresolved_String as unresolved::String
  participant n_unresolved_setErrors as unresolved::setErrors
  participant n_unresolved_setHeaderHeight as unresolved::setHeaderHeight
  participant n_unresolved_setPrice as unresolved::setPrice
  participant n_unresolved_setProduct as unresolved::setProduct
  participant n_unresolved_setQuantity as unresolved::setQuantity
  participant n_unresolved_useMemo as unresolved::useMemo
  participant n_unresolved_useRef as unresolved::useRef
  participant n_unresolved_useState as unresolved::useState

  Note over c_settings_pages_+19_dirs: entry → PurchaseScreen
  c_settings_pages_+19_dirs->>c_dashboard_hooks_+2_dirs: useProducts
  c_dashboard_hooks_+2_dirs->>c_dashboard_hooks_+2_dirs: useSQLite
  c_dashboard_hooks_+2_dirs->>n_unresolved_useContext: useContext
  c_dashboard_hooks_+2_dirs->>n_unresolved_useQuery: useQuery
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
  c_settings_pages_+19_dirs->>c___+5_dirs_·_all: useCreatePurchaseEntry
  c___+5_dirs_·_all->>n_unresolved_useMutation: useMutation
  c___+5_dirs_·_all->>n_unresolved_useQueryClient: useQueryClient
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: usePurchaseEntries
  c_settings_pages_+19_dirs->>c___+5_dirs_·_AIOverlay: usePurchaseSummary
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useTheme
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
  c_settings_pages_+19_dirs->>c_shared_utils_+2_dirs: parseFloat
  c_settings_pages_+19_dirs->>n_unresolved_Number: Number
  c_settings_pages_+19_dirs->>n_unresolved_String: String
  c_settings_pages_+19_dirs->>n_unresolved_setErrors: setErrors
  c_settings_pages_+19_dirs->>n_unresolved_setHeaderHeight: setHeaderHeight
  c_settings_pages_+19_dirs->>n_unresolved_setPrice: setPrice
  c_settings_pages_+19_dirs->>n_unresolved_setProduct: setProduct
  c_settings_pages_+19_dirs->>n_unresolved_setQuantity: setQuantity
  c_settings_pages_+19_dirs->>n_unresolved_useMemo: useMemo
  c_settings_pages_+19_dirs->>n_unresolved_useRef: useRef
  c_settings_pages_+19_dirs->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `PurchaseScreen` | `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx` |
| 2 | 1 | `useProducts` | `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` |
| 3 | 2 | `useSQLite` | `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts` |
| 4 | 3 | `unresolved::useContext` | `` |
| 5 | 2 | `unresolved::useQuery` | `` |
| 6 | 1 | `createStyles` | `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx` |
| 7 | 2 | `tierBoxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 8 | 3 | `boxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 9 | 4 | `withAlpha` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 10 | 5 | `slice` | `` |
| 11 | 5 | `map` | `` |
| 12 | 5 | `match` | `` |
| 13 | 5 | `split` | `` |
| 14 | 5 | `trim` | `` |
| 15 | 5 | `unresolved::*.join` | `` |
| 16 | 5 | `unresolved::*.max` | `` |
| 17 | 5 | `unresolved::*.min` | `` |
| 18 | 5 | `unresolved::parseInt` | `` |
| 19 | 4 | `push` | `` |
| 20 | 3 | `unresolved::*.round` | `` |
| 21 | 2 | `create` | `` |
| 22 | 1 | `useCreatePurchaseEntry` | `e-hishabsathi-mobile/src/features/purchase/hooks/usePurchaseEntries.ts` |
| 23 | 2 | `unresolved::useMutation` | `` |
| 24 | 2 | `unresolved::useQueryClient` | `` |
| 25 | 1 | `usePurchaseEntries` | `e-hishabsathi-mobile/src/features/purchase/hooks/usePurchaseEntries.ts` |
| 26 | 1 | `usePurchaseSummary` | `e-hishabsathi-mobile/src/features/purchase/hooks/usePurchaseEntries.ts` |
| 27 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 28 | 1 | `getThemedColors` | `e-hishabsathi-mobile/src/shared/constants/colors.ts` |
| 29 | 1 | `t` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 30 | 2 | `translate` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 31 | 3 | `entries` | `` |
| 32 | 3 | `find` | `` |
| 33 | 3 | `startsWith` | `` |
| 34 | 1 | `useCopy` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 35 | 2 | `useSettingsStore` | `e-hishabsathi-mobile/src/store/settings.store.ts` |
| 36 | 1 | `useDeviceTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 37 | 2 | `unresolved::useSyncExternalStore` | `` |
| 38 | 1 | `formatCurrency` | `e-hishabsathi-mobile/src/shared/utils/formatter.ts` |
| 39 | 2 | `isFinite` | `` |
| 40 | 2 | `unresolved::*.toLocaleString` | `` |
| 41 | 1 | `parseFloat` | `` |
| 42 | 1 | `unresolved::Number` | `` |
| 43 | 1 | `unresolved::String` | `` |
| 44 | 1 | `unresolved::setErrors` | `` |
| 45 | 1 | `unresolved::setHeaderHeight` | `` |
| 46 | 1 | `unresolved::setPrice` | `` |
| 47 | 1 | `unresolved::setProduct` | `` |
| 48 | 1 | `unresolved::setQuantity` | `` |
| 49 | 1 | `unresolved::useMemo` | `` |
| 50 | 1 | `unresolved::useRef` | `` |
| 51 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts`
- `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx`
- `e-hishabsathi-mobile/src/features/purchase/hooks/usePurchaseEntries.ts`
- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/constants/colors.ts`
- `e-hishabsathi-mobile/src/shared/constants/shadows.ts`
- `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts`
- `e-hishabsathi-mobile/src/shared/i18n.ts`
- `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts`
- `e-hishabsathi-mobile/src/shared/utils/formatter.ts`
- `e-hishabsathi-mobile/src/store/settings.store.ts`

