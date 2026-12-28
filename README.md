# SmartShop — E-Commerce & ERP Management System

An educational React and TypeScript marketplace with a customer storefront, seller center and Nexus ERP administrator dashboard. This development version runs on fictional browser-local data, not a commercial backend.

## Quick start

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000/login and select Customer, Seller or Administrator. Explore inventory, simulated orders, reviews, and the user registry. No credentials or payment information are needed. Local role simulation is not authentication or production authorization.

## Validation

```sh
npm run lint
npm test
npm run build
```

## Architecture

The first migration step removes the Firebase client and uses an isolated demo adapter. PostgreSQL/Supabase is the planned optional real backend; the starter schema is not connected or verified on a database. See [local development](docs/local-development.md) and [Supabase migration](docs/supabase-migration.md). Do not deploy as a real store or enter real customer data.
