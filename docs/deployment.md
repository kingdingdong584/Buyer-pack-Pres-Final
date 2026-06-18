# Deployment Notes

## Vercel
- Runtime: Node.js
- Region: choose the same primary region as Supabase
- Set all environment variables from `.env.example`
- Then cross-check with `handoff/rise-hustle-secrets-inventory.md`
- Ensure the export route has the runtime settings required by your hosting plan

## Supabase
- Run migrations in order from `migrations/0001` through `migrations/0004`
- Configure SMTP / magic-link auth
- Keep the `exports` bucket private if using signed URLs
- Service role key is required on the server only

## Stripe
- Add the product and price used for paid access
- Configure the webhook to `/api/stripe/webhook`
- Forward events in local dev with Stripe CLI:
  `stripe listen --forward-to localhost:3000/api/stripe/webhook`

## Final check
Use `handoff/rise-hustle-staging-uat-launch-runbook.md` before launch.
