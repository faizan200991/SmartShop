# PostgreSQL migration plan

The browser demo is independent of Supabase. The draft SQL migration defines profiles, products, orders, order items and reviews with keys, constraints and restrictive read policies. It is intentionally not a full backend and has not been executed. Do not run it in GeminiExplainIt or any existing project. Use a new dedicated Supabase project when ready.

Remaining: implement Supabase Auth and trusted profile provisioning; map the demo adapter to typed repositories; assign admin roles through a trusted server/database operator; implement an atomic checkout RPC that locks stock and calculates prices from the catalog; implement per-seller fulfillment and authorized reporting; implement RLS allow/deny integration tests; verify migrations on an empty database; test both modes. Never place service-role secrets in browser code.

Reference: https://supabase.com/docs/guides/database/postgres/row-level-security
