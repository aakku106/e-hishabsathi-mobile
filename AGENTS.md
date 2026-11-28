# e-hishabsathi-mobile

Repo root is `e-hishabsathi-mobile/` (git, `package.json`, Expo config); the outer container is not a repo. Run commands here. Use bun as the package manager (`bun install`, `bun run <script>`, `bunx <bin>`); npm is kept as a fallback because both `bun.lock` and `package-lock.json` are tracked. Keep both lockfiles in sync after dependency changes (see Commands).

## Before writing code

- This is Expo SDK 58 / React Native 0.88; check APIs against <https://docs.expo.dev/versions/v58.0.0/>, not current/latest docs.
- Read `doc/guide0.0.1-alpha.1.md` for architecture/data flow and `src/shared/constants/README.md` before styling changes. When prose and code disagree, trust repositories/config.

## Architecture

- Flow: `Screen → feature hook → data/*.repository.ts → expo-sqlite`. No SQL in screens; no business data in Zustand (UI state only).
- `src/features/<name>/` owns components, hooks, `data/`, `utils/`, `validation.ts` (Zod), and `types.ts`; reusable-only UI goes in `src/shared/components/`.
- Route files in `src/app/` are thin re-exports only; layouts and `+not-found.tsx` contain code by design.
- SQLite is the only data source: `initDatabase()` (via `SQLiteProvider` from `@/lib/sqlite`) enables and verifies `PRAGMA foreign_keys = ON` for the connection, applies `src/database/schema/` migrations through `PRAGMA user_version`, then seeds; `SEED_DEMO_DATA=false`. Foreign-key enforcement must stay on because the schema relies on `ON DELETE SET NULL` / `ON DELETE CASCADE` (for example, deleting a product keeps sales/purchase history). There are no `*.mock.ts` fixtures; reads return empty/zero when `getDatabase()` is null.
- Page-level behaviour settings are stored in SQLite `app_settings` (`SETTING_KEYS` in `src/database/helpers/settings.ts`) and hydrated into `useSettingsStore` via `hydrateStores()`: `sales.strictInventory` (default `true`), `aiAssistant.<page>` for sales/buy/udharo/dashboard (default `true`), `recent.<page>` for sales/buy/udharo (default `true`), `aiVoiceEntry.<page>` for sales/buy/udharo (default `true`; each entry page owns its `settings.aiVoiceEntry.<page>` toggle, and the old shared `settings.aiVoiceEntry` value is read as a fallback for existing installs), and `settings.tabSwipe` (no stored value falls back to `tier !== "low"`, so horizontal tab swiping starts on for Tier 1/2 and off for Tier 3; a stored choice always wins). The Settings screen has a `Pages` section that is a link list to `/settings/pages/<page>` (Sales, Buy, Udharo, Dashboard, in that order); each page screen owns its toggles via `SettingsPageShell` + `SettingsToggleRow`, has a `Reset to default` button (Alert confirmation + haptics), and the sales gate is `requireInventory` on `createSalesBatch` plus the inline field error in `SalesEntryForm`. The main Settings screen also owns a `Preferences` section (appearance plus the horizontal-swipe toggle) and a single `Device` list fed by `getDeviceTierInfo()` (performance tier badge/reason, platform/OS, model, RAM, plus iOS-only Liquid Glass and Reduce Transparency rows); the reason line is English by design. Currency is shown on the Account page as part of the business profile, not in Settings. The Settings area hides the header notifications icon.
- Authentication is local-only. A normal login persists `auth.pan` + `auth.username`; the login screen's `Continue as guest` button persists `auth.guest` instead and jumps straight to `/(tabs)/04-dashboard`. `(auth)/_layout.tsx` therefore redirects an authenticated guest even when no business profile exists, so guests skip onboarding; logout removes all three `auth.*` keys.
- Sales/purchase writes enqueue `local_sync_queue` with client-UUID idempotency and 7-day retention; udhaaro entries go to `local_udaaro_ledger` and never sync. Sales checkout runs through `withExclusiveTransaction` (`src/database/helpers/transactions.ts`). Native uses `withExclusiveTransactionAsync` (a second connection, so `PRAGMA foreign_keys` is off there; checkout only references rows it creates or reads in the same callback), which prevents other async queries from interleaving with stock, sales rows, outbox, and the udharo receivable. Web falls back to `withTransactionAsync` on the shared connection because OPFS cannot open a second connection, so other async queries can still interleave with a web checkout and be rolled back with it.
- Dashboard profit in code is sales − `totalCost` (COGS), not cash in hand and not net of udhaaro outstanding. The AI assistant's profit answer reuses the same COGS formula via `fetchProfitSummary`, not sales minus purchases.
- Inventory product rows open a read-only detail sheet built on the universal `@expo/ui` `BottomSheet` (native SwiftUI sheet on iOS, Material `ModalBottomSheet` on Android, dialog on web) — currently the only `@expo/ui` usage. Its RN content is a single view wrapped in `RNHostView matchContents={{ vertical: true }}` so the sheet auto-sizes to the content, and the sheet chrome uses `Colors_InventoryPage` tokens through `containerColor`/styles. Editing is a separate action inside the sheet: it dismisses the sheet, fills the inline form in the list header, and scrolls the list so the form sits just below the glass header (`formOffset` measured with `onLayout`). `Delete` sits beside `Close` in the sheet footer behind a destructive `Alert`; it closes the sheet, resets the form if the deleted product was being edited, and is safe for history because sales/purchase rows store the product name as text (`product_id` is `ON DELETE SET NULL`). `LOW_STOCK_THRESHOLD` lives in `src/features/inventory/constants.ts` because both the row and the sheet use it.
- Stock is never clamped at zero. `applyStockDelta` and `adjustProductStock` allow negative quantities on purpose: deleting a purchase whose units were already sold must leave stock matching the entries instead of hiding the drift, and the inventory UI shows the negative figure.

