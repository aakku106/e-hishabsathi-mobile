---
title: API contracts
---

# API Contracts

## ENV contracts (5)

| Role | ID | Symbol | File:Line |
|------|----|--------|-----------|
| consumer | `env::BABEL_ENV` | `` | `e-hishabsathi-mobile/app.config.js:9` |
| consumer | `env::EXPO_PUBLIC_API_BASE_URL` | `` | `e-hishabsathi-mobile/src/config/env.ts:8` |
| consumer | `env::EXPO_PUBLIC_ENABLE_AI` | `` | `e-hishabsathi-mobile/src/config/env.ts:10` |
| consumer | `env::EXPO_WEB_OUTPUT` | `` | `e-hishabsathi-mobile/app.config.js:12` |
| consumer | `env::NODE_ENV` | `` | `e-hishabsathi-mobile/app.config.js:8` |

## GRPC contracts (1)

| Role | ID | Symbol | File:Line |
|------|----|--------|-----------|
| consumer | `grpc::Query` | `` | `e-hishabsathi-mobile/src/lib/queryClient.ts:3` |

## HTTP contracts (9)

| Role | ID | Symbol | File:Line |
|------|----|--------|-----------|
| consumer | `http::GET::/{p1}` | `e-hishabsathi-mobile/src/config/api.ts::apiFetch` | `e-hishabsathi-mobile/src/config/api.ts:33` |
| provider | `http::GET::/BuyPage` | `e-hishabsathi-mobile/src/features/settings/pages/BuyPage.tsx::BuyPage` | `e-hishabsathi-mobile/src/features/settings/pages/BuyPage.tsx:1` |
| provider | `http::GET::/DashboardPage` | `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx::DashboardPage` | `e-hishabsathi-mobile/src/features/settings/pages/DashboardPage.tsx:1` |
| provider | `http::GET::/SalesPage` | `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx::SalesPage` | `e-hishabsathi-mobile/src/features/settings/pages/SalesPage.tsx:1` |
| provider | `http::GET::/UdharoPage` | `e-hishabsathi-mobile/src/features/settings/pages/UdharoPage.tsx::UdharoPage` | `e-hishabsathi-mobile/src/features/settings/pages/UdharoPage.tsx:1` |
| provider | `http::GET::/buy` | `` | `e-hishabsathi-mobile/src/app/settings/pages/buy.tsx:1` |
| provider | `http::GET::/dashboard` | `` | `e-hishabsathi-mobile/src/app/settings/pages/dashboard.tsx:1` |
| provider | `http::GET::/sales` | `` | `e-hishabsathi-mobile/src/app/settings/pages/sales.tsx:1` |
| provider | `http::GET::/udharo` | `` | `e-hishabsathi-mobile/src/app/settings/pages/udharo.tsx:1` |

## WS contracts (1)

| Role | ID | Symbol | File:Line |
|------|----|--------|-----------|
| consumer | `ws::reduceTransparencyChanged` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts::ensureTransparencyCheck` | `e-hishabsathi-mobile/src/shared/utils/deviceTier.ts:124` |

