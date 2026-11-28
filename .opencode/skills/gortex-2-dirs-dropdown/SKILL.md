---
name: gortex-2-dirs-dropdown
description: "Work in the . +2 dirs · Dropdown area — 26 symbols across 3 files (81% cohesion)"
---

# . +2 dirs · Dropdown

26 symbols | 3 files | 81% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/features/sales/components/SalesEntryForm.tsx`
- `src/shared/components/DatePicker/DropDown.tsx`

## Key Files

| File | Symbols |
|------|---------|
| `` | some, isArray, filter |
| `src/features/sales/components/SalesEntryForm.tsx` | handleRemoveProduct, id, id, nextValue, handleExtraDetailSelect, ... |
| `src/shared/components/DatePicker/DropDown.tsx` | handleOptionPress, renderDisplayText, setIsOpen, DropdownProps, renderDisplayText, ... |

## Entry Points

- `src/shared/components/DatePicker/DropDown.tsx::Dropdown`

## Connected Communities

- **. +4 dirs · DashboardOverview** (2 cross-edges)
- **settings/pages +17 dirs** (1 cross-edges)
- **features/settings +11 dirs** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-58")
explore(operation:"context", task:"understand . +2 dirs · Dropdown", format:"gcx")
relations(operation:"usages", target:{symbol:"src/shared/components/DatePicker/DropDown.tsx::Dropdown"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
