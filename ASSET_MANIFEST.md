# Asset Manifest

## Core App
- `app/`
- `components/`
- `docs/`
- `scripts/`
- `types/`
- `middleware.ts`
- `next.config.ts`
- `package.json`
- `postcss.config.js`
- `tailwind.config.ts`
- `tsconfig.json`
- `.env.example`

## Canonical Database Migrations
- `migrations/0001_rise_and_hustle_core.sql`
- `migrations/0002_rise_and_hustle_rls.sql`
- `migrations/0003_rise_and_hustle_storage_and_indexes.sql`
- `migrations/0004_rise_and_hustle_production_hardening.sql`

## Seed / Content Import
- `seed/rise-hustle-seed.json`
- `seed/import-rise-hustle-seed.ts`

## Buyer / Handoff Docs
- `BUYER_HANDOFF.md`
- `SALE_SCOPE.md`
- `WHAT_BUYER_NEEDS_TO_CONFIGURE.md`
- `handoff/rise-hustle-audit-build-guide.md`
- `handoff/rise-hustle-finish-pack.md`
- `handoff/rise-hustle-secrets-inventory.md`
- `handoff/rise-hustle-staging-uat-launch-runbook.md`

## Source Materials
- `source-materials/AI-Business-Systems-Master-Bundle-Flagship-Edition(2).pdf`

## Notes
- `migrations/` is the canonical migration source of truth.
- Root-level duplicate migration files were removed for buyer clarity.
