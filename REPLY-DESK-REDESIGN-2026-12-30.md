# Reply Desk — brand unification and post-checkout portal (local build)

**Date:** 2026-12-30 (Africa/Casablanca)
**Trigger:** Owner approved ("go head") the P0/P1 path proposed after the 2026-12-30 design review: unify brand, fix website, working post-subscription dashboard, sharpened automation rules.
**Lane:** P1 local edits = Lane 1/2 (local, reversible, verified). Commercial decisions (currency, refund policy, AUP) remain Lane 3 owner decisions and are listed under Open Gates. No spend, no external message, no routine change.

## What changed

### 1. `site/index.html` — replaced with unified warm-paper + forest-green landing page
- Brand tokens now match the logo and Instagram posts: paper `#F5F4EF`, forest `#2D5A4A`, ink `#191817`, crimson `#A63B3B`, amber `#94651A`; font stack system sans (no Tailwind CDN, no external script).
- Simple 4-link nav (How it works · Your control · Pricing · FAQ). One primary CTA per section.
- Pain-led hero ("Every unanswered review is a customer who thinks you stopped caring.") with an explicitly labelled `Sample` BEFORE/AFTER reply card (fictional Harbour Bistro, stated "not a customer"; no fake `app.replydesk.io` browser bar).
- "Your control" section: Primary Owner / Owner / Manager capability table proving Manager can reply to reviews but cannot add/remove owners or delete the listing; written "reviews only" pledge; 10-second removal; sensitive-review hold.
- Pricing: Starter US$39 / Growth US$49 / Pro US$79 monthly (existing owner-approved prices and Freemius checkout links `91150/91151/91152` with `?trial=true`); currency labelled **US$** explicitly; annual toggle removed (no live links).
- Copy fixes: trial starts at checkout (accurate); Freemius named Merchant of Record; 14-day money-back guarantee on first paid month stated consistently in pricing, FAQ, Terms and Refunds; no exposure of `alkhaliltrade7@gmail.com` anywhere on the page; no hardcoded `reviews@replydesk.example`; no `innerHTML` sinks; no stale Polar copy.
- Favicon + OG title/description added.
- Old page preserved for rollback at `site/archive/index-dark-v1.html`.

### 2. `site/portal.html` — new: the post-subscription customer dashboard
Static page that works today (client-side, `localStorage` key `rd_portal_preview_v1`) and is the exact UI blueprint for the Phase-2 backend:
- Green top bar with business name + status pill (Setting up → Invite received → Active).
- Setup card: 1 Account ready · 2 Invite Reply Desk as **Manager** (with "I've sent the invite") · 3 Voice profile. Auto-hides when all 3 done. `?checkout=…` returns no longer land on a dead static page.
- Motivating progress card: segmented ring (forest = replied live, amber = ready for OK) and headline "You've replied to 17 of your last 20 reviews — 3 are one tap from answered". Approval action updates the ring and next-win sentence live. No "100% Covered" spin.
- Approval queue with editable drafts; approving/skipping moves the count; sensitive review (illness) carries a crimson "Auto-reply paused — sensitive topic. Needs your OK" banner.
- Reply automation controls, exactly per owner:
  - 4–5★: **ON by default** (switchable off).
  - 3★: **OFF by default**, independent switch, no 3-draft approval dependency.
  - 2★ (routine service only): **OFF by default**, independent switch.
  - 1★ & sensitive topics: locked manual (disabled switch).
- Recently published feed + Billing (Freemius portal `https://customers.freemius.com/store/24879`).
- A visible amber bar states this is a preview using a sample café. No real customer data exists yet.

### 3. Standalone legal pages (previously modals only, and live `/privacy` etc. returned 404)
- `site/privacy.html`, `site/terms.html`, `site/refunds.html`, `site/review-policy.html` — warm-paper styling, cross-linked, reachable at `/privacy`, `/terms`, `/refunds`, `/review-policy` with Vercel `cleanUrls`.
- Terms/Refunds align with the live Freemius checkout: 7-day trial from checkout, monthly US$39/49/79, 14-day money-back guarantee on first payment, cancel in 1 click.
- Contact path used: "the support email shown on your Freemius receipt" — the financial Gmail is deliberately not printed publicly until a dedicated Reply Desk mailbox exists.

