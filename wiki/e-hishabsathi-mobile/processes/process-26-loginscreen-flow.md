---
title: LoginScreen flow
process_id: process-26
steps: 6
---

# Process: LoginScreen flow

6 steps across 2 files. Entry: `e-hishabsathi-mobile/src/features/auth/Login.tsx::LoginScreen` (score 33.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_app__auth__+8_dirs as app/(auth) +8 dirs
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved_setShowPassword as unresolved::setShowPassword
  participant n_unresolved_useRouter as unresolved::useRouter
  participant n_unresolved_useState as unresolved::useState

  Note over c_app__auth__+8_dirs: entry → LoginScreen
  c_app__auth__+8_dirs->>c_app__auth__+8_dirs: useAuthStore
  c_app__auth__+8_dirs->>c___+14_dirs: replace
  c_app__auth__+8_dirs->>n_unresolved_setShowPassword: setShowPassword
  c_app__auth__+8_dirs->>n_unresolved_useRouter: useRouter
  c_app__auth__+8_dirs->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `LoginScreen` | `e-hishabsathi-mobile/src/features/auth/Login.tsx` |
| 2 | 1 | `useAuthStore` | `e-hishabsathi-mobile/src/store/auth.store.ts` |
| 3 | 1 | `replace` | `` |
| 4 | 1 | `unresolved::setShowPassword` | `` |
| 5 | 1 | `unresolved::useRouter` | `` |
| 6 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/auth/Login.tsx`
- `e-hishabsathi-mobile/src/store/auth.store.ts`

