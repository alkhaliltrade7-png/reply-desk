# Reply Desk Polar.sh setup + Vercel deploy - 2026-12-27

**Owner request:** finish the Reply Desk Polar setup: three monthly plans with 7-day no-card trials, trial reminder, three permanent checkout links, Customer Portal link, wire them into `index.html`, deploy on `vercel.com/drop` and claim the permanent `vercel.app` URL, verify live no-card checkout, set return/success URLs.
**Lane:** mechanical execution of the owner's explicit instruction (existing prices $39/$49/$79 and the public site already approved). No new decision, no spend.
**Protocol:** `Shared/peak/strategy/COUNCIL-PROTOCOL-V3.md` read this turn.

## Live assets

| Item | Value |
| --- | --- |
| Polar org | `Reply Desk`, slug `reply-desk`, org ID `3d9956ef-d319-4d48-80b8-a5d93171d011` |
| Permanent site | https://reply-desk-chi.vercel.app/ |
| Vercel project | `reply-desk` (team `alkhaliltrade7-7585`), production Ready, same domain after redeploy |
| Customer Portal | https://polar.sh/reply-desk/portal (email 6-digit code sign-in page confirmed live) |
| Trial conversion reminder | enabled (verified on the Customer Notifications page) |
| Customer Portal settings | Allow plan changes on |

### Plans and checkout links (all monthly, USD, recurring, 7-day trial, card NOT required)

| Plan | Price | Product ID | Checkout link |
| --- | --- | --- | --- |
| Starter | $39/mo | `8727dbf5-9df4-4b6b-8ac5-ca0b6ccd5b13` | https://buy.polar.sh/polar_cl_BEGI9PnW6z1bCMiFrtKx50qiurO6ohBId3X1M3LgEDL |
| Growth | $49/mo | `c743f6de-5220-4d53-83c3-2a5a7c8c8d9c` | https://buy.polar.sh/polar_cl_xzqhNEwZiNdYETXQsDAwJlT8O4wFDvGNJEO5a3LEvqi |
| Pro | $79/mo | `a015bc90-6c96-46c7-b6bb-e49e2acddbb7` | https://buy.polar.sh/polar_cl_MVpmT6BdixN2mNjGuJC7xk4NUFRphPz8ItPm90hYewv |

Each link was saved with:
- Return URL `https://reply-desk-chi.vercel.app/`
- Success URL `https://reply-desk-chi.vercel.app/?checkout_id={CHECKOUT_ID}`

Read back after saving: "Checkout Link was updated successfully" on all three; the Pro checkout page shows the back link to `https://reply-desk-chi.vercel.app/`.

## Site changes (`site/index.html`)

- `CHECKOUT_CONFIG.polarLinks.monthly` filled with the three links above; `customerPortalUrl` set to the Polar portal.
- Annual toggle hidden and the annual modal option removed while `polarLinks.annual` is empty, so the page never advertises an annual plan that cannot be bought. It comes back automatically once three real annual links are pasted in.
- `managerEmail` and `supportEmail` changed from `reviews@replydesk.example` / `hello@replydesk.example` to `alkhaliltrade7@gmail.com` (the only real inbox, also the support email verified on Polar). Replace with a `replydesk` domain address once one exists.
- Returning from Polar with `?checkout_id=...` shows a "Trial started" toast and changes the pricing buttons to "Trial active: send your Manager invite".

## Live checkout test (clicked from https://reply-desk-chi.vercel.app/)

- Growth button opens `https://polar.sh/checkout/polar_c_COMxUjFOXpYOQo9ZvJ16ZxbjLRi42gXz39XbZ3jxZcU`; page shows "7 days free", "Then $49/month starting January 3, 2027", "Due today $0", Email field and "Start trial". No card field.
- Starter and Pro buttons behave the same ($39 and $79, $0 due today).
- Customer Portal nav button opens the real Polar portal sign-in page.

## Pre-launch finish (2026-12-27, second pass)

- **Description replaced** with the owner's exact text: "Reply Desk is a B2B SaaS web application for local businesses to monitor Google Business Profile reviews, manage owner-approved response workflows, track reply rates, and view monthly sentiment and insight reports in a self-serve dashboard. No fake reviews or agency services." Saved and read back after reload (276 characters).
- **Prevent trial abuse turned ON** in Settings → Subscriptions (confirmed checked after reload). Allow multiple subscriptions left off.
- **Plans re-verified:** Starter $39, Growth $49, Pro $79 monthly USD; each Trial 7 days and Require credit card up front OFF; Trial conversion reminder ON.
- **Links re-verified:** all three Return URL `https://reply-desk-chi.vercel.app/`, Success URL `https://reply-desk-chi.vercel.app/?checkout_id={CHECKOUT_ID}`.
- **Public site:** `https://reply-desk-chi.vercel.app/` returns HTTP 200 to `Polar/1.0` (GET and HEAD) and to a normal browser user agent, no auth challenge.
- **Finance → Account checklist:** product, checkout and description show green checks. Support email is verified but shows two non-blocking warnings (personal Gmail address, domain mismatch). Optional domain verification not done. Submit for review stays disabled only by the two owner-only items: Verify identity and Connect payout account.

## Blocker: Polar is in test mode

The checkout page says "Reply Desk is in test mode. You can test checkout with free products or 100% discount orders." Real customers cannot pay until Polar's account review is done. The Account Review page still needs two person-only steps, then a review submit:

1. **Verify your identity** (photo ID, unlocks payouts) - only the owner can do this.
2. **Connect a payout account** (where Polar sends the money) - only the owner can do this.
3. Then **Submit for review** (currently disabled until the two above are done).

Free fields already filled and saved this session: product website `https://reply-desk-chi.vercel.app/`, support email `alkhaliltrade7@gmail.com` (code verified), description "Reply Desk is a Google Business Profile review management subscription: we draft and publish authorized replies to customer reviews and send monthly insight reports for local businesses." with type Software / SaaS and pricing Subscription. Polar still flags "Multiple issues need your attention" because identity and payout are not connected yet.

The account checklist also shows "Verify your product website (optional)" by adding a DNS TXT record, and a domain-mismatch warning on the Gmail support address ("business email is preferred"). Both are optional and not blocking.

## Notes and limits

- An interim copy is also published on OpenBot hosting at https://reply-desk-turn-google-reviews-into-drafted-8ww5fkpcab.openbot.site (auto-expires 2027-01-26). It can be deleted once the Vercel URL is the only one wanted.
- No sales, no trials started, no revenue. This is readiness only.
- A test trial was not completed because that would create a real Polar checkout record; the no-card state was verified from the checkout page itself (email only, $0 due today).
- Vercel asked for a 6-digit email code at deploy; the code was read from the owner's Gmail inbox tab and entered, so the deploy and the redeploy both completed.