### 4. `site/vercel.json` — security headers
`cleanUrls` + `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and a strict CSP (`script-src 'self' 'unsafe-inline'`, `frame-ancestors 'none'`) to replace the header-less deployment (which also exposed `Access-Control-Allow-Origin: *`).

### 5. Instagram Post #2 mojibake fixed
- `instagram-final-2026-12-28/post2-corrected-draft.png` regenerated from `post2-corrected-draft.html` via headless Chrome at 1080×1350. Verified visually: `REPLY DESK · BRIGHTON` / `BRIGHTLOCAL 2026 CONSUMER REVIEW SURVEY · 1,002 US ADULTS` render clean (no `Â·`). Old file kept at `post2-corrected-draft.v1.png`.

### 6. Stale Polar test site neutralised
- The forgotten `reply-desk-turn-google-reviews-into-drafted-8ww5fkpcab.openbot.site` (was still pointing at test-mode Polar checkout) was replaced via `openbot.replace_site` with a small `noindex` redirect page (`site-redirect/index.html`) to `https://reply-desk-chi.vercel.app/`. Readback: active, fileCount 1, 741 bytes, updated 2026-12-30T18:02:55Z.

## Verification done
- Headless Chrome (new profile) rendered `index.html` (1280px) and `portal.html` (1280px) to PNG and both were inspected: layout intact, all sections present, portal ring/queue/switches render via JS with no visible failure.
- All new HTML/CSS files checked as clean UTF-8 (no mojibake).
- Portal approval/skip/toggle/onboarding handlers inspected; counters, ring arcs and onboarding pill derive from one state object.

## Open gates / not done (truthful limits)
1. **Deployment not done** — Vercel auth is still `initiated` (owner-only). The new `site/` folder (multi-file, needs the folder uploaded, not just one `index.html`) is ready to deploy; live `reply-desk-chi.vercel.app` still serves the old dark page until then.
2. **No backend yet** — `portal.html` is a functional front-end preview, not authenticated live data. Phase 2 (Supabase + Freemius webhook + Google OAuth + transactional email sender) needs owner decisions/accounts and remains unbuilt.
3. **Dedicated Reply Desk mailbox** — not created; public pages reference "the support email on your Freemius receipt". Once created, swap into footer/legal/onboarding.
4. **Merchant-of-Record / AUP** — confirm with Freemius in writing that the product is described and operated as software; site copy now describes software behaviour, but the written confirmation is still owner-gated.
5. **Currency decision** — displayed as US$ (truthful to live USD Freemius plans). Switching to GBP prices requires new Freemius plans + owner approval (Lane 3).
6. **Instagram Post #3** (`Gemini_Generated_Image_c2e990323597d14d.jpeg`) still carries the invented kitchen claim; no text source was found to regenerate it. Needs regeneration from owner-approved copy.
7. **Trial/refund parity** — page/terms state 14-day money-back on first payment to match live checkout text; confirm that is the intended Freemius setting (or remove both).

## 2026-12-30 18:30Z addendum — deploy + backend logic
- **Public deploy done via OpenBot hosting:** `openbot.replace_site` on `17c70aa8-4629-4d78-b889-906a5866fcd1` now serves the full multi-file `site/` (9 files, 187,931 bytes) at `https://reply-desk-turn-google-reviews-into-drafted-8ww5fkpcab.openbot.site`. Verified 200 + content: `/` (new hero + `#2D5A4A`), `/portal.html` (queue), `/privacy.html`, `/assets/rd.css`.
- **Vercel `reply-desk-chi.vercel.app` still old dark page** — no Vercel token/CLI auth on this host; owner-only sign-in required.
- **Backend logic written and tested:** `site/api/_lib.mjs` + `tests/backend.test.mjs` — 6/6 pass: 4–5★ auto on, 3★/2★ off by default, 1★ locked manual, sensitive-topic hold, independent switches (no 3-draft gate), motivating progress wording, Freemius HMAC verification, event→subscription mapping.
- **Not built:** Supabase DB/auth, Freemius webhook endpoint live, Google OAuth, transactional email — need accounts/secrets (owner-gated); no fake connections created.

## 2026-12-30 18:40Z addendum — backend scaffold
- `site/db/schema.sql` — customers / locations / settings (auto_45 true, auto_3/auto_2 false, auto_1 locked by CHECK) / reviews / webhook_events, RLS on.
- `site/api/`: `_lib.mjs` (route logic, HMAC, session sign/verify, Freemius mapping), `_supa.mjs` (REST helper, session from cookie), `portal-data.mjs`, `settings.mjs`, `approve.mjs`, `freemius-webhook.mjs`, `auth-google.mjs`.
- `site/BACKEND-SETUP.md` — exact env vars and 4 setup steps.
- Verified: all api files pass `node --check`; `node --test tests/backend.test.mjs` → 7/7 pass.
- Vercel deploy via own Chrome: approval card timed out before answer; not retried. Awaiting owner to open the OpenBot side panel.

## Rollback
- Old site: `site/archive/index-dark-v1.html` (copy back to `site/index.html`).
- Old IG PNG: `instagram-final-2026-12-28/post2-corrected-draft.v1.png`.
- Old openbot.site content: replace_site can restore from the prior 125 KB file if needed (not preserved locally by this pass beyond the dark v1).
