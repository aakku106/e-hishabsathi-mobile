---
title: . +5 dirs · AIOverlay
community_id: community-98
symbols: 65
files: 6
---

# . +5 dirs · AIOverlay

65 symbols across 6 files | 87% cohesion | Community `community-98`

## Files

| File | Symbols |
|------|---------|
| `` | focus, startsWith |
| `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx` | AIOverlay, answer, appendAnswerError, appendAnswerError, asksAboutInventory, asksAboutProfit, asksAboutPurchases, asksAboutSales, ... |
| `e-hishabsathi-mobile/src/features/dashboard/hooks/useDashboardData.ts` | useProfitSummary |
| `e-hishabsathi-mobile/src/features/purchase/hooks/usePurchaseEntries.ts` | usePurchaseSummary |
| `e-hishabsathi-mobile/src/features/sales/hooks/useSalesEntries.ts` | useSalesSummary |
| `e-hishabsathi-mobile/src/features/udharo/hooks/useUdharoEntries.ts` | useUdharoSummary |

## Entry Points

- `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx::AIOverlay`

## Execution Flows

- [SalesEntryForm flow](../processes/process-2-salesentryform-flow.md) — 73 steps from `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::SalesEntryForm`
- [PurchaseScreen flow](../processes/process-3-purchasescreen-flow.md) — 51 steps from `e-hishabsathi-mobile/src/features/purchase/PurchaseScreen.tsx::PurchaseScreen`
- [DashboardOverview flow](../processes/process-1-dashboardoverview-flow.md) — 50 steps from `e-hishabsathi-mobile/src/features/dashboard/components/DashboardOverview.tsx::DashboardOverview`
- [AIOverlay flow](../processes/process-4-aioverlay-flow.md) — 43 steps from `e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx::AIOverlay`
- [UdharoEntryForm flow](../processes/process-6-udharoentryform-flow.md) — 42 steps from `e-hishabsathi-mobile/src/features/udharo/components/UdharoEntryForm.tsx::UdharoEntryForm`
- [CustomTabBar flow](../processes/process-20-customtabbar-flow.md) — 31 steps from `e-hishabsathi-mobile/src/shared/components/TabBar/CustomTabBar.tsx::CustomTabBar`
- [onConfirm flow](../processes/process-47-onconfirm-flow.md) — 22 steps from `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx::onConfirm@103`
- [saveSale handling](../processes/process-10-savesale-handling.md) — 21 steps from `e-hishabsathi-mobile/src/features/sales/components/SalesEntryForm.tsx::handleSaveSale`
- [aiToggle handling](../processes/process-49-aitoggle-handling.md) — 19 steps from `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx::handleAiToggle`
- [resetToDefault handling](../processes/process-40-resettodefault-handling.md) — 16 steps from `e-hishabsathi-mobile/src/features/settings/pages/BuyPage.tsx::handleResetToDefault`

## Connected Communities

| Community | Cross-edges |
|-----------|-------------|
| [. +14 dirs](../communities/2-14-dirs.md) | 4 |
| [settings/pages +19 dirs](../communities/1-settings-pages-19-dirs.md) | 3 |
| [. +5 dirs · withAlpha](../communities/11-5-dirs-withalpha.md) | 1 |
| [dashboard/hooks +2 dirs](../communities/19-dashboard-hooks-2-dirs.md) | 1 |
| [database/edge +12 dirs](../communities/4-database-edge-12-dirs.md) | 1 |

## How to Explore

```
get_communities with id: "community-98"
smart_context with task: "understand . +5 dirs · AIOverlay"
find_usages with id: "e-hishabsathi-mobile/src/features/ai/components/AIOverlay.tsx::AIOverlay"
```
