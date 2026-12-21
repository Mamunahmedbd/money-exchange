# Money Exchange Ledger

RMB / BDT ledger for two admins. Next.js 16 (Server Components and Server Actions) with MongoDB.
Design notes are in [docs/PLAN.md](docs/PLAN.md).

## Setup

Requires Node 24+, pnpm and a running MongoDB.

```bash
pnpm install
cp .env.example .env.local   # then set both admin passwords
pnpm seed                    # creates or updates the two admins
pnpm dev
```

Open <http://localhost:3000>. It redirects to `/en` or `/bn` from your browser language. Sign in with the admin name in lower case (for example `touhid`).

## Languages

English (`/en`) and Bengali (`/bn`), switched from the top bar or the sign-in page.

- Text lives in `messages/en.json` and `messages/bn.json`. Keys are type-checked, and `pnpm test` fails if the two files differ in keys or placeholders.
- Add a language: add its code in `i18n/locales.ts`, add `messages/<code>.json`, then run `pnpm test`.
- Dates and numbers follow the language (Bengali digits in `/bn`). Amounts typed with Bengali digits are accepted.
- Server actions return message codes, never text, so every message is translated in one place.
- Notes you type stay in the language you typed them in.

## Demo data

Loads the figures from the design reference into a separate database.
It drops that database first, and only accepts names ending in `_demo`.

```powershell
$env:MONGODB_DB = "money_exchange_demo"
pnpm seed:demo
pnpm dev
```

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` / `pnpm build` / `pnpm start` | Run the app |
| `pnpm typecheck` / `pnpm lint` / `pnpm test` | Checks |
| `pnpm seed` | Create admins or reset their passwords |
