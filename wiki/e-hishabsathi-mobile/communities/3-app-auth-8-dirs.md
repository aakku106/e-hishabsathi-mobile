---
title: app/(auth) +8 dirs
community_id: community-77
symbols: 78
files: 9
---

# app/(auth) +8 dirs

78 symbols across 9 files | 86% cohesion | Community `community-77`

## Files

| File | Symbols |
|------|---------|
| `e-hishabsathi-mobile/src/app/(auth)/_layout.tsx` | AuthLayout, business, isAuthenticated, isGuest, isHydrated |
| `e-hishabsathi-mobile/src/app/(tabs)/_layout.tsx` | TabsLayout, isAuthenticated, isHydrated, tabSwipeEnabled |
| `e-hishabsathi-mobile/src/features/auth/Login.tsx` | AuthInput, LoginScreen, error, handleGuest, handleSignIn, isSubmitting, login, loginAsGuest, ... |
| `e-hishabsathi-mobile/src/features/business/businessType/BusinessTypeScreen.tsx` | BusinessTypeScreen, business, currentType, error, handleContinue, headerHeight, router, selected, ... |
| `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts` | queryClient, useBusiness, useUpdateBusinessType |
| `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx` | AccountDetail, AccountScreen, business, canDelete, closeConfirmation, colors, confirmationStep, copy, ... |
| `e-hishabsathi-mobile/src/features/settings/hooks/useDeleteAllData.ts` | useDeleteAllData |
| `e-hishabsathi-mobile/src/shared/utils/haptics.ts` | hapticWarning |
| `e-hishabsathi-mobile/src/store/auth.store.ts` | useAuthStore |

## Entry Points

- `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx::AccountScreen`
- `e-hishabsathi-mobile/src/features/auth/Login.tsx::LoginScreen`
- `e-hishabsathi-mobile/src/features/business/businessType/BusinessTypeScreen.tsx::BusinessTypeScreen`

## Execution Flows

- [SettingsScreen flow](../processes/process-22-settingsscreen-flow.md) — 59 steps from `e-hishabsathi-mobile/src/features/settings/SettingsScreen.tsx::SettingsScreen`
- [AccountScreen flow](../processes/process-5-accountscreen-flow.md) — 30 steps from `e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx::AccountScreen`
- [BusinessTypeScreen flow](../processes/process-32-businesstypescreen-flow.md) — 16 steps from `e-hishabsathi-mobile/src/features/business/businessType/BusinessTypeScreen.tsx::BusinessTypeScreen`
- [LoginScreen flow](../processes/process-26-loginscreen-flow.md) — 6 steps from `e-hishabsathi-mobile/src/features/auth/Login.tsx::LoginScreen`

## Connected Communities

| Community | Cross-edges |
|-----------|-------------|
| [settings/pages +19 dirs](../communities/1-settings-pages-19-dirs.md) | 6 |
| [. +14 dirs](../communities/2-14-dirs.md) | 3 |
| [. +2 dirs · hapticDestructive](../index.md) | 2 |
| [ai/components +11 dirs](../communities/14-ai-components-11-dirs.md) | 1 |
| [database/edge +12 dirs](../communities/4-database-edge-12-dirs.md) | 1 |
| [settings/pages +8 dirs](../communities/7-settings-pages-8-dirs.md) | 1 |

## How to Explore

```
get_communities with id: "community-77"
smart_context with task: "understand app/(auth) +8 dirs"
find_usages with id: "e-hishabsathi-mobile/src/features/settings/AccountScreen.tsx::AccountScreen"
```
