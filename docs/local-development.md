# Local development (private preparation branch)

SmartShop is temporarily restricted to localhost using the fictional Firebase project `demo-smartshop`. Do not deploy this build. Do not use real credentials or records. Firebase Hosting for a public fictional-data demo is a later step.

1. Install Node.js, Java 21 or newer, and the Firebase CLI.
2. In one terminal, run `firebase emulators:start --project demo-smartshop --only auth,firestore,storage`.
3. In another terminal, run `npm ci`, then `npm run dev`.
4. Open http://127.0.0.1:3000 and the emulator UI at http://127.0.0.1:14000.

The emulator database begins empty. Use fictional data only. Existing Firestore rules and administrator logic are not yet hardened; do not consider this a production security configuration. Storage access is intentionally denied until receipt handling can be tested safely. The original applet configuration is removed from the working tree, not Git history. Do not publish the repository before history and secret review.
