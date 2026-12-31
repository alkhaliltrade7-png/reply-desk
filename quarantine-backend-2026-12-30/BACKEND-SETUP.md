# Reply Desk backend — setup (owner-gated steps)

Code is written and unit-tested (`tests/backend.test.mjs`, 7/7). Nothing is connected until the env vars exist.

## 1. Supabase (free tier)
1. Create a project at supabase.com → SQL editor → paste `site/db/schema.sql` → Run.
2. Project settings → API: copy `Project URL` and `service_role` key.

## 2. Google Cloud OAuth (free)
1. Google Cloud console → enable **Google Business Profile API** (request access if the form is shown).
2. OAuth consent screen (External) → add scope `https://www.googleapis.com/auth/business.manage`.
3. Credentials → OAuth client (Web) → authorised redirect URI:
   `https://reply-desk-chi.vercel.app/api/auth-google`
4. Copy Client ID + Client Secret.

## 3. Freemius webhook
Dashboard → Settings → Webhooks → URL `https://reply-desk-chi.vercel.app/api/freemius-webhook`,
events: install, plan change, subscription cancel/renew, payment created, refund. Copy the webhook secret.

## 4. Vercel env vars (Production)
| Key | Value |
|---|---|
| `SUPABASE_URL` | from step 1 |
| `SUPABASE_SERVICE_ROLE_KEY` | from step 1 (server-only) |
| `GOOGLE_CLIENT_ID` | from step 2 |
| `GOOGLE_CLIENT_SECRET` | from step 2 |
| `FREEMIUS_WEBHOOK_SECRET` | from step 3 |
| `SESSION_SECRET` | random 32+ chars |
| `APP_URL` | `https://reply-desk-chi.vercel.app` |

## 5. Email sender (optional, later)
Any free transactional sender with SPF/DKIM (e.g. Brevo/Resend). Needed for: invite confirmation, approval notifications, trial-ending reminder.

## Endpoints written
- `GET  /api/auth-google` — Google consent → callback → session cookie → `/portal.html`
- `GET  /api/portal-data` — signed-in customer's settings, progress, queue, published
- `POST /api/settings` — toggle 4–5★ / 3★ / 2★ (1★ rejected)
- `POST /api/approve` — approve with edited reply / skip
- `POST /api/freemius-webhook` — HMAC-verified subscription sync

## Not yet wired
`portal.html` still runs its preview data; switching it to `/api/portal-data` happens once Supabase is configured (one fetch + replace of the `ITEMS`/`PUBLISHED` constants).
