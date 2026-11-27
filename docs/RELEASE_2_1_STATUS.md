# DryWash OS 2.1 — release evidence

Independent synthetic-data PoC; no real HeadOffice integration. Original main and local data preserved.

## Implemented
- Self-hosted Manrope and Inter (OFL licenses), refined visual hierarchy, forms, focus, spacing and responsive dialogs.
- Motion mini (14.14.0, MIT), dialog entry transition and reduced-motion handling; CSS handles routine interaction. No GSAP duplication.
- In-place table search, pending submit states, explicit session-expiration handling, improved keyboard/dialog accessibility and error feedback.
- Next App Router adapter, pinned dependencies/lockfile, private Blob storage abstraction with ETag conditional writes, creation-race handling and fail-closed configuration.
- Existing four roles, logo and agent mappings preserved.

## Evidence
- npm test: 6/6 passed (4 original tests and 2 storage contract tests with fake SDK).
- npm run build: passed.
- npm run build:next: passed; Turbopack warns about dynamic filesystem tracing of the existing local adapter.
- Chromium Playwright smoke: admin login, customer creation/search, order form and agent navigation, 390px mobile viewport; no horizontal overflow or page errors. Screenshots retained locally under ignored qa-screenshots/.
- Not a complete browser regression, accessibility certification, load test or live-storage integration test.

## Vercel
Protected preview configured. Private Blob store creation denied with HTTP 403; CLI fallback unavailable because Vercel CLI is logged out. For functional cloud demo, create and connect a private Blob store in the intended project (Preview environment) and configure DRYWASH_DEMO_PASSWORD (24+ characters, upper/lowercase, number and symbol) as a sensitive preview environment variable. Redeploy, then verify login, persistence and concurrency. No public storage or ephemeral fallback. Blob is a limited PoC storage model, not a production database.
