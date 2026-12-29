# SmartShop

**Educational multi-seller marketplace and Nexus ERP management system**

[![Validate](https://github.com/faizan200991/SmartShop/actions/workflows/validate.yml/badge.svg?branch=main)](https://github.com/faizan200991/SmartShop/actions/workflows/validate.yml)
[![React](https://img.shields.io/badge/React-TypeScript-149eca)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-Frontend-646cff)](https://vite.dev/)
[![Contributions](https://img.shields.io/badge/contributions-welcome-brightgreen)](CONTRIBUTING.md)

SmartShop is a learning project for exploring e-commerce workflows, seller operations and enterprise resource planning (ERP) through a single React application. It includes a standalone, browser-local demonstration with fictional data. No cloud account, real payment or API key is required.

## Application Screenshots

### Home Page

![Home Page](docs/screenshots/home-hero.png)

### Product Catalogue

![Product Catalogue](docs/screenshots/catalogue.png)

### Seller Center

![Seller Center](docs/screenshots/seller-center.png)

### Nexus ERP Admin Dashboard

![Nexus ERP Admin Dashboard](docs/screenshots/admin-dashboard.png)

## Features

| Customer storefront | Seller Center | Nexus ERP |
| --- | --- | --- |
| Product catalogue and search | Seller inventory | Transaction overview |
| Product details and reviews | Seller-scoped order views | Order status management |
| Cart and wishlist | Product management | User registry |
| Simulated checkout and order tracking | Local demonstration data | Local data reset |

The interface supports English and Malay, with translation improvements tracked in the backlog.

## Quick start

Requirements: Git, Node.js 24 and npm.

```sh
git clone https://github.com/faizan200991/SmartShop.git
cd SmartShop
npm ci
npm run dev
```

Open [the local storefront](http://127.0.0.1:3000/) or [the demo sign-in](http://127.0.0.1:3000/login). Select Customer, Seller or Administrator. No real credentials are needed.

## Architecture

```mermaid
flowchart TD
    A[React storefront] --> D[Browser-local demo adapter]
    B[Seller Center] --> D
    C[Nexus ERP] --> D
    D --> E[Local storage: fictional records]
    D --> F[Session storage: simulated role]
    G[Planned optional Supabase mode] -. future integration .-> H[PostgreSQL and database policies]
```

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router and Lucide.
- **Current data layer:** fictional seed data and local browser persistence.
- **Future data layer:** optional Supabase Auth and PostgreSQL. The starter SQL schema is not a connected or verified production database.

See [architecture and role boundaries](docs/architecture.md), [local development](docs/local-development.md) and [Supabase migration](docs/supabase-migration.md).

## Development and validation

```sh
npm run lint
npm test
npm run build
npm audit
```

GitHub Actions runs the repository validation workflow. The current tests focus on demo data, checkout calculations, stock changes and simulated role restrictions. See the [tests](tests/) directory.

## Roadmap

The [SmartShop Development Roadmap](https://github.com/users/faizan200991/projects/7) organizes 50 initial contribution tasks across five milestones:

| Milestone | Focus |
| --- | --- |
| MVP 1 | Foundation |
| MVP 2 | Customer Experience |
| MVP 3 | Nexus ERP and Seller Center |
| MVP 4 | Quality and Accessibility |
| MVP 5 | Supabase and PostgreSQL |

Explore the [issue backlog](https://github.com/faizan200991/SmartShop/issues) or [milestones](https://github.com/faizan200991/SmartShop/milestones). The [local backlog](docs/backlog.md) documents planned tasks.

## Contributing

Contributions are welcome, from documentation and accessibility to frontend features, test coverage and future database integrations. Start with the [contribution guide](CONTRIBUTING.md), follow the [code of conduct](CODE_OF_CONDUCT.md), and check [good first issues](https://github.com/faizan200991/SmartShop/labels/good%20first%20issue).

Report security concerns using the [security policy](SECURITY.md), not a public issue containing sensitive data.

## Demo limitations

This project is not a commercial store. All orders and payments are simulated, and local role switching is not real authentication or authorization. Browser-local data is editable by the browser owner. Do not enter real personal, financial or customer information. Bundled demo illustrations are simple placeholders. External fonts and optional user-entered image URLs may still load remotely. Review third-party licenses before redistribution.

## Hero banner assets

The homepage carousel uses the original SVG illustrations in `public/demo/hero-1.svg` through `hero-4.svg`. These were created for SmartShop, have no third-party image source, and are distributed under this repository's MIT License (© 2026 Zikrullah Faizan).

## Maintainer

[Zikrullah Faizan](https://github.com/faizan200991)
