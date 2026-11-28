---
title: AccountScreen flow
process_id: process-5
steps: 30
---

# Process: AccountScreen flow

30 steps across 9 files. Entry: `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx::AccountScreen` (score 114.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_app__auth__+8_dirs as app/(auth) +8 dirs
  participant n_unresolved_useQuery as unresolved::useQuery
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved_setConfirmationStep as unresolved::setConfirmationStep
  participant n_unresolved_setErrorMessage as unresolved::setErrorMessage
  participant n_unresolved_setTypedConfirmation as unresolved::setTypedConfirmation
  participant c_ai_components_+11_dirs as ai/components +11 dirs
  participant n_unresolved_useMutation as unresolved::useMutation
  participant c_settings_pages_+19_dirs as settings/pages +19 dirs
  participant n_unresolved_useContext as unresolved::useContext
  participant c___+2_dirs_·_hapticDestructive as . +2 dirs · hapticDestructive
  participant n_unresolved_feedback as unresolved::feedback
  participant n_unresolved___back as unresolved::*.back
  participant n_unresolved___canGoBack as unresolved::*.canGoBack
  participant n_unresolved_setHeaderHeight as unresolved::setHeaderHeight
  participant n_unresolved_setLogoutVisible as unresolved::setLogoutVisible
  participant n_unresolved_useMemo as unresolved::useMemo
  participant n_unresolved_useQueryClient as unresolved::useQueryClient
  participant n_unresolved_useRouter as unresolved::useRouter
  participant n_unresolved_useState as unresolved::useState

  Note over c_app__auth__+8_dirs: entry → AccountScreen
  c_app__auth__+8_dirs->>c_app__auth__+8_dirs: useBusiness
  c_app__auth__+8_dirs->>n_unresolved_useQuery: useQuery
  c_app__auth__+8_dirs->>c___+14_dirs: closeConfirmation
  c___+14_dirs->>n_unresolved_setConfirmationStep: setConfirmationStep
  c___+14_dirs->>n_unresolved_setErrorMessage: setErrorMessage
  c___+14_dirs->>n_unresolved_setTypedConfirmation: setTypedConfirmation
  c_app__auth__+8_dirs->>c_ai_components_+11_dirs: createStyles
  c_ai_components_+11_dirs->>c_ai_components_+11_dirs: create
  c_app__auth__+8_dirs->>c_app__auth__+8_dirs: useDeleteAllData
  c_app__auth__+8_dirs->>n_unresolved_useMutation: useMutation
  c_app__auth__+8_dirs->>c_settings_pages_+19_dirs: useTheme
  c_settings_pages_+19_dirs->>n_unresolved_useContext: useContext
  c_app__auth__+8_dirs->>c_settings_pages_+19_dirs: getThemedColors
  c_app__auth__+8_dirs->>c_app__auth__+8_dirs: hapticWarning
  c_app__auth__+8_dirs->>c___+2_dirs_·_hapticDestructive: run
  c___+2_dirs_·_hapticDestructive->>c___+2_dirs_·_hapticDestructive: catch
  c___+2_dirs_·_hapticDestructive->>n_unresolved_feedback: feedback
  c_app__auth__+8_dirs->>c___+2_dirs_·_hapticDestructive: expo-haptics
  c_app__auth__+8_dirs->>c_app__auth__+8_dirs: useAuthStore
  c_app__auth__+8_dirs->>c_settings_pages_+19_dirs: useSettingsStore
  c_app__auth__+8_dirs->>c___+14_dirs: replace
  c_app__auth__+8_dirs->>n_unresolved___back: *.back
  c_app__auth__+8_dirs->>n_unresolved___canGoBack: *.canGoBack
  c_app__auth__+8_dirs->>n_unresolved_setHeaderHeight: setHeaderHeight
  c_app__auth__+8_dirs->>n_unresolved_setLogoutVisible: setLogoutVisible
  c_app__auth__+8_dirs->>n_unresolved_useMemo: useMemo
  c_app__auth__+8_dirs->>n_unresolved_useQueryClient: useQueryClient
  c_app__auth__+8_dirs->>n_unresolved_useRouter: useRouter
  c_app__auth__+8_dirs->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `AccountScreen` | `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx` |
| 2 | 1 | `useBusiness` | `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts` |
| 3 | 2 | `unresolved::useQuery` | `` |
| 4 | 1 | `closeConfirmation` | `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx` |
| 5 | 2 | `unresolved::setConfirmationStep` | `` |
| 6 | 2 | `unresolved::setErrorMessage` | `` |
| 7 | 2 | `unresolved::setTypedConfirmation` | `` |
| 8 | 1 | `createStyles` | `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx` |
| 9 | 2 | `create` | `` |
| 10 | 1 | `useDeleteAllData` | `e-hishabsathi-mobile/src/features/settings/hooks/useDeleteAllData.ts` |
| 11 | 2 | `unresolved::useMutation` | `` |
| 12 | 1 | `useTheme` | `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx` |
| 13 | 2 | `unresolved::useContext` | `` |
| 14 | 1 | `getThemedColors` | `e-hishabsathi-mobile/src/shared/constants/colors.ts` |
| 15 | 1 | `hapticWarning` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 16 | 2 | `run` | `e-hishabsathi-mobile/src/shared/utils/haptics.ts` |
| 17 | 3 | `catch` | `` |
| 18 | 3 | `unresolved::feedback` | `` |
| 19 | 2 | `expo-haptics` | `external-call::stdlib:expo-haptics` |
| 20 | 1 | `useAuthStore` | `e-hishabsathi-mobile/src/store/auth.store.ts` |
| 21 | 1 | `useSettingsStore` | `e-hishabsathi-mobile/src/store/settings.store.ts` |
| 22 | 1 | `replace` | `` |
| 23 | 1 | `unresolved::*.back` | `` |
| 24 | 1 | `unresolved::*.canGoBack` | `` |
| 25 | 1 | `unresolved::setHeaderHeight` | `` |
| 26 | 1 | `unresolved::setLogoutVisible` | `` |
| 27 | 1 | `unresolved::useMemo` | `` |
| 28 | 1 | `unresolved::useQueryClient` | `` |
| 29 | 1 | `unresolved::useRouter` | `` |
| 30 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts`
- `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx`
- `e-hishabsathi-mobile/src/features/settings/hooks/useDeleteAllData.ts`
- `e-hishabsathi-mobile/src/providers/ThemeProvider.tsx`
- `e-hishabsathi-mobile/src/shared/constants/colors.ts`
- `e-hishabsathi-mobile/src/shared/utils/haptics.ts`
- `e-hishabsathi-mobile/src/store/auth.store.ts`
- `e-hishabsathi-mobile/src/store/settings.store.ts`
- `external-call::stdlib:expo-haptics`

