# Plan: OTP login, owner-scoped data, guest import

- **Status:** Approved — implemented in three commits:
  1. migration and owner scoping
  2. OTP login and session
  3. guest import
- **Scope:** Frontend only (`e-hishabsathi-mobile`)
- **No backend, website, real OTP delivery, or sync work**

## 1. Ownership model and database migration

### New ownership core: `src/database/ownership.ts`

- Define `GUEST_OWNER_ID = "guest"` and account owner IDs from `profile.accountId` (validated non-empty and not `"guest"`).
- Keep the helper simple: `getActiveOwnerId()` returns the active owner; writes/updates/deletes accept an explicit owner and every query includes its own `owner_id` condition. No facade or automatic SQL rewriting layer.
- Transactions capture the owner once and pass it explicitly to every statement.
- Keep two-owner behavioral tests (guest, account A, account B) across repositories, including migration and per-owner deletion, so any unscoped query or missed filter is caught.

### Migration v9: `src/database/schema/index.ts`

- Set `SCHEMA_VERSION = 9` and add a `owner_scope` migration.
- Add `owner_id TEXT NOT NULL DEFAULT 'guest'` to:
  - `sales_entries`
  - `purchase_entries`
  - `udharo_entries`
  - `products`
  - `local_udaaro_customers`
  - `local_udaaro_ledger`
  - `local_udaaro_backup_log`
  - `businesses`
- Rebuild `local_sync_queue` because SQLite cannot drop its table-level `UNIQUE` constraint:
  - Preserve all existing columns/rows, adding `owner_id TEXT NOT NULL DEFAULT 'guest'`.
  - Change uniqueness to `UNIQUE (owner_id, client_entry_id)`.
  - Keep `id TEXT PRIMARY KEY` as the globally unique UUID.
- Replace existing indexes with owner-prefixed indexes:
  - Sales/purchases: `(owner_id, sold_at/purchased_at)`, `(owner_id, bs_date)`, `(owner_id, product_id)`, `(owner_id, client_batch_id)`, unique `(owner_id, client_uuid)`.
  - Products: `(owner_id, name COLLATE NOCASE)`.
  - Udharo: `(owner_id, created_at)`, `(owner_id, customer_id)`.
  - Customers: `(owner_id, full_name COLLATE NOCASE)`.
  - Ledger: `(owner_id, customer_id)`, `(owner_id, transaction_date)`, `(owner_id, bs_date)`, `(owner_id, udharo_entry_id)`.
  - Sync queue: `(owner_id, sync_status)`, `(owner_id, entry_date)`.
  - Backup log: `(owner_id, backup_at)`.
  - Businesses: `(owner_id)`.
- Every existing row becomes guest data. No totals, IDs, links, timestamps, or `bs_date` are recalculated.
- `backfillBsDate.ts` remains a historical v8 migration and does not need owner filtering.

### Central owner behavior

- Every select, aggregate, chart, tax query, suggestion/name lookup, update, delete, and insert filters by the active owner.
- Duplicate names remain allowed. Product/customer name lookups become deterministic:
  - Select `WHERE owner_id = ? AND name/full_name = ? COLLATE NOCASE ORDER BY created_at ASC, id ASC LIMIT 1`.
  - They never pick or merge another owner's duplicates.
- Dedicated queries by ID also include `AND owner_id = ?`, so foreign IDs cannot be read, edited, deleted, or stock-adjusted.
- `seeds/index.ts` checks/counts and inserts as `owner_id = 'guest'`.

---

## 2. Every existing query to change

### `src/database/products.ts`

| Function | Change |
|---|---|
| `findProductIdByName` | Add `owner_id = ?`; deterministic `ORDER BY created_at ASC, id ASC LIMIT 1`. |
| `findOrCreateProduct` | Use scoped lookup; insert `owner_id` with the product. |
| `applyStockDelta` | Add `AND owner_id = ?` to product stock update. |

### `src/database/edge/syncQueue.ts`