## Web and styling gotchas

- Styling uses page token sets, not a global theme. Theme-dependent `StyleSheet.create()` must be memoized per theme/dark value; react-native-web otherwise inserts new CSS rules on every render.
- Web uses Metro; `webpack.config.js` is stale (no `@expo/webpack-config` dependency). `metro.config.js` `.wasm` asset registration + COOP/COEP headers are required by wa-sqlite.
- `app.config.js` forces dev env for `expo start` and uses `single` web output; `expo export --platform web` uses `static`. Don't revert to a `NODE_ENV`-only check or hardcode static output.
- expo-sqlite web/OPFS allows one exclusive database handle: use one dev server and close extra tabs to avoid `DatabaseLockedError`.
- On web, `USE_NATIVE_DRIVER=false`; put `pointerEvents` in `style`, and use `boxShadow` helpers instead of deprecated `shadow*` props.
- AI chat is a bottom sheet (not a route) opened by the floating AI button on Sales, Buy, Udharo, and Dashboard. It is a custom Reanimated + Gesture Handler sheet (96% of window height, dismissed by swipe, backdrop, or close button) wrapped in a full-screen `overlayRoot` layer so it lays out identically on every screen. Its animation effect depends only on `visible`; the close callback is kept current through `onCloseRef` and dismiss timers are cleared on unmount.
- All authenticated screens use `AppHeader` (menu or back button + title pill + bell). The header bar and title pill are translucent glass tinted with the page accent (`accentColor ?? colors.primary`), and the title text uses that same accent. Every screen renders it as an absolute `headerOverlay` (`zIndex: 20`, `pointerEvents: "box-none"`), uses safe-area `edges={["bottom", "left", "right"]}`, passes `edgeToEdge`, and offsets scrolling content by the measured header height; `getAppHeaderHeight(insets.top)` seeds the first frame. Only the floating AI button uses the shared `getAccentColor(isDark)` green, as a translucent glass fill. `PageHeader` is legacy — don't add new usages.
- Expo Router 58 replaces `initialRouteName` on `Stack`/`Tabs` with `unstable_settings.anchor`, and custom tab bars receive `{ state, descriptors, emitter, navigateToTab }` instead of `navigation`. The root layout wraps the app in `GestureHandlerRootView` (react-native-gesture-handler v3); keep it — the AI sheet's `PanGestureHandler` needs it.
- Tab screens swipe horizontally between routes through `SwipeableTabScreen`, wired with the `Tabs` `screenLayout` prop in `src/app/(tabs)/_layout.tsx`. Its `TAB_ROUTE_ORDER` must match the `Tabs.Screen` order. The `enabled` prop comes from `useSettingsStore().tabSwipeEnabled` and disables only the pan gesture; the wrapper stays mounted so toggling it never remounts a tab screen or drops an unsaved draft. Tab scenes use `animation: "none"` so pages swap instantly (scene animations fade the glass `AppHeader` and make it look transparent), and the only tab-change motion is the selection pill in `CustomTabBar`, which springs between tabs (measured `itemWidth`, positioned on first layout); don't go back to per-tab background colors. The root stack uses `slide_from_right` for push transitions.
- Haptics are centralized in `src/shared/utils/haptics.ts`: `hapticSuccess()` after successful writes, `hapticError()` for validation failures/failed writes, `hapticDestructive()` for logout and delete-all-data confirmations, and `hapticSelection()` for tab switches and preference toggles. Never call `expo-haptics` directly from a screen.
- Theme mode is `light`, `dark`, or `system`; `ThemeProvider` resolves `system` through `useColorScheme()`. Glass chrome (header, tab bar, floating AI button) goes through `GlassSurface` + `useDeviceTier()` (`src/shared/utils/deviceTier.ts`): iOS 26+ Liquid Glass (`GlassView`) when Reduce Transparency is off, iOS 17–25 native `BlurView`, and a solid translucent surface for older iOS, Reduce Transparency, and all Android (Android 13+ with 5 GB+ RAM gets the most translucent fallback; Android blur needs a `BlurTargetView` around screen content, so it is deliberately skipped). `useDeviceTier()` is a single shared `useSyncExternalStore` snapshot, so every screen/row reads the same tier without extra listeners; `hydrateStores()` awaits `resolveDeviceTierForDefaults()` for the same snapshot before applying tier-dependent defaults. Card shadows go through `tierBoxShadow(tier, …)` (`src/shared/constants/shadows.ts`), which keeps the full shadow on high tier and scales opacity/blur down on mid/low; the low tier also lightens the tab-bar shadow. Long lists (inventory, sales, purchases) render through memoized row components that only receive stable props (`colors`, memoized `styles`, `useCallback` handlers) so form typing and stock edits don't re-render every row.

