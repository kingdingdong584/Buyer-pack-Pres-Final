# Rise & Hustle Systems — Secrets and Keys Inventory

No live secrets, tokens, or private keys were found in the delivered artifacts.
The project currently includes only placeholders in `.env.example`, not real credentials.

Keep this file **outside** the master zip and use it as your secure setup checklist.

## Required secrets / keys

### Supabase
- `NEXT_PUBLIC_SUPABASE_URL`
  - Public project URL
  - Used by browser and server
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - Public anon key
  - Used by browser and server SSR auth
- `SUPABASE_SERVICE_ROLE_KEY`
  - **Secret**
  - Server only
  - Used for admin tasks, storage signing, import scripts, export generation, and privileged writes

### Stripe
- `STRIPE_SECRET_KEY`
  - **Secret**
  - Server only
  - Used for checkout, portal, and subscription lookups
- `STRIPE_WEBHOOK_SECRET`
  - **Secret**
  - Server only
  - Used to verify Stripe webhook signatures
- `STRIPE_PRICE_PRO_MONTHLY`
  - Price ID, not a secret, but keep private to ops
- `STRIPE_PRICE_PRO_YEARLY`
  - Price ID, not a secret, but keep private to ops

### App / runtime
- `NEXT_PUBLIC_APP_URL`
  - Public base URL
- `STRIPE_SUCCESS_URL`
  - Public redirect URL
- `STRIPE_CANCEL_URL`
  - Public redirect URL
- `SUPABASE_EXPORTS_BUCKET`
  - Bucket name, usually `exports`
- `EXPORT_URL_TTL_SECONDS`
  - Signed URL TTL
- `PUPPETEER_EXECUTABLE_PATH`
  - Only needed if your deployment overrides default Chromium path
- `LOG_LEVEL`
  - `debug`, `info`, `warn`, or `error`

## Recommended secure storage

Store real values in:
- Vercel project environment variables
- 1Password / Bitwarden / Dashlane / LastPass shared vault
- Supabase dashboard secrets
- Stripe dashboard only for Stripe-managed secrets

Do **not** commit:
- `.env.local`
- `.env.production`
- copied service role keys
- Stripe webhook signing secrets

## Production env file template

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_PRO_MONTHLY=
STRIPE_PRICE_PRO_YEARLY=
STRIPE_SUCCESS_URL=
STRIPE_CANCEL_URL=

SUPABASE_EXPORTS_BUCKET=exports
EXPORT_URL_TTL_SECONDS=3600
PUPPETEER_EXECUTABLE_PATH=
LOG_LEVEL=info
```

## Notes
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` is public by design.
- `SUPABASE_SERVICE_ROLE_KEY` must never be exposed to the browser.
- `STRIPE_WEBHOOK_SECRET` must match the webhook endpoint configured in Stripe.
- For local dev, use a separate Stripe test secret and test price IDs.
- Rotate any secret immediately if it was ever pasted into chat, committed, or shared insecurely.

## Current artifact check result
- `.env.example` contains placeholders only
- no live API keys detected in scanned project files
- no tokens were added to the master zip by this pass
