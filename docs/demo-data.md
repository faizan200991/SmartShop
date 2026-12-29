# Demo data

SmartShop has no server. All records are fictional and stay in your browser. This page explains where they are, how to reset them and what the demo roles mean.

## Where the data is

| Data | Browser storage | Key | How long it stays |
| --- | --- | --- | --- |
| Users, products, orders and reviews | Local storage | `smartshop.demo.v1` | Until you reset it or clear the site data |
| Cart | Local storage | `smartshop_demo_cart_v1` | Same |
| Wishlist | Local storage | `smartshop_demo_wishlist_v1` | Same |
| Language | Local storage | `language` | Same |
| Selected role | Session storage | `smartshop.demo.role.v1` | Until you sign out or close the tab |

- Another browser, a private window or another address (such as a different port) starts with its own fresh data.
- If the main record is missing or damaged, the app starts from the original data.
- If the browser blocks saving, changes to the main record last until you reload the page.

## Reset the data

1. Open `/login` and choose **Administrator**.
2. Go to the dashboard and open **System Tools**.
3. Choose an action and confirm it.

| Button | What it does |
| --- | --- |
| **Generate Full Demo Suite** | Restores the original users, products and orders, and removes all reviews |
| **Restore Demo Fixtures** | Does the same as the button above |
| **Deep Wipe Database** | Removes all products, orders and reviews, and restores the original users |

These buttons don't change the cart, the wishlist or the language. After a wipe, the cart can still list products that no longer exist, and checkout rejects them.

To start completely fresh, clear the site data for `127.0.0.1:3000` in your browser settings.

## Switch roles

Use **Switch demo role** at the top of any page, or open `/login`. No password is needed.

| Role | Can do |
| --- | --- |
| Customer | Place orders, see their own orders, write reviews |
| Seller | Manage their own products, see order lines for them, and update orders that have no other seller |
| Administrator | See all orders and users, manage all products and order statuses, reset the data |

All roles use the same records in one browser. For example, an order placed as Customer appears for Seller too.

## Roles are not real authentication

Real authentication proves who a user is, and a server decides what that user can do. Here:

- Anyone can choose any role, including Administrator.
- All checks run in the browser, in `src/demoBackend.ts`. The owner of the browser can edit the stored data or skip the checks.

The roles show how the screens differ. They protect nothing, so never enter real personal or payment data.
