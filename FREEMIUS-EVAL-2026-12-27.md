# Reply Desk platform fee comparison — 2026-12-27

## Finding (one line)

Per successful sale, **Freemius 3.8% + $0.50** (no setup fee, no monthly fee) **plus ~3.5% effective gateway fee** = about **$3.35 / $4.08 / $6.27** on $39/$49/$79. Polar Starter is slightly cheaper on pure per-sale math (**5% + 50¢, +1.5% for non-US cards** = **$3.04 / $3.69 / $5.64**), but Polar is blocked without a local bank, so it cannot be used. Polar Early Member cutoff is 27 May 2026; Reply Desk's org was created in this pass, so it is Starter (not grandfathered at 4% + $0.40). Gumroad is **$0/month** but 12.9% + $0.80 on every sale (drops to 7.9% + $0.80 for new sales once a month clears $20,000 in paid sales), and its free trial is a 1 week with post-purchase invite message — a different product from Reply Desk (Kit Studio Membership, https://alkhaliltrade.gumroad.com/l/efexsh).

| Tier | Gumroad Direct* (12.9% + $0.80) | Polar Starter + intl card** (5% + 50¢ + 1.5%) | Freemius (3.8% + $0.50 + ~3.5% gateway)† |
| --- | --- | --- | --- |
| Starter $39/mo | $5.83 | $3.04 | $3.35 |
| Growth $49/mo | $7.12 | $3.69 | $4.08 |
| Pro $79/mo | $10.99 | $5.64 | $6.27 |
| Monthly platform fee | $0 (drops to 7.9%+$0.80 above $20k/mo paid sales) | $0 Starter; Pro $20, Growth $100, Scale $400 | $0 |

*Gumroad Direct: 10% + $0.50 platform fee + card processing 2.9% + $0.30 = 12.9% + $0.80 (Kit Studio GUMROAD-MEMBERSHIP-2026-12-27.md verified net figures). Discover = 30% incl. processing.
**Polar per `polar.sh/docs/merchant-of-record/fees`: Starter (free tier) 5% + 50¢ standard support; Pro $20/mo 3.8%+40¢; Growth $100/mo 3.6%+35¢; Scale $400/mo 3.4%+30¢; +1.5% non-US cards; +0.5% subscription payments on Early Member only. Early Member cutoff is 27 May 2026; Reply Desk's org was created in this pass (org ID 3d9956ef...), so it is Starter (not grandfathered at 4% + $0.40). Owner confirmed 2026-12-27.
†Freemius: `freemius.com/help/faq/pricing` — 3.8% + $0.50 per successful transaction, no setup/monthly fees; **gateway fee confirmed by owner from official docs at ~3.5% effective, no payout fee**. True fees: **$3.35 / $4.08 / $6.27** on $39/$49/$79 (owner confirmed 2026-12-27).

Chart (per-sale fee by tier, in USD, with confirmed gateway/international fees):

```chart
type: bar
target: 12
Platform,Starter $39,Growth $49,Pro $79
Gumroad Direct,5.83,7.12,10.99
Polar Starter,3.04,3.69,5.64
Freemius,3.35,4.08,6.27
```

## Verdict (owner confirmed both unknowns from official docs)
With both confirmed, the numbers on our three monthly tiers:

| Tier | Polar Starter + international card +1.5% | Freemius 3.8%+$0.50 + 3.5% gateway effective |
| --- | --- | --- |
| Starter $39/mo | $3.04 | $3.35 |
| Growth $49/mo | $3.69 | $4.08 |
| Pro $79/mo | $5.64 | $6.27 |

Polar Starter is slightly cheaper on pure per-sale math ($3.04/$3.69/$5.64 vs $3.35/$4.08/$6.27), but **Polar is blocked without a local bank** — account review can't pass until Verify identity and Connect a payout account (owner-only steps), so the comparison can't be acted on via Polar. Free purchases (the free Freemius product, no monthly platform fees) need no approval under the owner rule; any card spend requires prior approval naming item and price.

Two unknowns closed: Freemius gateway fee confirmed at ~3.5% effective, no setup/monthly/payout fee (source: official pricing pages). Polar Early Member cutoff is May 27, 2026; Reply Desk was created in this pass (org 3d9956ef-...) and is **not** grandfathered, so Polar's 5%+50¢ Starter applies to us, not 4%+$0.40.

