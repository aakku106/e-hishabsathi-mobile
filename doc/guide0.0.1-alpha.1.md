# e-HishabSathi Mobile Frontend Architecture

> **Project:** e-HishabSathi Mobile
>
> **Framework:** React Native (Expo)
>
> **Architecture:** Feature-Based, Offline-First
>
> **Version:** v0.0.1-alpha.1

---

> [!WARNING]
> track.ts and t.ts are to be ignored and never to write on, their task was to track folders in git, nothing else

# 1. Overview

The frontend follows a **Feature-Based Architecture** with **Expo Router** for navigation.

The application is designed as an **offline-first business operating system**, where SQLite acts as the primary data source and cloud synchronization is handled separately in future releases.

### Design Principles

- Feature-oriented structure
- Clear separation of concerns
- Offline-first
- Reusable shared components
- Minimal routing layer
- Easily scalable
- Team-friendly development

The project should remain maintainable as the application grows from a few screens to dozens of business modules.

---

# 2. High-Level Architecture

```
Expo Router
      │
      ▼
Feature Screen
      │
      ▼
Feature Hooks
      │
      ▼
Feature Data Layer
      │
      ▼
SQLite
```

Future Cloud Sync

```
SQLite
      │
      ▼
Sync Service
      │
      ▼
Cloud API
```

Screens should **never communicate directly with SQLite**.

Local Edge Database

Business records that must sync later are written atomically with an outbox entry:

```
Feature Data Layer
      │
      ▼
SQLite (business table + local_sync_queue in one exclusive transaction)
```

Udaaro records are written to the local ledger only — never enqueued for sync (privacy rule).

---

# 3. Folder Structure

```
src/

├── app/
├── features/
├── shared/
├── database/
├── services/
├── providers/
├── store/
├── config/
└── lib/
```

---

# 4. Folder Documentation

---

## app/

Responsible only for application routing.

This folder is managed by **Expo Router**.

Every file inside this folder represents a route.

### Responsibilities

- Define navigation
- Register screens
- Route grouping
- Navigation layouts

### Should NOT contain

- SQL
- Business logic
- API calls
- Complex state
- UI implementation

Example:

```tsx
export { default } from "@/features/sales/SalesScreen";
```

The route should only export the feature screen.

---

Example

```
app/

      _layout.tsx

      index.tsx

      +not-found.tsx

      (auth)/

            _layout.tsx

            login.tsx

            business-type.tsx

            onboarding.tsx

      (tabs)/

            _layout.tsx

            01-sales.tsx

            02-purchases.tsx

            03-udharo.tsx

            04-dashboard.tsx

            05-settings.tsx

      account.tsx

      inventory.tsx

      tax.tsx
```

Screen route files must stay thin and only re-export the feature screen. Layouts and `+not-found.tsx` own navigation/UI code by design.

Example

```tsx
export { default } from "@/features/udharo/UdharoScreen";
```

---

## features/

Contains every business module.

This is where **most of the project code lives**.

Each feature owns:

- UI
- Components
- Hooks
- Validation
- Business logic
- Local database operations

Features should be independent.

---

Example

```
features/

      udharo/

            components/

            hooks/

            data/

            UdharoScreen.tsx

      sales/

            components/

            hooks/

            data/

            utils/

            validation.ts

            types.ts

            SalesScreen.tsx
```

---

Every feature follows the same structure.

---

### components/

Contains UI components that are only used inside the feature.

Example

```
SaleCard

SaleItem

SaleForm

SaleSummary
```

Do NOT place reusable components here.

---

### hooks/

Contains feature-specific custom hooks.

Example

```
useSales()

useSaleForm()

useSaleFilters()
```

---

### data/

Contains the data layer.

Responsibilities

- SQLite operations
- CRUD
- Data mapping
- Business data access

Repositories call `getDatabase()` from `@/database/sqlite` and return empty or zero data when the database is not ready. Do not add `*.mock.ts` fixtures; screens must consume real data through a feature hook.

Example

```
udharo.repository.ts
```

Udharo example flow

```tsx
UdharoScreen

↓

useUdharoEntries()

↓

udharo.repository.ts

↓

expo-sqlite
```

No screen should execute SQL directly.

---

### utils/

Contains helper functions used only by this feature.

Example

```
calculateProfit()

calculateDiscount()

groupSales()
```

---

### validation.ts

Contains Zod validation schemas.

Example

```
SaleSchema

ExpenseSchema
```

---

### types.ts

Contains TypeScript interfaces.

Example

```
Sale

SaleItem

CreateSaleRequest
```

---

### Screen.tsx

The feature's main screen.

Responsibilities

- Render UI
- Call hooks
- Display data

Should contain minimal business logic.

---

## shared/

Contains code shared across the entire application.

If multiple features use it, it belongs here.

