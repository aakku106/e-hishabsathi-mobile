---
title: BusinessTypeScreen flow
process_id: process-32
steps: 16
---

# Process: BusinessTypeScreen flow

16 steps across 4 files. Entry: `e-hishabsathi-mobile/src/features/business/businessType/BusinessTypeScreen.tsx::BusinessTypeScreen` (score 30.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_app__auth__+8_dirs as app/(auth) +8 dirs
  participant n_unresolved_useQuery as unresolved::useQuery
  participant n_unresolved_useMutation as unresolved::useMutation
  participant n_unresolved_useQueryClient as unresolved::useQueryClient
  participant c_settings_pages_+8_dirs as settings/pages +8 dirs
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant c_database_edge_+12_dirs as database/edge +12 dirs
  participant n_unresolved_setHeaderHeight as unresolved::setHeaderHeight
  participant n_unresolved_setSelected as unresolved::setSelected
  participant n_unresolved_useRouter as unresolved::useRouter
  participant n_unresolved_useState as unresolved::useState

  Note over c_app__auth__+8_dirs: entry → BusinessTypeScreen
  c_app__auth__+8_dirs->>c_app__auth__+8_dirs: useBusiness
  c_app__auth__+8_dirs->>n_unresolved_useQuery: useQuery
  c_app__auth__+8_dirs->>c_app__auth__+8_dirs: useUpdateBusinessType
  c_app__auth__+8_dirs->>n_unresolved_useMutation: useMutation
  c_app__auth__+8_dirs->>n_unresolved_useQueryClient: useQueryClient
  c_app__auth__+8_dirs->>c_settings_pages_+8_dirs: hapticSelection
  c_settings_pages_+8_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c_settings_pages_+8_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c_app__auth__+8_dirs->>c_database_edge_+12_dirs: map
  c_app__auth__+8_dirs->>n_unresolved_setHeaderHeight: setHeaderHeight
  c_app__auth__+8_dirs->>n_unresolved_setSelected: setSelected
  c_app__auth__+8_dirs->>n_unresolved_useRouter: useRouter
  c_app__auth__+8_dirs->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `BusinessTypeScreen` | `e-hishabsathi-mobile/src/features/business/businessType/BusinessTypeScreen.tsx` |
| 2 | 1 | `useBusiness` | `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts` |
| 3 | 2 | `unresolved::useQuery` | `` |
| 4 | 1 | `useUpdateBusinessType` | `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts` |
| 5 | 2 | `unresolved::useMutation` | `` |
| 6 | 2 | `unresolved::useQueryClient` | `` |
| 7 | 1 | `hapticSelection` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 8 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 9 | 3 | `catch` | `` |
| 10 | 3 | `unresolved::feedback` | `` |
| 11 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 12 | 1 | `map` | `` |
| 13 | 1 | `unresolved::setHeaderHeight` | `` |
| 14 | 1 | `unresolved::setSelected` | `` |
| 15 | 1 | `unresolved::useRouter` | `` |
| 16 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/business/businessType/BusinessTypeScreen.tsx`
- `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `external-call::stdlib:expo-haptics`

