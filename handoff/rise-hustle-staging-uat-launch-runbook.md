# Rise & Hustle Systems — Staging/UAT Checklist + Launch Runbook

## TL;DR
Use this in order:
1. Provision Supabase, Stripe, Vercel, Storage
2. Run migrations and seed content
3. Deploy to staging
4. Complete UAT
5. Validate billing, export, auth, and permissions
6. Promote to production
7. Monitor first 24 hours

## 1) Environment Setup

### Required services
- Supabase project
- Vercel project
- Stripe account with products/prices
- Private Supabase Storage bucket named `exports`
- Optional: Sentry

### Required environment variables
```bash
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRO_PRICE_ID=
```

### Supabase checks
- Auth enabled
- Email auth configured
- Storage bucket `exports` exists and is private
- RLS enabled on app tables
- Service role only used in server contexts

## 2) Database Setup

### Run migrations in order
1. `0001_rise_and_hustle_core.sql`
2. `0002_rise_and_hustle_rls.sql`
3. `0003_rise_and_hustle_storage_and_indexes.sql`
4. `0004_rise_and_hustle_production_hardening.sql`

### Seed content
Run the import script with the generated seed JSON.

### Verify content
- 10 systems exist
- Each system has ordered modules
- Each module has worksheet fields
- Published systems are visible publicly
- Draft systems are not visible publicly

## 3) Staging Deploy

### Vercel
- Create a staging environment
- Add all environment variables
- Confirm Node runtime supports Puppeteer/Chromium
- Point Stripe webhook to staging route
- Run a staging deployment

### Smoke test after deploy
- Landing page loads
- Systems list loads
- System detail loads
- Auth sign-in works
- Protected routes redirect correctly
- Dashboard loads for signed-in users

## 4) UAT Checklist

### Public browsing
- Landing page renders correctly on mobile and desktop
- CTA goes to system selection
- System cards render with correct titles/outcomes
- System detail shows outcome, design brief, and module path

### Auth
- New user can sign in
- Returning user session persists
- Sign-out works
- Protected pages redirect unauthenticated users

### Guided execution
- Start execution creates progress row
- First module is available
- Future modules are locked
- Worksheet autosave works
- Manual save works
- Continue validates required fields
- Completing a module unlocks the next one
- Completion percent updates correctly
- Resume returns to active module

### Dashboard
- In-progress systems show correct active module
- Completed systems show completed status
- Last updated timestamp changes after save
- Resume button opens correct module

### Export
- Export generates a real PDF
- PDF is stored in private Storage
- Signed URL download works
- PDF includes:
  - user name
  - selected system
  - system outcome
  - completion date
  - module decisions
  - worksheet responses
  - owners
  - next actions
  - review dates

### Billing
- Free user can browse but not use Pro-only flows
- Checkout starts correctly
- Successful payment updates subscription row
- Billing portal opens
- Cancel/renewal webhook events update subscription state
- Duplicate webhook delivery does not create duplicate state changes

### Security / access control
- User cannot read another user's progress
- User cannot read another user's exports
- Public cannot access private export files directly
- Signed URL expires as expected
- Service role key is not exposed to browser

### Mobile UX
- Landing hero spacing looks clean
- System detail page is readable without crowding
- Guided execution sticky actions remain usable
- Sidebar/navigation does not trap the user
- Worksheet fields are easy to use on narrow screens

## 5) Launch Readiness Gates
Do not launch until all are true:
- All migrations applied
- Seed verified
- Staging deploy green
- UAT pass complete
- Stripe live keys configured
- Production webhook configured
- PDF export verified in production-like runtime
- Error logging enabled
- At least one rollback contact and rollback owner assigned

## 6) Production Launch Runbook

### T-24 hours
- Freeze schema/content changes
- Confirm Stripe live products and price IDs
- Confirm production env vars
- Confirm `exports` bucket is private
- Run final seed verification
- Test one end-to-end flow in staging

### T-2 hours
- Deploy production build
- Run migrations
- Verify app health
- Verify auth callback URL
- Verify Stripe webhook is receiving events
- Verify one test sign-in

### T-30 minutes
- Test full happy path:
  1. sign in
  2. choose system
  3. save worksheet
  4. continue module
  5. open dashboard
  6. export PDF
  7. open billing portal

### Launch
- Announce availability
- Monitor logs
- Watch Stripe webhooks
- Watch export failures
- Watch auth errors
- Watch 4xx/5xx rates

## 7) Rollback Plan

### Application rollback
- Re-deploy previous stable Vercel deployment
- Keep DB intact unless a migration is the cause

### Migration rollback
- Only roll back with a prepared SQL down migration
- If no safe down migration exists, hotfix forward instead

### Billing rollback
- Disable checkout CTA temporarily
- Keep portal access enabled for existing subscribers

### Export rollback
- Disable export button
- Keep progress/save features live

## 8) First 24 Hours Monitoring
Track:
- Sign-in success rate
- Checkout conversion start/completion
- Worksheet save failures
- Export success rate
- PDF generation latency
- Webhook failures
- Dashboard load errors

## 9) Ownership
Assign before launch:
- Engineering owner
- Product owner
- Support owner
- Billing owner
- Rollback owner
