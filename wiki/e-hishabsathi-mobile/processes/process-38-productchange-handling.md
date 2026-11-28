---
title: productChange handling
process_id: process-38
steps: 7
---

# Process: productChange handling

7 steps across 1 files. Entry: `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::handleProductChange` (score 27.00).

## Flow

```mermaid
sequenceDiagram
  autonumber
  participant c___+5_dirs_·_withAlpha as . +5 dirs · withAlpha
  participant c___+14_dirs as . +14 dirs
  participant n_unresolved_setProduct as unresolved::setProduct
  participant n_unresolved_setProductId as unresolved::setProductId
  participant n_unresolved_setStock as unresolved::setStock

  Note over c___+5_dirs_·_withAlpha: entry → handleProductChange
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: find
  c___+5_dirs_·_withAlpha->>c___+5_dirs_·_withAlpha: toLowerCase
  c___+5_dirs_·_withAlpha->>c___+14_dirs: trim
  c___+5_dirs_·_withAlpha->>n_unresolved_setProduct: setProduct
  c___+5_dirs_·_withAlpha->>n_unresolved_setProductId: setProductId
  c___+5_dirs_·_withAlpha->>n_unresolved_setStock: setStock
```

## Steps

| # | Depth | Symbol | File |
|---|-------|--------|------|
| 1 | 0 | `handleProductChange` | `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx` |
| 2 | 1 | `find` | `` |
| 3 | 1 | `toLowerCase` | `` |
| 4 | 1 | `trim` | `` |
| 5 | 1 | `unresolved::setProduct` | `` |
| 6 | 1 | `unresolved::setProductId` | `` |
| 7 | 1 | `unresolved::setStock` | `` |

## Files Touched

- `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx`

