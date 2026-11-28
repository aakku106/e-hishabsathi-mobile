---
title: SalesEntryForm flow
process_id: process-2
steps: 73
---

# Process: SalesEntryForm flow

73 steps across 14 files. Entry: `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::SalesEntryForm` (score 231.00).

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
  participant c_sales_components as sales/components
  participant n_unresolved___now as unresolved::*.now
  participant n_unresolved___random as unresolved::*.random
  participant n_unresolved___toString as unresolved::*.toString
  participant c___+2_dirs_·_Dropdown as . +2 dirs · Dropdown
  participant n_unresolved_setProducts as unresolved::setProducts
  participant n_unresolved_String as unresolved::String
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved___alert as unresolved::*.alert
  participant n_unresolved___start as unresolved::*.start
  participant n_unresolved___stop as unresolved::*.stop
  participant n_unresolved_setListeningProductId as unresolved::setListeningProductId
  participant c___+5_dirs_·_all as . +5 dirs · all
  participant n_unresolved_useMutation as unresolved::useMutation
  participant n_unresolved_useQueryClient as unresolved::useQueryClient
  participant c___+5_dirs_·_AIOverlay as . +5 dirs · AIOverlay
  participant c_settings_components_+1_dirs as settings/components +1 dirs
  participant n_unresolved_useSyncExternalStore as unresolved::useSyncExternalStore
  participant c_features_inventory_+7_dirs as features/inventory +7 dirs
  participant c_shared_utils_+2_dirs as shared/utils +2 dirs
  participant n_unresolved___toLocaleString as unresolved::*.toLocaleString
  participant n_unresolved_Number as unresolved::Number
  participant n_unresolved_setHeaderHeight as unresolved::setHeaderHeight
  participant n_unresolved_setPaymentType as unresolved::setPaymentType
  participant n_unresolved_useEffect as unresolved::useEffect
  participant n_unresolved_useMemo as unresolved::useMemo
  participant n_unresolved_useRef as unresolved::useRef
  participant n_unresolved_useSafeAreaInsets as unresolved::useSafeAreaInsets
  participant n_unresolved_useState as unresolved::useState

  Note over c_settings_pages_+19_dirs: entry → SalesEntryForm
  c_settings_pages_+19_dirs->>c_dashboard_hooks_+2_dirs: useProducts
  c_dashboard_hooks_+2_dirs->>c_dashboard_hooks_+2_dirs: useSQLite
  c_dashboard_hooks_+2_dirs->>n_unresolved_useContext: useContext
  c_dashboard_hooks_+2_dirs->>n_unresolved_useQuery: useQuery
  c_settings_pages_+19_dirs->>c_ai_components_+11_dirs: createStyles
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
  c_ai_components_+11_dirs->>c_ai_components_+11_dirs: tierBoxShadow
  c_ai_components_+11_dirs->>n_unresolved___round: *.round
  c_ai_components_+11_dirs->>c_ai_components_+11_dirs: create
  c_settings_pages_+19_dirs->>c_sales_components: emptyProduct
  c_sales_components->>n_unresolved___now: *.now
  c_sales_components->>n_unresolved___random: *.random
  c_sales_components->>n_unresolved___toString: *.toString
  c_settings_pages_+19_dirs->>c___+2_dirs_·_Dropdown: handleExtraDetailSelect
  c___+2_dirs_·_Dropdown->>c___+2_dirs_·_Dropdown: isArray
  c___+2_dirs_·_Dropdown->>n_unresolved_setProducts: setProducts
  c_settings_pages_+19_dirs->>c___+2_dirs_·_Dropdown: handleRemoveProduct
  c___+2_dirs_·_Dropdown->>c___+2_dirs_·_Dropdown: filter
  c_settings_pages_+19_dirs->>c___+14_dirs: handleSelectProduct
  c___+14_dirs->>n_unresolved_String: String
  c_settings_pages_+19_dirs->>c___+14_dirs: handleUpdateProduct
  c___+14_dirs->>c___+5_dirs_·_withAlpha: find
  c___+14_dirs->>c___+5_dirs_·_withAlpha: toLowerCase
  c_settings_pages_+19_dirs->>c___+14_dirs: handleVoiceInput
  c___+14_dirs->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c___+14_dirs->>n_unresolved___alert: *.alert
  c___+14_dirs->>n_unresolved___start: *.start
  c___+14_dirs->>n_unresolved___stop: *.stop
  c___+14_dirs->>n_unresolved_setListeningProductId: setListeningProductId
  c_settings_pages_+19_dirs->>c___+5_dirs_·_all: useCreateSalesBatch
  c___+5_dirs_·_all->>n_unresolved_useMutation: useMutation
  c___+5_dirs_·_all->>n_unresolved_useQueryClient: useQueryClient
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useSalesEntries
  c_settings_pages_+19_dirs->>c___+5_dirs_·_AIOverlay: useSalesSummary
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useTheme
  c_settings_pages_+19_dirs->>c_settings_components_+1_dirs: getAppHeaderHeight
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: getThemedColors
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: t
  c_settings_pages_+19_dirs->>c___+5_dirs_·_withAlpha: translate
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: entries
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_AIOverlay: startsWith
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useCopy
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useSettingsStore
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: useDeviceTier
  c_settings_pages_+19_dirs->>n_unresolved_useSyncExternalStore: useSyncExternalStore
  c_settings_pages_+19_dirs->>c_features_inventory_+7_dirs: formatCurrency
  c_features_inventory_+7_dirs->>c_shared_utils_+2_dirs: isFinite
  c_features_inventory_+7_dirs->>n_unresolved___toLocaleString: *.toLocaleString
  c_settings_pages_+19_dirs->>c_settings_pages_+19_dirs: reduce
  c_settings_pages_+19_dirs->>n_unresolved_Number: Number
  c_settings_pages_+19_dirs->>n_unresolved_setHeaderHeight: setHeaderHeight
  c_settings_pages_+19_dirs->>n_unresolved_setPaymentType: setPaymentType
  c_settings_pages_+19_dirs->>n_unresolved_useEffect: useEffect
  c_settings_pages_+19_dirs->>n_unresolved_useMemo: useMemo
  c_settings_pages_+19_dirs->>n_unresolved_useRef: useRef
  c_settings_pages_+19_dirs->>n_unresolved_useSafeAreaInsets: useSafeAreaInsets
  c_settings_pages_+19_dirs->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `SalesEntryForm` | `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` |
