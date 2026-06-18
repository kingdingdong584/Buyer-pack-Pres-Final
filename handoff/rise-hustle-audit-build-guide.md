# Rise & Hustle Systems — Audit, Build Sequence, and How-To Guide

## Source of truth
Use this file order exactly.

## All files created tonight

### 0. Source materials
1. `Rebuilt(2).pdf` — original product source PDF
2. `5287AEB0-1776-49CC-8B6B-FEB90572FEFF.jpeg` — screenshot
3. `C72A24A8-7D9F-4B32-9DBD-D6E68FA05D46.png` — screenshot
4. `B99CD01C-7A4B-4143-A4D2-869BFF500A76.jpeg` — screenshot
5. `E8184958-01EF-4FD2-817A-C35182608A91.png` — screenshot

### 1. Content seed artifacts
6. `rise-hustle-seed.json` — normalized content for all 10 systems
7. `import-rise-hustle-seed.ts` — Supabase seed/import script

### 2. Database migrations
8. `rise-hustle-remaining-pieces/0001_rise_and_hustle_core.sql` — core schema
9. `0002_rise_and_hustle_rls.sql` — row-level security policies
10. `rise-hustle-remaining-pieces/0003_rise_and_hustle_storage_and_indexes.sql` — storage and indexes
11. `rise-hustle-remaining-pieces/0004_rise_and_hustle_production_hardening.sql` — production hardening

### 3. App packages
12. `rise-hustle-nextjs-scaffold.zip` — early scaffold
13. `rise-hustle-nextjs-implemented.zip` — implemented app pass
14. `rise-hustle-production-ready.zip` — main production-ready app package
15. `rise-hustle-master-artifacts.zip` — archive bundle of all major artifacts
16. `rise-hustle-remaining-pieces.zip` — missing pieces bundle

### 4. Docs and operational files
17. `rise-hustle-staging-uat-launch-runbook.md` — staging/UAT and launch runbook
18. `rise-hustle-secrets-inventory.md` — secrets/env inventory template
19. `rise-hustle-remaining-pieces/build-and-deploy-order.md` — build/deploy order
20. `rise-hustle-remaining-pieces/production-zip-manifest.md` — production zip manifest
21. `rise-hustle-remaining-pieces/remaining-pieces-checklist.md` — final checklist

---

## Exact build order

### Phase 1 — start from the right codebase
1. Unzip `rise-hustle-production-ready.zip`
2. Create a new GitHub repo
3. Put the unzipped production app at the repo root
4. Commit the clean baseline

Do not build from:
- `rise-hustle-nextjs-scaffold.zip`
- `rise-hustle-nextjs-implemented.zip`

Those are history, not the main build.

### Phase 2 — create backend
5. Create a new Supabase project
6. In Supabase SQL editor, run migrations in this exact order:
   - `0001_rise_and_hustle_core.sql`
   - `0002_rise_and_hustle_rls.sql`
   - `0003_rise_and_hustle_storage_and_indexes.sql`
   - `0004_rise_and_hustle_production_hardening.sql`
7. Create or confirm the private `exports` storage bucket
8. Verify RLS is enabled on the protected tables

### Phase 3 — load product content
9. Add env vars locally for Supabase service access
10. Run `import-rise-hustle-seed.ts` against `rise-hustle-seed.json`
11. Verify the 10 systems imported correctly
12. Verify modules and worksheet fields are ordered correctly

### Phase 4 — payments
13. Create Stripe product(s) and price(s)
14. Add checkout and customer portal configuration
15. Add Stripe webhook endpoint pointing to your deployed app
16. Save Stripe live and test secrets in env vars

### Phase 5 — deploy app
17. Create a Vercel project linked to GitHub
18. Add all required env vars from `rise-hustle-secrets-inventory.md`
19. Deploy to a staging environment first
20. Test auth, content load, worksheet save, export, and billing

### Phase 6 — validate
21. Follow `rise-hustle-staging-uat-launch-runbook.md`
22. Use `remaining-pieces-checklist.md`
23. Fix any staging issues
24. Switch to production env vars
25. Deploy production

---

## Which file to use for what

- `rise-hustle-production-ready.zip`  
  Main codebase. Use this to build and ship.

- `rise-hustle-seed.json`  
  Content source for systems, modules, worksheet fields.

- `import-rise-hustle-seed.ts`  
  Script that loads the seed into Supabase.

- `0001` to `0004` migrations  
  Database setup. Must be applied in order.

