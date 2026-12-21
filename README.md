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

Sign in with the admin name in lower case (for example `touhid`).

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
