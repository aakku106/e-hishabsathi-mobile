---
name: gortex-6-dirs-inventoryscreen
description: "Work in the . +6 dirs · InventoryScreen area — 97 symbols across 7 files (83% cohesion)"
---

# . +6 dirs · InventoryScreen

97 symbols | 7 files | 83% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/features/business/hooks/useBusiness.ts`
- `src/features/inventory/InventoryScreen.tsx`
- `src/features/inventory/hooks/useInventory.ts`
- `src/features/purchase/hooks/usePurchaseEntries.ts`
- `src/features/sales/hooks/useSalesEntries.ts`
- `src/features/udharo/hooks/useUdharoEntries.ts`

## Key Files

| File | Symbols |
|------|---------|
| `` | all |
| `src/features/business/hooks/useBusiness.ts` | onSuccess, queryClient, onSuccess, useUpdateBusiness, onSuccess, ... |
| `src/features/inventory/InventoryScreen.tsx` | category, showForm, setName, handleOpenDetails, handleCloseDetails, ... |
| `src/features/inventory/hooks/useInventory.ts` | onSuccess, queryClient, queryClient, onSuccess, useCreateProduct, ... |
| `src/features/purchase/hooks/usePurchaseEntries.ts` | queryClient, useDeletePurchaseEntry, onSuccess, onSuccess |
| `src/features/sales/hooks/useSalesEntries.ts` | onSuccess, onSuccess, useDeleteSalesEntry, useCreateSalesEntry, onSuccess, ... |
| `src/features/udharo/hooks/useUdharoEntries.ts` | useDeleteUdharoEntry, onSuccess, onSuccess, queryClient |

## Entry Points

- `src/features/inventory/InventoryScreen.tsx::InventoryScreen`

## Connected Communities

- **settings/pages +17 dirs** (4 cross-edges)
- **settings/pages +8 dirs** (3 cross-edges)
- **inventory/hooks +1 dirs** (2 cross-edges)
- **features/inventory +7 dirs** (1 cross-edges)
- **. +10 dirs** (1 cross-edges)
- **features/settings +11 dirs** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-90")
explore(operation:"context", task:"understand . +6 dirs · InventoryScreen", format:"gcx")
relations(operation:"usages", target:{symbol:"src/features/inventory/InventoryScreen.tsx::InventoryScreen"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