| Function | Change |
|---|---|
| `enqueueRecord` | Insert `owner_id`; conflict target becomes `(owner_id, client_entry_id)`. |
| `fetchQueueEntries` | Filter `WHERE owner_id = ?` plus optional status. |
| `markSyncing` | `WHERE id = ? AND owner_id = ?`. |
| `markSynced` | `WHERE id = ? AND owner_id = ?`. |
| `markFailed` | `WHERE id = ? AND owner_id = ?`. |
| `purgeSyncedOlderThan` | Add `owner_id = ?` to delete. |

### `src/database/edge/udaaroCustomers.ts`

| Function | Change |
|---|---|
| `createCustomer` | Insert `owner_id`. |
| `findOrCreateCustomer` | Scoped deterministic name lookup; phone update `WHERE id = ? AND owner_id = ?`; scoped creation. |
| `fetchCustomers` | Filter `owner_id = ?`. |
| `fetchCustomerById` | Filter `id = ? AND owner_id = ?`. |
| `updateCustomer` | Filter `id = ? AND owner_id = ?`. |
| `deleteCustomer` | Filter `id = ? AND owner_id = ?`; verify deletion invariant for cascaded ledger rows. |

### `src/database/edge/udaaroLedger.ts`

| Function | Change |
|---|---|
| `createLedgerEntry` | Insert `owner_id`; verify customer belongs to the same owner. |
| `fetchLedgerForCustomer` | Filter `owner_id = ? AND customer_id = ?`. |
| `fetchCustomerBalance` | Filter `owner_id = ? AND customer_id = ?`. |
| `markLedgerEntryCleared` | Filter `id = ? AND owner_id = ?`. |

### `src/database/edge/backupLog.ts`

| Function | Change |
|---|---|
| `createBackupLog` | Insert `owner_id`. |
| `updateBackupStatus` | Filter `id = ? AND owner_id = ?`. |
| `fetchBackupLogs` | Filter `owner_id = ?`. |

### `src/features/sales/data/sales.repository.ts`

| Query/function | Change |
|---|---|
| `fetchSalesEntries` | Filter `owner_id = ?`. |
| `createSalesBatch` — product resolution | Scoped `findProductIdByName` / `findOrCreateProduct`. |
| `createSalesBatch` — cost lookup | `SELECT cost_price FROM products WHERE id = ? AND owner_id = ?`. |
| `createSalesBatch` — sale insert | Insert `owner_id`. |
| `createSalesBatch` — stock | Scoped `applyStockDelta`. |
| `createSalesBatch` — outbox | Scoped `enqueueRecord`. |
| `createSalesBatch` — udharo customer | Scoped `findOrCreateCustomer`. |
| `createSalesBatch` — receivable insert | Insert `owner_id` into `udharo_entries`. |
| `createSalesBatch` — ledger | Scoped `createLedgerEntry`. |
| `deleteSalesEntry` — select/delete | Both filter `id = ? AND owner_id = ?`. |
| `deleteSalesEntry` — stock restore | Scoped `applyStockDelta`. |
| `fetchSalesSummary` | Filter `owner_id = ?`. |

### `src/features/purchase/data/purchase.repository.ts`

| Query/function | Change |
|---|---|
| `fetchPurchaseEntries` | Filter `owner_id = ?`. |
| `createPurchaseEntry` — product | Scoped lookup; validate supplied `productId` belongs to owner before stock/price update. |
| `createPurchaseEntry` — purchase insert | Insert `owner_id`. |
| `createPurchaseEntry` — stock | Scoped `applyStockDelta`. |
| `createPurchaseEntry` — cost/price update | `WHERE id = ? AND owner_id = ?`. |
| `createPurchaseEntry` — outbox | Scoped `enqueueRecord`. |
| `deletePurchaseEntry` — select/delete | Filter `id = ? AND owner_id = ?`. |
| `deletePurchaseEntry` — stock | Scoped `applyStockDelta`. |
| `fetchPurchaseSummary` | Filter `owner_id = ?`. |