---

### components/

Reusable UI components.

Example

```
Button

Input

Card

Modal

Header

Loading

CurrencyInput

DatePicker

SearchBar
```

Never place feature-specific UI here.

---

### hooks/

Reusable hooks.

Example

```
useTheme()

useKeyboard()

useDebounce()

useSQLite()
```

---

### utils/

Reusable helper functions.

Example

```
formatCurrency()

formatDate()

logger()

calculatePercentage()
```

---

### constants/

Application constants.

Example

```
colors.ts

spacing.ts

radius.ts

typography.ts

routes.ts

businessTypes.ts
```

Avoid hardcoding values inside components.

---

### theme/

Theme configuration.

Contains

- colors
- typography
- spacing
- light, dark, and system appearance support

---

### types/

Global interfaces shared by multiple features.

---

## database/

Contains SQLite configuration and the device-bound **Local Edge Database**.

This folder should never contain UI.

---

Responsibilities

- Initialize database
- Create schema
- Run migrations
- Database helpers
- Local Edge Database tables and repositories

---

Local Edge Database (`database/edge/`)

Device-bound tables that keep the app fully offline-first and privacy-compliant. These are separate from the regular business tables:

- `local_sync_queue` — outbox pattern table tracking pending uploads to the cloud backend. Every locally created record carries a client-generated UUID used as the backend idempotency key. Sync state machine: `NOT_SYNCED → SYNCING → SYNCED` (plus `FAILED`). A row is deleted only once it is both `SYNCED` and past its 7-day edit window, evaluated with local calendar dates (see `purgeSyncedOlderThan`).
- `local_udaaro_customers` — the merchant's private address book. Never leaves the device.
- `local_udaaro_ledger` — credit given / payment received events per customer. Customer-level detail is never sent to the cloud; only opt-in daily aggregates are.
- `local_udaaro_backup_log` — manual, opt-in backup of Udaaro tables to cloud storage.

Rules enforced by the edge layer:

- Foreign-key enforcement is explicitly enabled per connection (`PRAGMA foreign_keys = ON`, verified by `initDatabase()`), because SQLite defaults it off. The schema depends on it for `ON DELETE SET NULL` (deleting a product keeps sales/purchase history) and `ON DELETE CASCADE` (deleting a customer removes their private ledger rows).
- Udaaro detail never syncs: udhaaro records are written to the ledger but **not** enqueued into `local_sync_queue`.
- Idempotency is enforced by the DB constraint (`ON CONFLICT (client_entry_id) DO NOTHING`), not app logic.
- The dashboard "Total Profit" figure (`total sales − total cost`, where cost is `cost_price × quantity`) is computed entirely on-device from `sales_entries` — no backend round-trip. It is not a cash-in-hand figure and does not subtract Udharo outstanding.
- Date handling: columns defaulted by SQLite `datetime('now')` (`sold_at`, `purchased_at`, `created_at`, …) are UTC and must be parsed/displayed in local time. Date-only values (`due_date`, `transaction_date`, `entry_date`) are local calendar dates. `sales_entries`, `purchase_entries`, and `local_udaaro_ledger` also store `bs_date` (`YYYY-MM-DD`, Nepali BS) populated with `nepali-date-converter` at write time; migration v8 adds the column and backfills existing rows without rewriting other columns. Nepali month reports, filters, and charts query `bs_date` directly.

Structure

```
database/

    sqlite.ts

    migrations/

    schema/

    helpers/

    edge/

        types.ts

        syncQueue.ts

        udaaroCustomers.ts

        udaaroLedger.ts

        backupLog.ts
```

---

## services/

Contains integrations with external systems.

Current version

Mostly empty.

Future responsibilities

```
sync/

notifications/

export/

ai/
```

Example

```
Sync SQLite

Push Notifications

PDF Export

Cloud Sync

AI Integration
```

---

## providers/

Contains React Context Providers.

Responsibilities

- Wrap application
- Provide global contexts

Example

```
SQLiteProvider

ThemeProvider

QueryProvider
```

---

## store/

Contains global application state.

Only UI-related state belongs here.

Good examples

```
Theme

Current User

Settings

Business Profile
```

Bad examples

```
Sales

Inventory

Credit

Tax
```

Business data belongs in SQLite.

---

## config/

Application configuration.

Example

```
env.ts

api.ts

app.ts
```

Contains

- API URLs
- Environment variables
- Global configuration

---

## lib/

Contains initialized third-party libraries.

Example

```
queryClient.ts

sqlite.ts
```

Only initialization should exist here.

---

## AI Assistant Sheet Flow

The Khata Intelligence assistant is a bottom sheet, not a route. `AIAssistant` renders the floating button and mounts `AIOverlay` after the first open; the sheet stays mounted so the native `@expo/ui` `BottomSheet` can finish its dismissal animation. `AIOverlay` keeps the latest `onClose` callback in a ref.

