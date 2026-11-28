---
title: TaxScreen flow
process_id: process-12
steps: 21
---

# Process: TaxScreen flow

21 steps across 4 files. Entry: `e-hishabsathi-mobile/src/features/tax/TaxScreen.tsx::TaxScreen` (score 57.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c_features_inventory_+7_dirs as features/inventory +7 dirs
  participant c___+3_dirs_·_SettingsScreen as . +3 dirs · SettingsScreen
  participant n_unresolved___format as unresolved::*.format
  participant n_unresolved___subtract as unresolved::*.subtract
  participant n_unresolved_dayjs as unresolved::dayjs
  participant n_unresolved_useQuery as unresolved::useQuery
  participant c_shared_utils_+2_dirs as shared/utils +2 dirs
  participant n_unresolved___toLocaleString as unresolved::*.toLocaleString
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved___abs as unresolved::*.abs
  participant n_unresolved___back as unresolved::*.back
  participant n_unresolved___canGoBack as unresolved::*.canGoBack
  participant n_unresolved___round as unresolved::*.round
  participant n_unresolved_String as unresolved::String
  participant n_unresolved_setHeaderHeight as unresolved::setHeaderHeight
  participant n_unresolved_setSelected as unresolved::setSelected
  participant n_unresolved_useRouter as unresolved::useRouter
  participant n_unresolved_useState as unresolved::useState

  Note over c_features_inventory_+7_dirs: entry → TaxScreen
  c_features_inventory_+7_dirs->>c_features_inventory_+7_dirs: taxMonthOptions
  c_features_inventory_+7_dirs->>c___+3_dirs_·_SettingsScreen: push
  c_features_inventory_+7_dirs->>n_unresolved___format: *.format
  c_features_inventory_+7_dirs->>n_unresolved___subtract: *.subtract
  c_features_inventory_+7_dirs->>n_unresolved_dayjs: dayjs
  c_features_inventory_+7_dirs->>c_features_inventory_+7_dirs: useTaxSummary
  c_features_inventory_+7_dirs->>n_unresolved_useQuery: useQuery
  c_features_inventory_+7_dirs->>c_features_inventory_+7_dirs: formatCurrency
  c_features_inventory_+7_dirs->>c_shared_utils_+2_dirs: isFinite
  c_features_inventory_+7_dirs->>n_unresolved___toLocaleString: *.toLocaleString
  c_features_inventory_+7_dirs->>c___+14_dirs: replace
  c_features_inventory_+7_dirs->>n_unresolved___abs: *.abs
  c_features_inventory_+7_dirs->>n_unresolved___back: *.back
  c_features_inventory_+7_dirs->>n_unresolved___canGoBack: *.canGoBack
  c_features_inventory_+7_dirs->>n_unresolved___round: *.round
  c_features_inventory_+7_dirs->>n_unresolved_String: String
  c_features_inventory_+7_dirs->>n_unresolved_setHeaderHeight: setHeaderHeight
  c_features_inventory_+7_dirs->>n_unresolved_setSelected: setSelected
  c_features_inventory_+7_dirs->>n_unresolved_useRouter: useRouter
  c_features_inventory_+7_dirs->>n_unresolved_useState: useState
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `TaxScreen` | `e-hishabsathi-mobile/src/features/tax/TaxScreen.tsx` |
| 2 | 1 | `taxMonthOptions` | `e-hishabsathi-mobile/src/features/tax/data/tax.repository.ts` |
| 3 | 2 | `push` | `` |
| 4 | 2 | `unresolved::*.format` | `` |
| 5 | 2 | `unresolved::*.subtract` | `` |
| 6 | 2 | `unresolved::dayjs` | `` |
| 7 | 1 | `useTaxSummary` | `e-hishabsathi-mobile/src/features/tax/hooks/useTax.ts` |
| 8 | 2 | `unresolved::useQuery` | `` |
| 9 | 1 | `formatCurrency` | `e-hishabsathi-mobile/src/shared/utils/formatter.ts` |
| 10 | 2 | `isFinite` | `` |
| 11 | 2 | `unresolved::*.toLocaleString` | `` |
| 12 | 1 | `replace` | `` |
| 13 | 1 | `unresolved::*.abs` | `` |
| 14 | 1 | `unresolved::*.back` | `` |
| 15 | 1 | `unresolved::*.canGoBack` | `` |
| 16 | 1 | `unresolved::*.round` | `` |
| 17 | 1 | `unresolved::String` | `` |
| 18 | 1 | `unresolved::setHeaderHeight` | `` |
| 19 | 1 | `unresolved::setSelected` | `` |
| 20 | 1 | `unresolved::useRouter` | `` |
| 21 | 1 | `unresolved::useState` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/tax/TaxScreen.tsx`
- `e-hishabsathi-mobile/src/features/tax/data/tax.repository.ts`
- `e-hishabsathi-mobile/src/features/tax/hooks/useTax.ts`
- `e-hishabsathi-mobile/src/shared/utils/formatter.ts`