### `src/features/inventory/data/inventory.repository.ts`

| Function | Change |
|---|---|
| `fetchProducts` | Filter `owner_id = ?`. |
| `fetchProductsPage` | Filter `owner_id = ?` before ordering/pagination. |
| `fetchProductSummary` | Filter `owner_id = ?`. |
| `createProduct` | Insert `owner_id`. |
| `updateProduct` | Add `AND owner_id = ?`. |
| `deleteProduct` | Add `AND owner_id = ?`. |
| `adjustProductStock` | Uses owner-scoped `applyStockDelta`. |

### `src/features/udharo/data/udharo.repository.ts`

| Function | Change |
|---|---|
| `fetchUdharoEntries` | Filter `u.owner_id = ?`; join condition also matches `c.owner_id = u.owner_id`. |
| `createUdharoEntry` | Scoped customer lookup; insert `owner_id` into entry; scoped ledger creation. |
| `deleteUdharoEntry` | Delete ledger `WHERE owner_id = ? AND udharo_entry_id = ?`; delete entry `WHERE owner_id = ? AND id = ?`. |
| `fetchUdharoSummary` | Filter `owner_id = ?`. |

### `src/features/dashboard/data/dashboard.repository.ts`

| Function | Change |
|---|---|
| `fetchProfitSummary` | Filter `owner_id = ?`. |
| `fetchDashboardData` — stats sales/cost | Add owner filter to both sales subqueries. |
| `fetchDashboardData` — stats udharo | Add owner filter. |
| `fetchDashboardData` — stock value/low stock | Add owner filter to both product subqueries. |
| `fetchDashboardData` — income bars | Add owner filter with period condition. |
| `fetchDashboardData` — month trend | Add owner filter with BS range condition. |

### `src/features/tax/data/tax.repository.ts`

| Query | Change |
|---|---|
| Sales VAT query | Add `owner_id = ?`. |
| Purchase VAT query | Add `owner_id = ?`. |

### Removed onboarding/business queries

- Delete onboarding and business-type screens/routes and remove `createBusiness`, `fetchBusiness`, `updateBusinessType`, and `updateBusiness` from runtime use along with `useBusiness`.
- Business profile displays now come from the authenticated profile returned by `AuthService`, not local `businesses` rows.
- `businesses` stays in the schema for existing/imported rows and is scoped in migration, import, seed, and delete operations.

### New guest-import queries: `src/features/guest-import/data/guestImport.repository.ts`

- `fetchGuestDataCounts`:
  - Count `sales_entries`, `purchase_entries`, `products`, `local_udaaro_customers`, and `udharo_entries` where `owner_id = 'guest'`.
- Prompt flag:
  - Read/write per-account app setting `guestImport.prompted.<accountId>` (not imported business data).
- Collision preflight:
  - Check `local_sync_queue.client_entry_id`, `sales_entries.client_uuid`, and `purchase_entries.client_uuid` overlaps between guest and target account. Fail before updating anything if any conflict exists.
- `importGuestDataToAccount`:
  - In one `withExclusiveTransaction` on native / atomic transaction on web, update only `owner_id = targetAccountId WHERE owner_id = 'guest'` on:
    - `sales_entries`, `purchase_entries`, `products`, `udharo_entries`, `local_udaaro_customers`, `local_udaaro_ledger`, `local_sync_queue`, `local_udaaro_backup_log`, `businesses`.
  - If an imported guest product or udharo customer has the same case-insensitive name as an account record, keep both and rename only the imported record with a ` (guest)` suffix (`Name (guest)`, then `Name (guest) 2`, `Name (guest) 3`, etc. as needed). Keep IDs, links, stock, and balances; do not change product text stored on old sales/purchases.
  - No inserts/merges, no ID/timestamp/`bs_date`/quantity/price/stock/balance changes, no `app_settings` import.
  - Repeat call is a no-op once no guest rows remain.
  - Any failure or constraint violation rolls back every table.

### Existing non-business queries unchanged

