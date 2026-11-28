---
name: gortex-5-dirs-aioverlay
description: "Work in the . +5 dirs · AIOverlay area — 50 symbols across 6 files (85% cohesion)"
---

# . +5 dirs · AIOverlay

50 symbols | 6 files | 85% cohesion

## When to Use

Use this skill when working on files in:
- ``
- `src/features/ai/components/AIOverlay.tsx`
- `src/features/dashboard/hooks/useDashboardData.ts`
- `src/features/purchase/hooks/usePurchaseEntries.ts`
- `src/features/sales/hooks/useSalesEntries.ts`
- `src/features/udharo/hooks/useUdharoEntries.ts`

## Key Files

| File | Symbols |
|------|---------|
| `` | startsWith, blur |
| `src/features/ai/components/AIOverlay.tsx` | udharoSummary, productSummary, setMessages, question, handleAsk, ... |
| `src/features/dashboard/hooks/useDashboardData.ts` | useProfitSummary |
| `src/features/purchase/hooks/usePurchaseEntries.ts` | usePurchaseSummary |
| `src/features/sales/hooks/useSalesEntries.ts` | useSalesSummary |
| `src/features/udharo/hooks/useUdharoEntries.ts` | useUdharoSummary |

## Entry Points

- `src/features/ai/components/AIOverlay.tsx::AIOverlay`

## Connected Communities

- **. +6 dirs · trim** (3 cross-edges)
- **settings/pages +17 dirs** (3 cross-edges)
- **. +4 dirs · DashboardOverview** (1 cross-edges)
- **inventory/hooks +1 dirs** (1 cross-edges)

## How to Explore

```
analyze(operation:"communities", id:"community-13")
explore(operation:"context", task:"understand . +5 dirs · AIOverlay", format:"gcx")
relations(operation:"usages", target:{symbol:"src/features/ai/components/AIOverlay.tsx::AIOverlay"}, format:"gcx")
```

_`format: "gcx"` returns the [GCX1 compact wire format](../../docs/wire-format.md) — round-trippable, ~27% fewer tokens than JSON. Drop it for JSON output; agents using `@gortex/wire` or the Go `github.com/gortexhq/gcx-go` package decode either._