- `rise-hustle-secrets-inventory.md`  
  Use this to fill Vercel, Supabase, and Stripe env vars.

- `rise-hustle-staging-uat-launch-runbook.md`  
  Use this before going live.

- `rise-hustle-master-artifacts.zip`  
  Archive/reference bundle. Not the repo root.

- `rise-hustle-remaining-pieces.zip`  
  Backfill bundle for missing standalone files.

---

## Exact next steps

### Step 1
Download and unzip:
- `rise-hustle-production-ready.zip`
- `rise-hustle-seed.json`
- `import-rise-hustle-seed.ts`
- `0002_rise_and_hustle_rls.sql`
- `rise-hustle-remaining-pieces.zip`
- `rise-hustle-secrets-inventory.md`
- `rise-hustle-staging-uat-launch-runbook.md`

### Step 2
Open `rise-hustle-remaining-pieces.zip` and extract:
- `0001_rise_and_hustle_core.sql`
- `0003_rise_and_hustle_storage_and_indexes.sql`
- `0004_rise_and_hustle_production_hardening.sql`
- `.env.production.template`
- supporting docs

### Step 3
Create accounts/projects:
- GitHub repo
- Supabase project
- Stripe account/products
- Vercel project
- domain/DNS

### Step 4
Run DB setup in Supabase with migrations `0001` → `0004`

### Step 5
Set env vars from the secrets inventory

### Step 6
Run the seed import script

### Step 7
Deploy staging on Vercel

### Step 8
Run the UAT checklist and launch runbook

### Step 9
Switch to live Stripe + production domain

### Step 10
Deploy production

---

## How-to guide

### A. Set up the repo
1. Unzip `rise-hustle-production-ready.zip`
2. Create a folder named `rise-hustle-systems`
3. Put the production-ready app files in that folder
4. Initialize git
5. Push to GitHub

Example:
```bash
mkdir rise-hustle-systems
cd rise-hustle-systems
git init
git add .
git commit -m "Initial production-ready baseline"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### B. Set up Supabase
1. Create a Supabase project
2. Open SQL editor
3. Run:
   - `0001_rise_and_hustle_core.sql`
   - `0002_rise_and_hustle_rls.sql`
   - `0003_rise_and_hustle_storage_and_indexes.sql`
   - `0004_rise_and_hustle_production_hardening.sql`
4. Create a private bucket named `exports`
5. Copy:
   - project URL
   - anon key
   - service role key

### C. Set up env vars
Use:
- `rise-hustle-secrets-inventory.md`
- `.env.production.template`

Create local `.env.local` and fill every required value.

### D. Import content
Install deps, then run the import script.

Example:
```bash
pnpm install
pnpm add @supabase/supabase-js
pnpm add -D tsx

NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL \
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY \
pnpm tsx ./scripts/import-rise-hustle-seed.ts ./rise-hustle-seed.json
```

If the script path differs, move `import-rise-hustle-seed.ts` into your `scripts/` folder first.

### E. Set up Stripe
1. Create product: Pro Access
2. Create price
3. Add checkout success/cancel URLs
4. Add customer portal configuration
5. Create webhook endpoint pointing to your deployed app
6. Copy:
   - secret key
   - webhook signing secret
   - price ID

### F. Deploy to Vercel
1. Import GitHub repo into Vercel
2. Add env vars
3. Deploy to preview/staging
4. Test:
   - landing page
   - auth
   - system selection
   - module execution
   - worksheet save/resume
   - progress dashboard
   - export generation
   - Stripe checkout
   - webhook updates

### G. Launch
1. Use the runbook
2. Swap test Stripe keys for live keys
3. Point domain to Vercel
4. Re-test export and checkout
5. Go live

---

## What is still not auto-done for you

These are not code gaps; they are platform tasks you still must do:
- create the actual Supabase project
- create the actual Stripe product/price/webhook
- create the Vercel project
- set real env vars
- configure domain/DNS
- run staging/UAT
- launch production

---

## Recommended “single source of truth” set

If you only want the minimum set to build:
1. `rise-hustle-production-ready.zip`
2. `rise-hustle-seed.json`
3. `import-rise-hustle-seed.ts`
4. `0001_rise_and_hustle_core.sql`
5. `0002_rise_and_hustle_rls.sql`
6. `0003_rise_and_hustle_storage_and_indexes.sql`
7. `0004_rise_and_hustle_production_hardening.sql`
8. `rise-hustle-secrets-inventory.md`
9. `rise-hustle-staging-uat-launch-runbook.md`

Everything else is secondary/reference.