- `app_settings` queries in `src/database/helpers/settings.ts` remain global device settings/preferences, with new keys for `auth.session` and guest-import prompt metadata.
- Migration/backfill/schema `PRAGMA` queries remain unchanged except for v9.

---

## 3. Auth, profile, and session

### New account types and AuthService

- New `AccountProfile`:
  - `accountId`
  - `ownerName`
  - `username`
  - `businessName`
  - `phone`
  - `operatingLocation`
  - `pan: string | null` (optional)
- No citizenship, national ID, document scans, or activation code.
- `AuthService` interface:
  - `requestOtp(phone)`
  - `verifyOtp({ phone, code })` returning `AccountProfile`
- Service factory:
  - Development (`ENV.isDev`) uses `devFakeAuthService` with no network or real SMS. It validates phone, tracks a challenge, enforces expiry (e.g. 5 minutes), resend cooldown (e.g. 30 seconds), rejects wrong/expired/unknown OTPs with typed errors, and returns a deterministic dev profile per phone. A dev-only OTP hint may be shown.
  - Release uses `unavailableAuthService`; both methods reject with `AUTH_COMING_SOON`. The login screen displays **“Coming soon”** for account login and never accepts the fake OTP. Tests verify the production factory rejects fake OTP.
- Add Zod validation for phone and OTP input, with inline error handling for:
  - invalid phone
  - wrong OTP
  - expired OTP
  - resend cooldown / resend availability timer
  - unavailable account login in release.

### Session persistence and hydration

- Replace legacy `auth.pan` / `auth.username` / `auth.guest` with one persisted `auth.session` JSON value:
  - `{ type: "guest" }`
  - `{ type: "account", profile: AccountProfile }`
- Persist only after successful OTP verification; hydrate offline directly from SQLite with no network call.
- Legacy guest flag can migrate to a guest session; legacy PAN/username sessions are cleared to login because they have no account ID.
- `useAuthStore` exposes `ownerId`, `isGuest`, `profile`, `isAuthenticated`, and `isHydrated`.

### Login UI and routing

- Rewrite `Login.tsx`:
  - **Continue as guest** remains the primary one-tap action.
  - Remove PAN, username, password, forgot-password, registration link, onboarding, and business-type steps.
  - Account login shows phone → OTP flow in dev; release shows account login as **Coming soon**.
- Remove `(auth)/onboarding`, `(auth)/business-type`, and their feature screens.
- `(auth)/_layout.tsx` redirects any authenticated guest or account directly to the dashboard; no business-profile check.
- `(tabs)/_layout.tsx` waits for auth hydration before rendering tabs so no query runs under an undefined owner.
- Root/tab auth overlays ensure the first-login guest import prompt only appears in an authenticated account session.

---

## 4. Owner switching, visibility, and cache handling

- Create one session-transition path used by guest login, OTP login, logout, and import:
  - Set active owner context and auth session together.
  - Cancel/clear all React Query data synchronously on owner changes.
  - Refetch/invalidate queries after an import while keeping the same account owner.
- Logout:
  - Remove only `auth.session`.
  - Clear auth state and active owner, cancel/clear query cache, navigate to login.
  - Do not delete account or guest business rows.
- A guest session can only query `owner_id = 'guest'`; account sessions only query their own `owner_id`. Guest data is exposeable to an account only through the import counts/modal, never through normal screens.
- Logged-in user sees own data; guest data does not appear in lists, totals, suggestions, search, tax, charts, or inventory unless imported.

---

## 5. Profile and Settings/Account UI

- `SettingsScreen.tsx`:
  - Profile card reads `businessName`, owner/username/phone/location/PAN from the session profile.
  - Remove `useBusiness` and onboarding-related copy.
  - Show **“Import guest data”** only when logged in as an account and guest counts are non-zero. Hidden for guests.
- `AccountScreen.tsx`:
  - Show account ID, owner name, username, business name, phone, operating location, and optional PAN; guest shows guest mode instead.
  - Update delete copy to explain it deletes only the current owner’s local data.
  - After deletion, clear cache, logout current session, and route to login.