## Config and generated files

- Env vars: `EXPO_PUBLIC_API_BASE_URL` (default `https://api.e-hishabsathi.com/api/v1`) and `EXPO_PUBLIC_ENABLE_AI` (`"true"` enables). `.env` is ignored, not committed.
- Strict TypeScript with `@/*` → `src/*`, `@/assets/*` → `assets/*`. React Compiler and typed routes are enabled; `.expo/types` is generated by `expo start` and ignored.
- `track.ts` / `t.ts` are empty git placeholders—never edit them; many feature folders are stubs.
- `.agents/skills/` and `skills-lock.json` are tracked Expo/EAS agent-skill installs; leave them alone during app work.

## Commands

- Install: `bun install` (npm fallback: `npm install`). Never alternate managers in the same `node_modules`; delete it first when switching.
- Dev: `bun run start`, `bun run android`, `bun run ios`, `bun run web` (npm fallback: `npm start`, etc.).
- Lint: `bun run lint`; types: `bunx tsc --noEmit`; web export: `bunx expo export --platform web`.
- Dependencies: `bun add <pkg>` / `bun add -d <pkg>` (or `bunx expo install <pkg>` for Expo-versioned packages). `npx expo install` also picks bun automatically because `bun.lock` exists; pass `--npm` to force the fallback. After changing dependencies, refresh the npm fallback lockfile with `npm install --package-lock-only` and commit both lockfiles.
- No tests, test script, typecheck script, or CI; `bun run reset-project` is broken (`scripts/reset-project.js` is missing).

## PRs

- Per `CONTRIBUTING.md`, every PR description must contain exactly: `I have read and agree to the E-HishabSathi Contributor License Agreement.`

<!-- gortex:communities:start -->
## Community Skills

| Area | Description | Explore |
|------|-------------|---------|
| Settings Pages 17 Dirs | 225 symbols | `analyze(operation:"communities", id:"community-68")` |
| 6 Dirs Inventoryscreen | 97 symbols | `analyze(operation:"communities", id:"community-90")` |
| 10 Dirs | 85 symbols | `analyze(operation:"communities", id:"community-94")` |
| Database Edge 13 Dirs | 77 symbols | `analyze(operation:"communities", id:"community-10")` |
| 4 Dirs Dashboardoverview | 71 symbols | `analyze(operation:"communities", id:"community-17")` |
| Settings Pages 8 Dirs | 69 symbols | `analyze(operation:"communities", id:"community-47")` |
| 5 Dirs Aioverlay | 50 symbols | `analyze(operation:"communities", id:"community-13")` |
| Database Edge 9 Dirs | 47 symbols | `analyze(operation:"communities", id:"community-92")` |
| Database Helpers 4 Dirs | 46 symbols | `analyze(operation:"communities", id:"community-95")` |
| 3 Dirs Settingsscreen | 44 symbols | `analyze(operation:"communities", id:"community-6")` |
| 1 Dirs Get | 43 symbols | `analyze(operation:"communities", id:"community-2")` |
| Features Settings 11 Dirs | 43 symbols | `analyze(operation:"communities", id:"community-63")` |
| 6 Dirs Trim | 38 symbols | `analyze(operation:"communities", id:"community-14")` |
| 7 Dirs | 38 symbols | `analyze(operation:"communities", id:"community-48")` |
| Features Inventory 7 Dirs | 37 symbols | `analyze(operation:"communities", id:"community-88")` |
| 3 Dirs Withalpha | 35 symbols | `analyze(operation:"communities", id:"community-64")` |
| 3 Dirs Customtabbar | 29 symbols | `analyze(operation:"communities", id:"community-57")` |
| Database Edge 6 Dirs | 28 symbols | `analyze(operation:"communities", id:"community-8")` |
| 2 Dirs Dropdown | 26 symbols | `analyze(operation:"communities", id:"community-58")` |
| 5 Dirs Migratedatabase | 24 symbols | `analyze(operation:"communities", id:"community-11")` |

<!-- gortex:communities:end -->