| 2 | 1 | `useProducts` | `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` |
| 3 | 2 | `useSQLite` | `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts` |
| 4 | 3 | `unresolved::useContext` | `` |
| 5 | 2 | `unresolved::useQuery` | `` |
| 6 | 1 | `createStyles` | `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` |
| 7 | 2 | `boxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 8 | 3 | `withAlpha` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 9 | 4 | `slice` | `` |
| 10 | 4 | `map` | `` |
| 11 | 4 | `match` | `` |
| 12 | 4 | `split` | `` |
| 13 | 4 | `trim` | `` |
| 14 | 4 | `unresolved::*.join` | `` |
| 15 | 4 | `unresolved::*.max` | `` |
| 16 | 4 | `unresolved::*.min` | `` |
| 17 | 4 | `unresolved::parseInt` | `` |
| 18 | 3 | `push` | `` |
| 19 | 2 | `tierBoxShadow` | `e-hishabsathi-mobile/src/shared/constants/shadows.ts` |
| 20 | 3 | `unresolved::*.round` | `` |
| 21 | 2 | `create` | `` |
| 22 | 1 | `emptyProduct` | `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` |
| 23 | 2 | `unresolved::*.now` | `` |
| 24 | 2 | `unresolved::*.random` | `` |
| 25 | 2 | `unresolved::*.toString` | `` |
| 26 | 1 | `handleExtraDetailSelect` | `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` |
| 27 | 2 | `isArray` | `` |
| 28 | 2 | `unresolved::setProducts` | `` |
| 29 | 1 | `handleRemoveProduct` | `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` |
| 30 | 2 | `filter` | `` |
| 31 | 1 | `handleSelectProduct` | `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` |
| 32 | 2 | `unresolved::String` | `` |
| 33 | 1 | `handleUpdateProduct` | `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` |
| 34 | 2 | `find` | `` |
| 35 | 2 | `toLowerCase` | `` |
| 36 | 1 | `handleVoiceInput` | `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx` |
| 37 | 2 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 38 | 3 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 39 | 4 | `catch` | `` |
| 40 | 4 | `unresolved::feedback` | `` |
| 41 | 3 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 42 | 2 | `unresolved::*.alert` | `` |
| 43 | 2 | `unresolved::*.start` | `` |
| 44 | 2 | `unresolved::*.stop` | `` |
| 45 | 2 | `unresolved::setListeningProductId` | `` |
| 46 | 1 | `useCreateSalesBatch` | `e-hishabsathi-mobile/src/features/sales/hooks/useSalesEntries.ts` |
| 47 | 2 | `unresolved::useMutation` | `` |
| 48 | 2 | `unresolved::useQueryClient` | `` |
| 49 | 1 | `useSalesEntries` | `e-hishabsathi-mobile/src/features/sales/hooks/useSalesEntries.ts` |
| 50 | 1 | `useSalesSummary` | `e-hishabsathi-mobile/src/features/sales/hooks/useSalesEntries.ts` |
| 51 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 52 | 1 | `getAppHeaderHeight` | `e-hishabsathi-mobile/src/shared/components/Header/AppHeader.tsx` |
| 53 | 1 | `getThemedColors` | `e-hishabsathi-mobile/src/shared/constants/colors.ts` |
| 54 | 1 | `t` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 55 | 2 | `translate` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 56 | 3 | `entries` | `` |
| 57 | 3 | `startsWith` | `` |
| 58 | 1 | `useCopy` | `e-hishabsathi-mobile/src/shared/i18n.ts` |
| 59 | 2 | `useSettingsStore` | `e-hishabsathi-mobile/src/store/settings.store.ts` |
| 60 | 1 | `useDeviceTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 61 | 2 | `unresolved::useSyncExternalStore` | `` |
| 62 | 1 | `formatCurrency` | `e-hishabsathi-mobile/src/shared/utils/formatter.ts` |
| 63 | 2 | `isFinite` | `` |
| 64 | 2 | `unresolved::*.toLocaleString` | `` |
| 65 | 1 | `reduce` | `` |
| 66 | 1 | `unresolved::Number` | `` |
| 67 | 1 | `unresolved::setHeaderHeight` | `` |
| 68 | 1 | `unresolved::setPaymentType` | `` |
| 69 | 1 | `unresolved::useEffect` | `` |
| 70 | 1 | `unresolved::useMemo` | `` |
| 71 | 1 | `unresolved::useRef` | `` |
| 72 | 1 | `unresolved::useSafeAreaInsets` | `` |
| 73 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts`
- `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx`
- `e-hishabsathi-mobile/src/features/sales/hooks/useSalesEntries.ts`
- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/components/Header/AppHeader.tsx`
- `e-hishabsathi-mobile/src/shared/constants/colors.ts`
- `e-hishabsathi-mobile/src/shared/constants/shadows.ts`
- `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts`
- `e-hishabsathi-mobile/src/shared/i18n.ts`
- `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts`
- `e-hishabsathi-mobile/src/shared/utils/formatter.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `e-hishabsathi-mobile/src/store/settings.store.ts`
- `external-call::stdlib:expo-haptics`

