---
title: AIOverlay flow
process_id: process-4
steps: 43
---

# Process: AIOverlay flow

43 steps across 12 files. Entry: `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx::AIOverlay` (score 120.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+5_dirs_·_AIOverlay as . +5 dirs · AIOverlay
  participant c___+14_dirs as . +14 dirs
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved___now as unresolved::*.now
  participant n_unresolved_requestAnimationFrame as unresolved::requestAnimationFrame
  participant n_unresolved_setMessages as unresolved::setMessages
  participant n_unresolved_setQuestion as unresolved::setQuestion
  participant n_unresolved_refetchProfit as unresolved::refetchProfit
  participant n_unresolved_setIsAnswering as unresolved::setIsAnswering
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant n_unresolved___test as unresolved::*.test
  participant n_unresolved___toLocaleString as unresolved::*.toLocaleString
  participant n_unresolved_useQuery as unresolved::useQuery
  participant c_dashboard_hooks_+2_dirs as dashboard/hooks +2 dirs
  participant n_unresolved_useContext as unresolved::useContext
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant n_unresolved_clearTimeout as unresolved::clearTimeout
  participant n_unresolved_runOnJS as unresolved::runOnJS
  participant n_unresolved_setTimeout as unresolved::setTimeout
  participant n_unresolved_useAnimatedStyle as unresolved::useAnimatedStyle
  participant n_unresolved_useEffect as unresolved::useEffect
  participant n_unresolved_useRef as unresolved::useRef
  participant n_unresolved_useSharedValue as unresolved::useSharedValue
  participant n_unresolved_useState as unresolved::useState
  participant n_unresolved_withSpring as unresolved::withSpring
  participant n_unresolved_withTiming as unresolved::withTiming

  Note over c___+5_dirs_·_AIOverlay: entry → AIOverlay
  c___+5_dirs_·_AIOverlay->>c___+5_dirs_·_AIOverlay: handleAsk
  c___+5_dirs_·_AIOverlay->>c___+5_dirs_·_AIOverlay: appendAnswerError
  c___+5_dirs_·_AIOverlay->>c___+14_dirs: hapticError
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c___+14_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c___+5_dirs_·_AIOverlay->>c___+5_dirs_·_AIOverlay: focus
  c___+5_dirs_·_AIOverlay->>c___+14_dirs: trim
  c___+5_dirs_·_AIOverlay->>n_unresolved___now: *.now
  c___+5_dirs_·_AIOverlay->>n_unresolved_requestAnimationFrame: requestAnimationFrame
  c___+5_dirs_·_AIOverlay->>n_unresolved_setMessages: setMessages
  c___+5_dirs_·_AIOverlay->>n_unresolved_setQuestion: setQuestion
  c___+5_dirs_·_AIOverlay->>c___+5_dirs_·_AIOverlay: resolveProfit
  c___+5_dirs_·_AIOverlay->>n_unresolved_refetchProfit: refetchProfit
  c___+5_dirs_·_AIOverlay->>n_unresolved_setIsAnswering: setIsAnswering
  c___+5_dirs_·_AIOverlay->>c___+5_dirs_·_withAlpha: toLowerCase
  c___+5_dirs_·_AIOverlay->>n_unresolved___test: *.test
  c___+5_dirs_·_AIOverlay->>n_unresolved___toLocaleString: *.toLocaleString
  c___+5_dirs_·_AIOverlay->>c___+5_dirs_·_AIOverlay: useProfitSummary
  c___+5_dirs_·_AIOverlay->>n_unresolved_useQuery: useQuery
  c___+5_dirs_·_AIOverlay->>c_dashboard_hooks_+2_dirs: useProductSummary
  c_dashboard_hooks_+2_dirs->>c_dashboard_hooks_+2_dirs: useSQLite
  c_dashboard_hooks_+2_dirs->>n_unresolved_useContext: useContext
  c___+5_dirs_·_AIOverlay->>c___+5_dirs_·_AIOverlay: usePurchaseSummary
  c___+5_dirs_·_AIOverlay->>c___+5_dirs_·_AIOverlay: useSalesSummary
  c___+5_dirs_·_AIOverlay->>c___+5_dirs_·_AIOverlay: useUdharoSummary
  c___+5_dirs_·_AIOverlay->>c_settings_pages_+19_dirs: useTheme
  c___+5_dirs_·_AIOverlay->>c_settings_pages_+19_dirs: getThemedColors
  c___+5_dirs_·_AIOverlay->>c_settings_pages_+19_dirs: useSettingsStore
  c___+5_dirs_·_AIOverlay->>c_database_edge_+12_dirs: map
  c___+5_dirs_·_AIOverlay->>c___+5_dirs_·_AIOverlay: startsWith
  c___+5_dirs_·_AIOverlay->>n_unresolved_clearTimeout: clearTimeout
  c___+5_dirs_·_AIOverlay->>n_unresolved_runOnJS: runOnJS
  c___+5_dirs_·_AIOverlay->>n_unresolved_setTimeout: setTimeout
  c___+5_dirs_·_AIOverlay->>n_unresolved_useAnimatedStyle: useAnimatedStyle
  c___+5_dirs_·_AIOverlay->>n_unresolved_useEffect: useEffect
  c___+5_dirs_·_AIOverlay->>n_unresolved_useRef: useRef
  c___+5_dirs_·_AIOverlay->>n_unresolved_useSharedValue: useSharedValue
  c___+5_dirs_·_AIOverlay->>n_unresolved_useState: useState
  c___+5_dirs_·_AIOverlay->>n_unresolved_withSpring: withSpring
  c___+5_dirs_·_AIOverlay->>n_unresolved_withTiming: withTiming
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `AIOverlay` | `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx` |
| 2 | 1 | `handleAsk` | `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx` |
| 3 | 2 | `appendAnswerError` | `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx` |
| 4 | 3 | `hapticError` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 5 | 4 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 6 | 5 | `catch` | `` |
| 7 | 5 | `unresolved::feedback` | `` |
| 8 | 4 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 9 | 3 | `focus` | `` |
| 10 | 3 | `trim` | `` |
| 11 | 3 | `unresolved::*.now` | `` |
| 12 | 3 | `unresolved::requestAnimationFrame` | `` |
| 13 | 3 | `unresolved::setMessages` | `` |
| 14 | 3 | `unresolved::setQuestion` | `` |
| 15 | 2 | `resolveProfit` | `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx` |
| 16 | 3 | `unresolved::refetchProfit` | `` |
| 17 | 3 | `unresolved::setIsAnswering` | `` |
| 18 | 2 | `toLowerCase` | `` |
| 19 | 2 | `unresolved::*.test` | `` |
| 20 | 2 | `unresolved::*.toLocaleString` | `` |
| 21 | 1 | `useProfitSummary` | `e-hishabsathi-mobile/src/features/dashboard/hooks/useDashboardData.ts` |
| 22 | 2 | `unresolved::useQuery` | `` |
| 23 | 1 | `useProductSummary` | `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts` |
| 24 | 2 | `useSQLite` | `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts` |
| 25 | 3 | `unresolved::useContext` | `` |
| 26 | 1 | `usePurchaseSummary` | `e-hishabsathi-mobile/src/features/purchase/hooks/usePurchaseEntries.ts` |
| 27 | 1 | `useSalesSummary` | `e-hishabsathi-mobile/src/features/sales/hooks/useSalesEntries.ts` |
| 28 | 1 | `useUdharoSummary` | `e-hishabsathi-mobile/src/features/udharo/hooks/useUdharoEntries.ts` |
| 29 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 30 | 1 | `getThemedColors` | `e-hishabsathi-mobile/src/shared/constants/colors.ts` |
| 31 | 1 | `useSettingsStore` | `e-hishabsathi-mobile/src/store/settings.store.ts` |
| 32 | 1 | `map` | `` |
| 33 | 1 | `startsWith` | `` |
| 34 | 1 | `unresolved::clearTimeout` | `` |
| 35 | 1 | `unresolved::runOnJS` | `` |
| 36 | 1 | `unresolved::setTimeout` | `` |
| 37 | 1 | `unresolved::useAnimatedStyle` | `` |
| 38 | 1 | `unresolved::useEffect` | `` |
| 39 | 1 | `unresolved::useRef` | `` |
| 40 | 1 | `unresolved::useSharedValue` | `` |
| 41 | 1 | `unresolved::useState` | `` |
| 42 | 1 | `unresolved::withSpring` | `` |
| 43 | 1 | `unresolved::withTiming` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx`
- `e-hishabsathi-mobile/src/features/dashboard/hooks/useDashboardData.ts`
- `e-hishabsathi-mobile/src/features/inventory/hooks/useInventory.ts`
- `e-hishabsathi-mobile/src/features/purchase/hooks/usePurchaseEntries.ts`
- `e-hishabsathi-mobile/src/features/sales/hooks/useSalesEntries.ts`
- `e-hishabsathi-mobile/src/features/udharo/hooks/useUdharoEntries.ts`
- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/constants/colors.ts`
- `e-hishabsathi-mobile/src/shared/hooks/useSQLite.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `e-hishabsathi-mobile/src/store/settings.store.ts`
- `external-call::stdlib:expo-haptics`