- Add bilingual strings for new labels/messages consistent with existing `COPY`.

---

## 6. Guest import prompt and confirmation

- Add `GuestImportModal` used by:
  - First-login automatic prompt: shown for an account only on its first login check when guest data exists and its per-account prompt flag is unset. Buttons: **Import** / **Not now**.
  - Settings **Import guest data** action: same counts and confirmation, available whenever guest data exists.
- Modal shows counts for sales, purchases, products, udharo customers, and udharo entries.
- Confirmation explains that data moves to this account, duplicates will be renamed with a ` (guest)` suffix, and guest mode will then be empty.
- **Not now**: closes modal, marks prompt flag for that account, keeps all guest rows intact, leaves Settings import option visible.
- **Import**:
  - Runs the all-or-none transaction.
  - On success: marks prompt flag, refreshes all queries, closes modal, guest data disappears and counts become zero.
  - On failure: transaction rolls back, guest and account data unchanged, error shown, no partial import.
- If the first login has no guest data, mark the prompt check complete for that account; Settings still offers import later if guest data appears.
- Prompt metadata lives in `app_settings`, is not business data, and is never imported.

---

## 7. Delete all data

`src/features/settings/data/account.repository.ts`:

- Get active owner and delete only rows with that `owner_id` from the nine owner-scoped tables in FK-safe order:
  - ledger, backup log, sync queue, udharo entries, sales, purchases, products, customers, businesses.
- Remove `DELETE FROM app_settings` and `DELETE FROM sqlite_sequence`:
  - Other owners’ data, IDs/sequences, preferences, and sessions remain untouched.
- After deletion, the UI explicitly logs out only the current session (`auth.session`) and clears the query cache.

---

## 8. Tests and verification

Add a `bun test` setup with a `bun:sqlite` in-memory adapter wrapping the real migrations/repositories; mock native modules (`expo-sqlite`, `expo-crypto`, `react-native`) only at the boundary. Add `@types/bun` if needed and update both lockfiles; add `test` script.

Required automated coverage:

1. **v8 → v9 migration**
   - Seed rows in every table at v8 with links, totals, stock, balances, `bs_date`, timestamps.
   - Migrate to v9; verify all values/IDs/links/totals preserved, every row has `owner_id = 'guest'`, `user_version = 9`, and new owner-scoped constraints/indexes work.
2. **Guest + two-account isolation**
   - Build separate guest, account A, and account B data across all repositories/screens.
   - Verify lists, summaries, inventory pagination/search, product/customer name lookup, suggestions, dashboard charts, tax, stock adjustments, deletes, and outbox updates only touch the active owner.
   - Verify guest never sees account data and account A cannot access account B.
   - Verify duplicate-name lookups remain deterministic and do not merge duplicates.
3. **Guest import**
   - Counts are accurate.
   - Import preserves totals, stock, udharo balances, IDs, links, `bs_date`, timestamps, duplicate products/customers.
   - Guest rows become zero; target totals add correctly; other accounts and `app_settings` unchanged.
   - Repeated import does not duplicate anything.
   - Injected halfway failure and sync/UUID collision roll back every table.
   - Prompt behavior: first login only with guest data, **Not now** retains data and Settings option, guest never gets import UI.
4. **AuthService and session**
   - Dev fake: invalid phone, wrong OTP, expired OTP, resend cooldown, successful profile return.
   - Production factory rejects fake OTP with “Coming soon” error.
   - Session hydration works offline; legacy session cleanup.
   - Session transition clears React Query cache on owner change.
5. **Delete all data**
   - Deleting current owner removes only that owner’s rows; other owner data, guest data, sequences, and preferences remain.

Final verification commands: `bun run test`, `bunx tsc --noEmit`, `bun run lint`, and `bunx expo export --platform web`.

I will also report changed files, exact typecheck/test output, and anything not verifiable on a real device.
