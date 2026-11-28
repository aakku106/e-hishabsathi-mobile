---
title: Architecture
---

# Architecture Overview

This codebase decomposes into 20 functional communities. The diagram below shows the largest 20 and the cross-community calls between them.

```mermaid
graph TB
  community_77["app/(auth) +8 dirs\n78 symbols"]
  community_6["providers +6 dirs\n31 symbols"]
  community_55["dashboard/hooks +2 dirs\n28 symbols"]
  subgraph group__ [group/.]
    community_97[". +14 dirs\n80 symbols"]
    community_98[". +5 dirs · AIOverlay\n65 symbols"]
    community_92[". +3 dirs · SettingsScreen\n44 symbols"]
    community_52[". +5 dirs · withAlpha\n44 symbols"]
    community_90[". +1 dirs · get\n43 symbols"]
    community_96[". +5 dirs · all\n32 symbols"]
    community_46[". +3 dirs · CustomTabBar\n29 symbols"]
    community_93[". +2 dirs · Dropdown\n26 symbols"]
  end
  subgraph group_ai_components [group/ai/components]
    community_51["ai/components +11 dirs\n38 symbols"]
  end
  subgraph group_database_edge [group/database/edge]
    community_3["database/edge +12 dirs\n74 symbols"]
    community_5["database/edge +13 dirs\n72 symbols"]
    community_16["database/edge +9 dirs\n46 symbols"]
  end
  subgraph group_database_helpers [group/database/helpers]
    community_78["database/helpers +4 dirs\n46 symbols"]
  end
  subgraph group_features_inventory [group/features/inventory]
    community_74["features/inventory · InventoryScreen\n71 symbols"]
    community_73["features/inventory +7 dirs\n37 symbols"]
  end
  subgraph group_settings_pages [group/settings/pages]
    community_56["settings/pages +19 dirs\n261 symbols"]
    community_39["settings/pages +8 dirs\n69 symbols"]
  end

  community_16 -->|5| community_5
  community_16 -->|2| community_97
  community_39 -->|5| community_56
  community_39 -->|3| community_96
  community_39 -->|7| community_97
  community_3 -->|8| community_5
  community_3 -->|2| community_52
  community_3 -->|4| community_73
  community_3 -->|1| community_92
  community_3 -->|1| community_97
  community_46 -->|1| community_3
  community_46 -->|1| community_51
  community_46 -->|4| community_56
  community_46 -->|1| community_78
  community_51 -->|1| community_52
  community_51 -->|1| community_92
  community_52 -->|3| community_3
  community_52 -->|1| community_51
  community_52 -->|1| community_56
  community_52 -->|1| community_93
  community_52 -->|5| community_97
  community_52 -->|1| community_98
  community_55 -->|1| community_3
  community_56 -->|17| community_3
  community_56 -->|4| community_39
  community_56 -->|8| community_51
  community_56 -->|3| community_52
  community_56 -->|3| community_55
  community_56 -->|8| community_73
  community_56 -->|2| community_93
  community_56 -->|3| community_96
  community_56 -->|7| community_97
  community_56 -->|3| community_98
  community_6 -->|1| community_56
  community_6 -->|1| community_93
  community_6 -->|2| community_97
  community_73 -->|1| community_3
  community_73 -->|1| community_51
  community_73 -->|1| community_52
  community_73 -->|3| community_92
  community_73 -->|1| community_97
  community_74 -->|3| community_39
  community_74 -->|1| community_51
  community_74 -->|2| community_55
  community_74 -->|4| community_56
  community_74 -->|1| community_73
  community_74 -->|1| community_97
  community_77 -->|1| community_3
  community_77 -->|1| community_39
  community_77 -->|1| community_51
  community_77 -->|6| community_56
  community_77 -->|3| community_97
  community_78 -->|1| community_5
  community_78 -->|1| community_96
  community_92 -->|1| community_3
  community_92 -->|1| community_39
  community_92 -->|1| community_5
  community_92 -->|1| community_51
  community_92 -->|2| community_52
  community_92 -->|4| community_56
  community_92 -->|1| community_77
  community_92 -->|1| community_97
  community_93 -->|2| community_3
  community_93 -->|1| community_51
  community_93 -->|1| community_56
  community_97 -->|1| community_16
  community_97 -->|3| community_3
  community_97 -->|6| community_39
  community_97 -->|2| community_5
  community_97 -->|2| community_52
  community_97 -->|1| community_56
  community_97 -->|1| community_92
  community_97 -->|2| community_96
  community_98 -->|1| community_3
  community_98 -->|1| community_52
  community_98 -->|1| community_55
  community_98 -->|3| community_56
  community_98 -->|4| community_97
```

## Communities by Size

| Community | Files | Symbols | Cohesion | Hub |
|-----------|-------|---------|----------|-----|
| [settings/pages +19 dirs](communities/1-settings-pages-19-dirs.md) | 24 | 261 | 85% | `t` |
| [. +14 dirs](communities/2-14-dirs.md) | 15 | 80 | 73% | `hapticError` |
| [app/(auth) +8 dirs](communities/3-app-auth-8-dirs.md) | 9 | 78 | 86% | `AccountScreen` |
| [database/edge +12 dirs](communities/4-database-edge-12-dirs.md) | 17 | 74 | 69% | `fetchDashboardData` |
| [database/edge +13 dirs](communities/5-database-edge-13-dirs.md) | 17 | 72 | 76% | `getDatabase` |
| [features/inventory · InventoryScreen](communities/6-features-inventory-inventoryscreen.md) | 2 | 71 | 83% | `InventoryScreen` |
| [settings/pages +8 dirs](communities/7-settings-pages-8-dirs.md) | 13 | 69 | 84% | `persistSetting` |
| [. +5 dirs · AIOverlay](communities/8-5-dirs-aioverlay.md) | 6 | 65 | 87% | `AIOverlay` |
| [database/edge +9 dirs](communities/9-database-edge-9-dirs.md) | 15 | 46 | 83% | `createSalesBatch` |
| [database/helpers +4 dirs](communities/10-database-helpers-4-dirs.md) | 5 | 46 | 95% | `hydrateStores` |
| [. +5 dirs · withAlpha](communities/11-5-dirs-withalpha.md) | 6 | 44 | 68% | `withAlpha` |
| [. +3 dirs · SettingsScreen](communities/12-3-dirs-settingsscreen.md) | 4 | 44 | 79% | `SettingsScreen` |
| [. +1 dirs · get](communities/13-1-dirs-get.md) | 3 | 43 | 100% | `get` |
| [ai/components +11 dirs](communities/14-ai-components-11-dirs.md) | 14 | 38 | 81% | `tierBoxShadow` |
| [features/inventory +7 dirs](communities/15-features-inventory-7-dirs.md) | 8 | 37 | 75% | `formatCurrency` |
| [. +5 dirs · all](communities/16-5-dirs-all.md) | 6 | 32 | 74% | `all` |
| [providers +6 dirs](communities/17-providers-6-dirs.md) | 9 | 31 | 83% | `migrateDatabase` |
| [. +3 dirs · CustomTabBar](communities/18-3-dirs-customtabbar.md) | 4 | 29 | 83% | `CustomTabBar` |
| [dashboard/hooks +2 dirs](communities/19-dashboard-hooks-2-dirs.md) | 3 | 28 | 80% | `useDashboardData` |
| [. +2 dirs · Dropdown](communities/20-2-dirs-dropdown.md) | 3 | 26 | 81% | `Dropdown` |

