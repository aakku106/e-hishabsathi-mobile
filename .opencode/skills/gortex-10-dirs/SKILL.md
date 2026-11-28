---
name: gortex-10-dirs
description: "Work in the . +10 dirs area — 85 symbols across 11 files (82% cohesion)"
---

# . +10 dirs

85 symbols | 11 files | 82% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/app/(auth)/_layout.tsx`
- `src/app/(tabs)/_layout.tsx`
- `src/features/auth/Login.tsx`
- `src/features/business/businessType/BusinessTypeScreen.tsx`
- `src/features/business/hooks/useBusiness.ts`
- `src/features/business/onboarding/OnboardingScreen.tsx`
- `src/features/settings/AccountScreen.tsx`
- `src/features/settings/hooks/useDeleteAllData.ts`
- `src/shared/utils/haptics.ts`
- `src/store/auth.store.ts`

## Key Files

| File | Symbols |
|------|---------|
| `` | clear, replace |
| `src/app/(auth)/_layout.tsx` | isHydrated, isGuest, isAuthenticated, business, AuthLayout |
| `src/app/(tabs)/_layout.tsx` | isAuthenticated, isHydrated, TabsLayout, tabSwipeEnabled |
| `src/features/auth/Login.tsx` | error, setPassword, loginAsGuest, isSubmitting, handleGuest, ... |
| `src/features/business/businessType/BusinessTypeScreen.tsx` | business, onSuccess, currentType, selected, headerHeight, ... |
| `src/features/business/hooks/useBusiness.ts` | useUpdateBusinessType, queryClient, useBusiness |
| `src/features/business/onboarding/OnboardingScreen.tsx` | onSuccess |
| `src/features/settings/AccountScreen.tsx` | handleDeleteAllData, setLogoutPending, router, resetSettings, typedConfirmation, ... |
| `src/features/settings/hooks/useDeleteAllData.ts` | useDeleteAllData |
| `src/shared/utils/haptics.ts` | hapticWarning |
| `src/store/auth.store.ts` | useAuthStore |

## Entry Points

- `src/features/settings/AccountScreen.tsx::AccountScreen`
- `src/features/settings/AccountScreen.tsx::handleDeleteAllData`
- `src/features/auth/Login.tsx::LoginScreen`
- `src/features/business/businessType/BusinessTypeScreen.tsx::BusinessTypeScreen`

## Connected Communities

- **settings/pages +17 dirs** (6 cross-edges)
- **. +4 dirs · hapticDestructive** (3 cross-edges)
- **settings/pages +8 dirs** (3 cross-edges)
- **. +7 dirs** (1 cross-edges)
- **. +4 dirs · DashboardOverview** (1 cross-edges)
- **features/settings +11 dirs** (1 cross-edges)
- **. +6 dirs · trim** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-94")
explore(operation:"context", task:"understand . +10 dirs", format:"gcx")
relations(operation:"usages", target:{symbol:"src/features/settings/AccountScreen.tsx::AccountScreen"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
