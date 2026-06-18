# WHAT_BUYER_NEEDS_TO_CONFIGURE

## Required accounts
1. Supabase
2. Stripe
3. Vercel
4. GitHub
5. Optional custom domain

## Required actions
1. Create a Supabase project
2. Run the SQL migrations in `migrations/0001` through `migrations/0004`
3. Add environment variables from `.env.example` and `handoff/rise-hustle-secrets-inventory.md`
4. Run the seed import from `seed/import-rise-hustle-seed.ts`
5. Create Stripe product, price, and webhook
6. Deploy the app to Vercel
7. Run staging/UAT from `handoff/rise-hustle-staging-uat-launch-runbook.md`

## Buyer credential responsibility
The buyer must supply all live keys, webhook secrets, and account-level credentials. Those are intentionally not included in this repository.
