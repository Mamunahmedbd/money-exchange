# Money Exchange Ledger: Implementation Plan

## 1. Goal
A two-admin ledger for an RMB/BDT exchange business, matching the reference dashboard.
Full-stack Next.js 16 (App Router, Cache Components), MongoDB, Server Actions.

## 2. Decisions
| Topic | Decision |
| --- | --- |
| "Owes" | Separate partner account. Balance = dues - settlements, per admin and currency. Transactions do not affect it. |
| Sign in | Password login for two admins (scrypt hashes, database sessions, httpOnly cookie). |
| Totals | Total per currency = receipts - payments. |
| Money | Stored as integer minor units (1/100). Never floats in sums. |
| Currencies | No automatic conversion between RMB and BDT. The daily rate is informational. |
| Dates | Business date is `YYYY-MM-DD`; timestamps are shown in `APP_TIMEZONE`. |
| Deletes | Soft delete, so the audit trail stays. |
| Libraries | Official `mongodb` driver, `zod` validation, `lucide-react` icons. |

## 3. Pages
| Route | Content |
| --- | --- |
| `/login` | Sign in |
| `/` | Rate card, totals, owes cards, recent transactions (paginated) |
| `/add-transaction` | New transaction form |
| `/partner` | Balances, add due / settlement, entry list (edit, delete) |
| `/history` | Filterable transactions (edit, delete), activity log, rate history |

## 4. Architecture
```
app/              routes only: composition and Suspense boundaries
features/<name>/  actions.ts (mutations), queries.ts (reads), schema.ts, components/
components/       shared UI and layout
lib/              database, money, dates, form state
scripts/          seeding
proxy.ts          optimistic redirect for signed-out visitors
```
- Server Components by default. Client Components only for nav highlight, forms and dialogs.
- Every query and every Server Action calls `requireUser()`; the proxy is not the security boundary.
- Ledger data is never cached; it streams behind Suspense. Actions call `revalidatePath`.

## 5. Data model
- `users`: username, name, passwordHash, failedAttempts, lockedUntil
- `sessions`: token hash (id), userId, expiresAt (TTL index)
- `transactions`: date, type, currency, amountMinor, paidById, note, created/updated/deleted stamps
- `partnerEntries`: date, kind (due | settlement), debtorId, currency, amountMinor, note, stamps
- `rates`: rate, updatedById, updatedAt (latest wins; older rows are history)
- `activity`: actorId, message, at

## 6. Security
Hashed passwords, a 15-minute lock after 5 failed sign-ins, hashed session tokens,
server-side validation of all input, escaped search patterns, secrets in `.env.local`.

## 7. Verification
Unit tests for money math, type check, lint, production build, and a browser pass against a
separate `*_demo` database seeded with the reference data.

## 8. Languages (English and Bengali)
- `next-intl` with locale-prefixed routes (`/en`, `/bn`); `app/[locale]` is the root layout and the locale comes from `next/root-params`.
- Server actions and validation return codes (`feedback.*`, `validation.*`); the UI translates them.
- The activity log stores structured data (code plus values), so each reader sees it in their own language.
- `lib/format.ts` formats numbers and dates per locale; Bengali uses full month names and Bengali digits.
- `proxy.ts` negotiates the locale first, then applies the sign-in check.
- Fonts: Inter plus Noto Sans Bengali, fetched by the browser only when Bengali text appears.

## 9. Later (not in this version)
Password change screen, CSV export, more than two admins, backups.
