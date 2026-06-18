# Rise & Hustle Systems

Launch-ready guided execution platform and premium business systems asset.

## What is included
- Full Next.js application source code
- Organized Supabase migrations in `migrations/`
- Seed data and import script in `seed/`
- Buyer handoff and launch docs in `handoff/`
- Original source content in `source-materials/`
- Asset manifest and buyer handoff summary in the repo root

## Buyer-facing repository structure
- `app/` Next.js App Router pages and API routes
- `components/` UI components
- `types/` domain and database types
- `scripts/` helper scripts
- `docs/` deployment notes
- `migrations/` ordered SQL migrations
- `seed/` seed JSON and import script
- `handoff/` buyer docs and launch materials
- `source-materials/` original source content
- `.env.example` environment variable template
- `ASSET_MANIFEST.md` file-by-file inclusion summary
- `BUYER_HANDOFF.md` buyer summary and quick-start
- `SALE_SCOPE.md` included vs not-included scope
- `WHAT_BUYER_NEEDS_TO_CONFIGURE.md` exact buyer setup steps

## Ordered setup
1. Run:
   - `migrations/0001_rise_and_hustle_core.sql`
   - `migrations/0002_rise_and_hustle_rls.sql`
   - `migrations/0003_rise_and_hustle_storage_and_indexes.sql`
   - `migrations/0004_rise_and_hustle_production_hardening.sql`
2. Configure environment variables using `.env.example` and `handoff/rise-hustle-secrets-inventory.md`
3. Import `seed/rise-hustle-seed.json` with `seed/import-rise-hustle-seed.ts`
4. Deploy to Vercel
5. Run staging/UAT
6. Go live

## Accurate sale framing
This repository is a launch-ready and deploy-ready asset package. The buyer still needs to provide their own live credentials for Supabase, Stripe, Vercel, and any domain they choose to use.

## Start here
- `ASSET_MANIFEST.md`
- `BUYER_HANDOFF.md`
- `SALE_SCOPE.md`
- `WHAT_BUYER_NEEDS_TO_CONFIGURE.md`
- `handoff/rise-hustle-audit-build-guide.md`
- `handoff/rise-hustle-staging-uat-launch-runbook.md`
