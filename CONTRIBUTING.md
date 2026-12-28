# Contributing to SmartShop

SmartShop is a fictional educational marketplace. Customer, seller and administrator roles are browser-local simulations, not production authentication.

1. Read the issue and comment before starting; coordinate with the maintainer. Do not duplicate an active PR.
2. Fork and clone the repository, then create a focused branch. Use Node.js 24 and npm.
3. Run `npm ci`, then `npm run dev`. No credentials are needed for the default demo.
4. Use fictional data only. Do not use real payments, receipts, personal records or cloud credentials.
5. Run `npm run lint`, `npm test`, `npm run build`, `npm audit` and `git diff --check`. Report actual results and skipped checks; disclose material AI assistance. For UI work include actual screenshots and viewport sizes.
6. Open a focused PR with rationale, tests and a linked issue when appropriate. Do not merge unrelated changes or claim checks you did not run.

Supabase work must use a disposable isolated database. Never place a service-role key in frontend code. Read `docs/supabase-migration.md` before database changes. Report security issues privately as described in SECURITY.md.