Trade-off of switching: a new Merchant of Record, new checkout URLs on the live site, Customer Portal URL `https://customers.freemius.com/store/{store_id}`, and `site/index.html CHECKOUT_CONFIG` rewired. Owner approves the switch; Full Hall debate skipped per owner instruction.

## Lane classification (Council Protocol v3)
Switching the primary checkout/payout route from Polar to Freemius is platform migration + new pricing/offer on a live public site + external merchant change → **Lane 3 (Full Hall)** triggers apply (protocol v3 §5: platform migration, business model/pricing/primary channel change, consequential external commitment). **Owner decision 2026-12-27: "Skip the Full Hall debate — I approve switching to Freemius as owner."** The owner explicitly overrode the Hall for this decision, so it was not run. Hard safety kept throughout: owner's Pionex Visa card, ID and Payoneer login are NOT touched; no emails sent; no Polar products or links deleted; no new agents or schedules created.

## What is done
- Three Keenable searches run (Gumroad fees, Polar fees, Freemius pricing); official docs retrieved: https://polar.sh/docs/merchant-of-record/fees, https://freemius.com/help/documentation/getting-started/our-pricing, https://platformmath.com/gumroad-fees.
- Kit Studio Gumroad net-fee math re-checked against the $33.17/$41.88/$68.01 figures (matches).
- RD-Outreach-Prep (agent-79ff9791...) drafts-only, inputs `SITE_URL: https://reply-desk-chi.vercel.app/` / `Smail Rahmoun | Reply Desk | alkhaliltrade7@gmail.com` — unchanged by this topic.
- RD-Lead-Finder agent-3a039de0 finished (status ready); `leads_batch.csv` now exists at `Agents/agent-3a039de0-9356-4b1c-9a6c-1bef8edb2c01/leads_batch.csv` (3726 bytes, written 2026-12-27 18:44). No rows printed, no email drafts or sends from this topic — still awaiting owner approval of the rows.

## Freemius setup executed 2026-12-27
| Item | Value |
| --- | --- |
| Product | Reply Desk (SaaS), store ID 24879, product ID 51342 |
| Website | https://reply-desk-chi.vercel.app/ (saved, read back after reload) |
| Support email | alkhaliltrade7@gmail.com (Freemius product emails default to this address) |
| Plans | Starter $39 (plan 91150), Growth $49 (91151), Pro $79 (91152), USD monthly |
| Trial | 7 days on all three, Require Credit Card or PayPal OFF (verified per plan) |
| Checkout redirect | "Redirect Checkout to a custom URL" ON, URL https://reply-desk-chi.vercel.app/ (read back after reload) |
| Production checkout | `https://checkout.freemius.com/product/51342/plan/{91150|91151|91152}/licenses/1/?trial=true` |
| Sandbox checkout | same URLs with `?sandbox=true&trial=true` |
| Customer Portal | https://customers.freemius.com/store/24879 (login page verified) |

Checkout verification: all three sandbox and all three production links were opened in the OpenBot browser; each showed "7-day free trial for Reply Desk <tier> plan $X.00 / month" with email + first/last name fields only, no card, no PayPal, $0 due today, trial Dec 27 2026 to Jan 3 2027. No order was placed, no email typed, no card entered. A sandbox "Start Trial" was NOT clicked to avoid creating any order record.

## Site wiring (this pass)
- `site/index.html` CHECKOUT_CONFIG: `customerPortalUrl` set to `https://customers.freemius.com/store/24879`; new `freemiusLinks.monthly` with the three production links; `freemiusLinks.annual` left empty so the annual toggle stays hidden. Annual option removed by existing `annualReady` logic.
- Disclosures updated to name Freemius as Merchant of Record (replacing Polar.sh in the pricing fine print).
- Redeployed on Vercel (production), read back Ready; pricing buttons verified to open the Freemius checkout.

## Not done (owner gate — STOP)
1. **Billing Information** on Freemius — owner completes manually.
2. **Payoneer** payout connection — owner completes manually.
3. Polar Finance → Account remains pending owner-only Verify identity + Connect payout account + Submit for review (Polar not deleted, per instruction).
4. No new agents or schedules created.