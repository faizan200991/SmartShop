# Supabase setup and migration guide

## Current state

SmartShop is still a browser-local demo. The React app does not connect to Supabase, and the SQL files below are an unverified starter schema, not a complete or production-ready backend. No Supabase account, credentials, or environment variables are needed to run the app.

Use fictional data only. Do not enter real customer contact details, payment data, or production records in the demo or a local test database.

## Local Supabase setup

To try the database migrations locally, install [Docker](https://docs.docker.com/get-docker/) and the [Supabase CLI](https://supabase.com/docs/guides/cli). From the repository root:

```sh
npm ci
supabase init
supabase start
supabase db reset
supabase status
```

`supabase init` creates the CLI configuration under `supabase/` (currently `config.jsonc`); keep the existing migration files in `supabase/migrations/`. Run `supabase init` only if no CLI config file exists in `supabase/`. `supabase start` launches the local stack in Docker. `supabase db reset` recreates its local database and applies the migrations in timestamp order; it deletes data in that local database. Review the CLI output and confirm both migrations completed. `supabase status` shows local service information.

Stop the local services when finished:

```sh
supabase stop
```

These commands are for a local development stack only. Do not link this checkout to a production project or apply these drafts to a live database. A remote deployment process requires migration review, backups, authorization tests, and an isolated non-production Supabase project first.

## Migrations in this repository

The files in `supabase/migrations/` run in timestamp order:

1. `20261228000100_marketplace_foundation.sql` creates profiles, products, orders, order items, and reviews, with basic constraints and indexes. It enables row-level security and defines read policies for public active products and a user's own profile, orders, order items, and reviews.
2. `20261231000100_seller_order_queries.sql` adds customer name, phone, and address fields to orders, then defines `get_seller_order_items()`. The function returns order and fulfillment details for order lines belonging to the authenticated user, only when that user's profile has the `seller` role. It includes customer contact details, so test only with fictional values.

Both files are drafts. In particular, the first migration grants no browser writes. The schema does not yet provision profiles from Supabase Auth, provide trusted admin role assignment, implement seller inventory changes, implement checkout or payment, or add complete order fulfillment and reporting flows. The seller query and its access boundaries have not been independently tested.

## Validation and tests

Run the app's existing checks from the repository root:

```sh
npm run lint
npm test
npm run build
```

To check that the local migration set applies, use the `supabase db reset` steps above and review the command output for errors. The repository currently has no Supabase SQL/RLS integration tests; the existing `npm test` suite tests browser-demo behavior and does not connect to a database. A successful migration reset is not proof that the policies or function enforce the intended access boundaries.

Before any real backend integration, add database tests for both allowed and denied access (including anonymous users, buyers, sellers with and without matching order lines, and admin behavior), verify migrations against a clean database, and review data minimization for seller-visible customer details.

## Credentials and safety

The browser demo requires no environment variables. Do not put a Supabase service-role key, database password, or other privileged secret in frontend code, a `VITE_*` variable, source control, or an issue/comment. Never ask someone to paste or post a service-role key in an issue or comment. This guide does not require sharing any credentials.

Supabase publishable/anon credentials are not currently used by the app either. Do not add them as a substitute for server-side authorization: browser users can inspect and change client code, so every exposed database operation must be protected by correctly tested database policies or a trusted server.

## References

- [Supabase CLI](https://supabase.com/docs/guides/cli)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
