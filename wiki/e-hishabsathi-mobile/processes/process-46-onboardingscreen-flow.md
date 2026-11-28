---
title: OnboardingScreen flow
process_id: process-46
steps: 7
---

# Process: OnboardingScreen flow

7 steps across 2 files. Entry: `e-hishabsathi-mobile/src/features/business/onboarding/OnboardingScreen.tsx::OnboardingScreen` (score 24.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_features_business as features/business
  participant n_unresolved_useMutation as unresolved::useMutation
  participant n_unresolved_useQueryClient as unresolved::useQueryClient
  participant n_unresolved_setHeaderHeight as unresolved::setHeaderHeight
  participant n_unresolved_useRouter as unresolved::useRouter
  participant n_unresolved_useState as unresolved::useState

  Note over c_features_business: entry → OnboardingScreen
  c_features_business->>c_features_business: useCreateBusiness
  c_features_business->>n_unresolved_useMutation: useMutation
  c_features_business->>n_unresolved_useQueryClient: useQueryClient
  c_features_business->>n_unresolved_setHeaderHeight: setHeaderHeight
  c_features_business->>n_unresolved_useRouter: useRouter
  c_features_business->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `OnboardingScreen` | `e-hishabsathi-mobile/src/features/business/onboarding/OnboardingScreen.tsx` |
| 2 | 1 | `useCreateBusiness` | `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts` |
| 3 | 2 | `unresolved::useMutation` | `` |
| 4 | 2 | `unresolved::useQueryClient` | `` |
| 5 | 1 | `unresolved::setHeaderHeight` | `` |
| 6 | 1 | `unresolved::useRouter` | `` |
| 7 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/business/hooks/useBusiness.ts`
- `e-hishabsathi-mobile/src/features/business/onboarding/OnboardingScreen.tsx`

