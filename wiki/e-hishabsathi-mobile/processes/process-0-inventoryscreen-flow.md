---
title: InventoryScreen flow
process_id: process-0
steps: 77
---

# Process: InventoryScreen flow

77 steps across 11 files. Entry: `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx::InventoryScreen` (score 267.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_features_inventory_·_InventoryScreen as features/inventory · InventoryScreen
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
  participant n_unresolved_useMutation as unresolved::useMutation
  participant n_unresolved_useQueryClient as unresolved::useQueryClient
  participant c_dashboard_hooks_+2_dirs as dashboard/hooks +2 dirs
  participant n_unresolved_useContext as unresolved::useContext
  participant n_unresolved_useInfiniteQuery as unresolved::useInfiniteQuery
  participant n_unresolved_useMemo as unresolved::useMemo
  participant n_unresolved_useQuery as unresolved::useQuery
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant n_unresolved_useSyncExternalStore as unresolved::useSyncExternalStore
  participant n_unresolved___alert as unresolved::*.alert
  participant n_unresolved___confirm as unresolved::*.confirm
  participant n_unresolved_onConfirm as unresolved::onConfirm
  participant c_features_inventory_+7_dirs as features/inventory +7 dirs
  participant c_shared_utils_+2_dirs as shared/utils +2 dirs
  participant n_unresolved___toLocaleString as unresolved::*.toLocaleString
  participant c_settings_pages_+8_dirs as settings/pages +8 dirs
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved___back as unresolved::*.back
  participant n_unresolved___canGoBack as unresolved::*.canGoBack
  participant n_unresolved___scrollToOffset as unresolved::*.scrollToOffset
  participant n_unresolved_String as unresolved::String
  participant n_unresolved_adjustProductStock as unresolved::adjustProductStock
  participant n_unresolved_fetchNextPage as unresolved::fetchNextPage
  participant n_unresolved_refetchProducts as unresolved::refetchProducts
  participant n_unresolved_refetchSummary as unresolved::refetchSummary
  participant n_unresolved_requestAnimationFrame as unresolved::requestAnimationFrame
  participant n_unresolved_resetForm as unresolved::resetForm
  participant n_unresolved_setCategory as unresolved::setCategory
  participant n_unresolved_setCostPrice as unresolved::setCostPrice
  participant n_unresolved_setDetailsProduct as unresolved::setDetailsProduct
  participant n_unresolved_setEditingProduct as unresolved::setEditingProduct
  participant n_unresolved_setErrors as unresolved::setErrors
  participant n_unresolved_setFormOffset as unresolved::setFormOffset
  participant n_unresolved_setHeaderHeight as unresolved::setHeaderHeight
  participant n_unresolved_setIsDetailsOpen as unresolved::setIsDetailsOpen
  participant n_unresolved_setName as unresolved::setName
  participant n_unresolved_setPrice as unresolved::setPrice
  participant n_unresolved_setScrollToFormRequest as unresolved::setScrollToFormRequest
  participant n_unresolved_setShowForm as unresolved::setShowForm
  participant n_unresolved_setStock as unresolved::setStock
  participant n_unresolved_setStockDirty as unresolved::setStockDirty
  participant n_unresolved_useCallback as unresolved::useCallback
  participant n_unresolved_useEffect as unresolved::useEffect
  participant n_unresolved_useRef as unresolved::useRef
  participant n_unresolved_useRouter as unresolved::useRouter
  participant n_unresolved_useState as unresolved::useState

  Note over c_features_inventory_·_InventoryScreen: entry → InventoryScreen
  c_features_inventory_·_InventoryScreen->>c_ai_components_+11_dirs: createStyles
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
  c_features_inventory_·_InventoryScreen->>c_features_inventory_·_InventoryScreen: useAdjustProductStock
  c_features_inventory_·_InventoryScreen->>n_unresolved_useMutation: useMutation
  c_features_inventory_·_InventoryScreen->>n_unresolved_useQueryClient: useQueryClient
  c_features_inventory_·_InventoryScreen->>c_features_inventory_·_InventoryScreen: useCreateProduct
  c_features_inventory_·_InventoryScreen->>c_features_inventory_·_InventoryScreen: useDeleteProduct
  c_features_inventory_·_InventoryScreen->>c_dashboard_hooks_+2_dirs: usePagedProducts
  c_dashboard_hooks_+2_dirs->>c_dashboard_hooks_+2_dirs: useSQLite
  c_dashboard_hooks_+2_dirs->>n_unresolved_useContext: useContext
  c_dashboard_hooks_+2_dirs->>c_database_edge_+12_dirs: flatMap
  c_dashboard_hooks_+2_dirs->>n_unresolved_useInfiniteQuery: useInfiniteQuery
  c_dashboard_hooks_+2_dirs->>n_unresolved_useMemo: useMemo
  c_features_inventory_·_InventoryScreen->>c_dashboard_hooks_+2_dirs: useProductSummary
  c_dashboard_hooks_+2_dirs->>n_unresolved_useQuery: useQuery
  c_features_inventory_·_InventoryScreen->>c_features_inventory_·_InventoryScreen: useUpdateProduct
  c_features_inventory_·_InventoryScreen->>c_settings_pages_+19_dirs: useTheme
  c_features_inventory_·_InventoryScreen->>c_settings_pages_+19_dirs: getThemedColors
  c_features_inventory_·_InventoryScreen->>c_settings_pages_+19_dirs: useDeviceTier
  c_settings_pages_+19_dirs->>n_unresolved_useSyncExternalStore: useSyncExternalStore
  c_features_inventory_·_InventoryScreen->>c_settings_pages_+19_dirs: confirmAction
  c_settings_pages_+19_dirs->>n_unresolved___alert: *.alert
  c_settings_pages_+19_dirs->>n_unresolved___confirm: *.confirm
  c_settings_pages_+19_dirs->>n_unresolved_onConfirm: onConfirm
  c_features_inventory_·_InventoryScreen->>c_features_inventory_+7_dirs: formatCurrency
  c_features_inventory_+7_dirs->>c_shared_utils_+2_dirs: isFinite
  c_features_inventory_+7_dirs->>n_unresolved___toLocaleString: *.toLocaleString
  c_features_inventory_·_InventoryScreen->>c_settings_pages_+8_dirs: hapticSelection
  c_settings_pages_+8_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c_settings_pages_+8_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c_features_inventory_·_InventoryScreen->>c___+14_dirs: replace
  c_features_inventory_·_InventoryScreen->>n_unresolved___back: *.back
  c_features_inventory_·_InventoryScreen->>n_unresolved___canGoBack: *.canGoBack
  c_features_inventory_·_InventoryScreen->>n_unresolved___scrollToOffset: *.scrollToOffset
  c_features_inventory_·_InventoryScreen->>n_unresolved_String: String
  c_features_inventory_·_InventoryScreen->>n_unresolved_adjustProductStock: adjustProductStock
  c_features_inventory_·_InventoryScreen->>n_unresolved_fetchNextPage: fetchNextPage
  c_features_inventory_·_InventoryScreen->>n_unresolved_refetchProducts: refetchProducts
  c_features_inventory_·_InventoryScreen->>n_unresolved_refetchSummary: refetchSummary
  c_features_inventory_·_InventoryScreen->>n_unresolved_requestAnimationFrame: requestAnimationFrame
  c_features_inventory_·_InventoryScreen->>n_unresolved_resetForm: resetForm
  c_features_inventory_·_InventoryScreen->>n_unresolved_setCategory: setCategory
  c_features_inventory_·_InventoryScreen->>n_unresolved_setCostPrice: setCostPrice
  c_features_inventory_·_InventoryScreen->>n_unresolved_setDetailsProduct: setDetailsProduct
  c_features_inventory_·_InventoryScreen->>n_unresolved_setEditingProduct: setEditingProduct
  c_features_inventory_·_InventoryScreen->>n_unresolved_setErrors: setErrors
  c_features_inventory_·_InventoryScreen->>n_unresolved_setFormOffset: setFormOffset
  c_features_inventory_·_InventoryScreen->>n_unresolved_setHeaderHeight: setHeaderHeight
  c_features_inventory_·_InventoryScreen->>n_unresolved_setIsDetailsOpen: setIsDetailsOpen
  c_features_inventory_·_InventoryScreen->>n_unresolved_setName: setName
  c_features_inventory_·_InventoryScreen->>n_unresolved_setPrice: setPrice
  c_features_inventory_·_InventoryScreen->>n_unresolved_setScrollToFormRequest: setScrollToFormRequest
  c_features_inventory_·_InventoryScreen->>n_unresolved_setShowForm: setShowForm
  c_features_inventory_·_InventoryScreen->>n_unresolved_setStock: setStock
  c_features_inventory_·_InventoryScreen->>n_unresolved_setStockDirty: setStockDirty
  c_features_inventory_·_InventoryScreen->>n_unresolved_useCallback: useCallback
  c_features_inventory_·_InventoryScreen->>n_unresolved_useEffect: useEffect
  c_features_inventory_·_InventoryScreen->>n_unresolved_useRef: useRef
  c_features_inventory_·_InventoryScreen->>n_unresolved_useRouter: useRouter
  c_features_inventory_·_InventoryScreen->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `InventoryScreen` | `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx` |
| 2 | 1 | `createStyles` | `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx` |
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
| 18 | 1 | `useAdjustProductStock` | `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` |
| 19 | 2 | `unresolved::useMutation` | `` |
| 20 | 2 | `unresolved::useQueryClient` | `` |
| 21 | 1 | `useCreateProduct` | `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` |
| 22 | 1 | `useDeleteProduct` | `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` |
| 23 | 1 | `usePagedProducts` | `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` |
| 24 | 2 | `useSQLite` | `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts` |
| 25 | 3 | `unresolved::useContext` | `` |
| 26 | 2 | `flatMap` | `` |
| 27 | 2 | `unresolved::useInfiniteQuery` | `` |
| 28 | 2 | `unresolved::useMemo` | `` |
| 29 | 1 | `useProductSummary` | `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` |
| 30 | 2 | `unresolved::useQuery` | `` |
| 31 | 1 | `useUpdateProduct` | `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` |
| 32 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 33 | 1 | `getThemedColors` | `e-hishabsathi-mobile/src/shared/constants/colors.ts` |
| 34 | 1 | `useDeviceTier` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts` |
| 35 | 2 | `unresolved::useSyncExternalStore` | `` |
| 36 | 1 | `confirmAction` | `e-hishabsathi-mobile/src/shared/utils/dialogs.ts` |
| 37 | 2 | `unresolved::*.alert` | `` |
| 38 | 2 | `unresolved::*.confirm` | `` |
| 39 | 2 | `unresolved::onConfirm` | `` |
| 40 | 1 | `formatCurrency` | `e-hishabsathi-mobile/src/shared/utils/formatter.ts` |
| 41 | 2 | `isFinite` | `` |
| 42 | 2 | `unresolved::*.toLocaleString` | `` |
| 43 | 1 | `hapticSelection` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 44 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 45 | 3 | `catch` | `` |
| 46 | 3 | `unresolved::feedback` | `` |
| 47 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 48 | 1 | `replace` | `` |
| 49 | 1 | `unresolved::*.back` | `` |
| 50 | 1 | `unresolved::*.canGoBack` | `` |
| 51 | 1 | `unresolved::*.scrollToOffset` | `` |
| 52 | 1 | `unresolved::String` | `` |
| 53 | 1 | `unresolved::adjustProductStock` | `` |
| 54 | 1 | `unresolved::fetchNextPage` | `` |
| 55 | 1 | `unresolved::refetchProducts` | `` |
| 56 | 1 | `unresolved::refetchSummary` | `` |
| 57 | 1 | `unresolved::requestAnimationFrame` | `` |
| 58 | 1 | `unresolved::resetForm` | `` |
| 59 | 1 | `unresolved::setCategory` | `` |
| 60 | 1 | `unresolved::setCostPrice` | `` |
| 61 | 1 | `unresolved::setDetailsProduct` | `` |
| 62 | 1 | `unresolved::setEditingProduct` | `` |
| 63 | 1 | `unresolved::setErrors` | `` |
| 64 | 1 | `unresolved::setFormOffset` | `` |
| 65 | 1 | `unresolved::setHeaderHeight` | `` |
| 66 | 1 | `unresolved::setIsDetailsOpen` | `` |
| 67 | 1 | `unresolved::setName` | `` |
| 68 | 1 | `unresolved::setPrice` | `` |
| 69 | 1 | `unresolved::setScrollToFormRequest` | `` |
| 70 | 1 | `unresolved::setShowForm` | `` |
| 71 | 1 | `unresolved::setStock` | `` |
| 72 | 1 | `unresolved::setStockDirty` | `` |
| 73 | 1 | `unresolved::useCallback` | `` |
| 74 | 1 | `unresolved::useEffect` | `` |
| 75 | 1 | `unresolved::useRef` | `` |
| 76 | 1 | `unresolved::useRouter` | `` |
| 77 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/inventory/InventoryScreen.tsx`
- `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts`
- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/constants/colors.ts`
- `e-hishabsathi-mobile/src/shared/constants/shadows.ts`
- `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts`
- `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts`
- `e-hishabsathi-mobile/src/shared/utils/dialogs.ts`
- `e-hishabsathi-mobile/src/shared/utils/formatter.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