```mermaid
sequenceDiagram
  User->>AIAssistant: Press assistant button
  AIAssistant->>AIAssistant: Set hasOpened and open
  AIAssistant->>AIOverlay: Render with visible state
  AIOverlay->>BottomSheet: Present sheet
  User->>BottomSheet: Dismiss sheet
  BottomSheet->>AIOverlay: Call dismissal callback
  AIOverlay->>AIAssistant: Call onClose
```

---

## Login OTP Flow

The login screen requests a one-time code, verifies it through the local auth service, and applies the returned account profile to the shared session state. Applying the session updates the active owner and clears the React Query cache when the owner changes.

```mermaid
sequenceDiagram
  User->>LoginScreen: Enter phone and request OTP
  LoginScreen->>AuthService: Request OTP
  AuthService-->>LoginScreen: Return challenge details
  User->>LoginScreen: Submit OTP
  LoginScreen->>AuthService: Verify OTP
  AuthService-->>LoginScreen: Return account profile
  LoginScreen->>Session: Sign in with profile
  Session->>AuthStore: Apply account session and owner
  Session->>QueryCache: Clear cache when owner changes
```

---

## Guest Import Flow

A signed-in account sees a first-login prompt that checks guest record counts. `GuestImportModal` hands the import request to the mutation, which checks collisions and transfers rows in one SQLite transaction, then invalidates queries after success.

```mermaid
sequenceDiagram
  GuestImportPrompt->>GuestImportRepository: Check prompt status and guest counts
  GuestImportRepository-->>GuestImportPrompt: Return status and counts
  GuestImportModal->>ImportMutation: Request guest-data import
  ImportMutation->>GuestImportRepository: Import records for account
  GuestImportRepository->>SQLite: Check collisions and transfer rows in transaction
  SQLite-->>GuestImportRepository: Commit or report failure
  GuestImportRepository-->>GuestImportModal: Return import result
  ImportMutation->>QueryCache: Invalidate queries after success
```

---

# 5. Recommended Libraries

| Library                      | Purpose                       |
| ---------------------------- | ----------------------------- |
| Expo Router                  | File-based navigation         |
| expo-sqlite                  | Local SQLite database         |
| React Hook Form              | Form state management         |
| Zod                          | Form validation               |
| Zustand                      | Lightweight global state      |
| TanStack Query               | Future server synchronization |
| Day.js                       | Date utilities                |
| nepali-date-converter        | AD ↔ BS date conversion       |
| React Native Reanimated      | Animations                    |
| React Native Gesture Handler | Gesture support               |
| expo-haptics                 | Haptic feedback               |
| @expo/ui                     | Native sheets, pickers, menus |
| react-native-gifted-charts   | Business charts               |
| @expo/vector-icons           | Icons                         |

---

# 6. Development Rules

## Rule 1

Screens should never execute SQL.

Correct

```
SalesScreen

↓

useSales()

↓

Sales Repository

↓

SQLite
```

Wrong

```
SalesScreen

↓

db.execAsync(...)
```

---

## Rule 2

Keep features isolated.

Sales should never depend directly on Inventory internals.

Communicate only through shared interfaces if necessary.

---

## Rule 3

Only reusable UI belongs inside `shared/components`.

If only one feature uses it, keep it inside that feature.

---

## Rule 4

Avoid duplicated business logic.

Move repeated calculations into feature utilities or shared utilities.

---

## Rule 5

Never hardcode colors, spacing, or typography.

Use constants or theme files.

---

## Rule 6

Business data should come from SQLite.

Do not duplicate SQLite data inside Zustand.

---

## Rule 7

Keep routing files simple.

A route file should only expose a screen.

Example

```tsx
export { default } from "@/features/sales/SalesScreen";
```

---

## Rule 8

Every feature should own its own:

- Components
- Hooks
- Types
- Validation
- Data layer
- Utilities

---

# 7. Future Scalability

This architecture supports future additions without major restructuring.

Planned additions include

- Cloud synchronization
- Background jobs
- AI analytics
- PDF export
- Push notifications
- Tax filing automation
- Multiple business layouts
- Multi-language support
- Offline synchronization queue

---

# 8. Final Architecture

```
Expo Router

        │

        ▼

Feature Screen

        │

        ▼

Feature Hook

        │

        ▼

Feature Data Layer

        │

        ▼

SQLite Database

        │

        ▼

Future Cloud Sync
```

This layered architecture ensures a clean separation between navigation, presentation, business logic, and data persistence while maintaining scalability, maintainability, and a strong offline-first foundation.

---

Last modified on 2026-07-22 013:40 PM by Rijan Mohan Shrestha (tofu-10)
