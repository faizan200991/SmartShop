# Architecture and role boundaries

SmartShop is a React app that runs completely in the browser. There is no server and no connected database. One file, `src/demoBackend.ts`, plays the part of the backend.

```mermaid
flowchart LR
    P[Pages<br/>src/pages] --> X[Contexts<br/>src/context]
    P --> B[Demo backend<br/>src/demoBackend.ts]
    X --> B
    B --> L[Local storage<br/>users, products, orders, reviews]
    B --> S[Session storage<br/>selected role]
    X --> C[Local storage<br/>cart, wishlist, language]
```

| Part | Job |
| --- | --- |
| `src/App.tsx` | Routes and navigation |
| `src/pages` | One file for each screen. Seller Center and Nexus ERP share `AdminDashboard.tsx` |
| `src/context` | Current user, cart, wishlist and language |
| `src/demoBackend.ts` | Stores the data and applies the role rules |
| `supabase` | A draft database schema. Nothing in the app uses it |

## Customer flow

```mermaid
flowchart TD
    A[Choose Customer on /login] --> B[Browse products]
    B --> C[Add to cart]
    C --> D[Simulated checkout]
    D --> E{Is there enough stock?}
    E -- No --> F[Error message, no order]
    E -- Yes --> G[Order is saved as Pending<br/>and stock goes down]
    G --> H[Follow the order on /orders]
    B --> I[Write a review]
```

Checkout takes the prices from the stored products, not from the cart.

## Seller flow

```mermaid
flowchart TD
    A[Choose Seller on /login] --> B[Seller Center on /admin]
    B --> C[Inventory:<br/>add, edit or delete own products]
    B --> D[Orders:<br/>only own order lines]
    D --> E{Does the order have<br/>only this seller?}
    E -- Yes --> F[Change the order status]
    E -- No --> G[The change is refused]
```

## Administrator flow

```mermaid
flowchart TD
    A[Choose Administrator on /login] --> B[Nexus ERP on /admin]
    B --> C[Orders:<br/>see all, change any status]
    B --> D[Inventory:<br/>manage all products]
    B --> E[Users:<br/>see the user list]
    B --> F[System Tools:<br/>reset or clear the demo data]
```

## What each role can do

| Action | Customer | Seller | Administrator |
| --- | --- | --- | --- |
| See products and reviews | Yes | Yes | Yes |
| Place an order | Yes | No | No |
| Write a review | Yes | No | No |
| See orders | Own | Own order lines | All |
| Change an order status | No | Orders with no other seller | All |
| Add products | No | Yes | Yes |
| Edit or delete products | No | Own | All |
| See users | Own profile | Own profile | All |
| Reset the demo data | No | No | Yes |

## These rules are not security

The rules above run in the browser, on a computer that the user controls. That user can:

- choose any role on `/login`, without a password
- edit the records in local storage
- change the code in the developer tools and skip a check

Hiding a button or a page has the same limit. It makes the app easier to use, but it protects nothing.

A real store needs a server that knows who the user is and checks every request. For SmartShop, that is planned with Supabase Auth and database policies. See the [migration plan](supabase-migration.md). Until then, use fictional data only.
