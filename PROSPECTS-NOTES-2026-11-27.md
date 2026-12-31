# Reply Desk — public local prospect list, method and evidence

Date checked: 2026-11-27 (Africa/Algiers)
Scope: 20 Algerian high-enquiry businesses that publish a WhatsApp contact route on their own public business page. No contact was made.

## Counts

| Category | Rows |
|---|---:|
| Clinics / appointment services | 11 |
| E-commerce / delivery sellers | 5 |
| Repair / home services with quote requests | 4 |
| **Total** | **20** |

Contact route split: 16 direct `wa.me` or `web.whatsapp.com` links; 4 pages that publish a WhatsApp-labelled number without a direct link (Ardentys, Dr Benafla, Oradental, Zorando).

Geography: 20/20 in Algeria — Algiers (12), Oran (3), Constantine (1), plus 4 national online sellers whose public page gives no single city. All are inside the Algerian/MENA target.

## Method

1. Used public web search to find businesses in the three approved buyer types: clinics/appointment services, e-commerce/delivery sellers, and repair/home services that ask for quotes.
2. Opened each business's own public page (own domain, or its own public service/contact page) and checked for a visible WhatsApp invitation or a WhatsApp-labelled number.
3. Extracted the contact route from the page itself: the `wa.me` / `web.whatsapp.com` link where present, otherwise the published number beside the WhatsApp wording.
4. Cross-checked business identity on the same page: company/clinic name, street address or service area, opening hours, staff or service list, email or returns/legal information.
5. Rejected pages that only had a generic contact form, a social share button, no visible WhatsApp invitation, a directory/profile page rather than the business's own page, or no way to show a business (not personal) contact route.
6. Deduplicated by domain and phone number. No Peak roofing contact was reused.

## Evidence standard used

A row was kept only when the public page itself showed both:
- a WhatsApp invitation or a number explicitly labelled WhatsApp, and
- enough business identity to treat the number as a business line — own domain, trading name, address or service area, hours, and a customer-facing function such as appointments, orders or quotes.

For online-only sellers with no public street address (Bricolage DZ, OnlineShopdz, Al Djaber Qamis), the city field says "Algérie (boutique en ligne...)" rather than inventing a city. Hoco publishes stores in three cities, so the city field lists all three.

## Limits and what was not checked

- **No paid advertisement was verified.** "Public page" here means the business's own public website/service page, not a Meta Ad Library entry or a paid placement. I did not verify current ad spend or live paid campaigns.
- **No message was sent and no WhatsApp number was tested for activity.** The numbers are as published; they may change or be unused. Re-check before the owner-approved first touch.
- **No Facebook/Instagram page was used as the sole evidence.** Public own-domain pages were preferred to avoid a personal-account sign-in and to keep the evidence reproducible.
- **Some pages are marketing/SEO landing pages.** They advertise the service publicly, but I cannot confirm they are currently running paid ads.
- **One row is a sole-trader artisan site (Fateh).** The number is published as the business quote line, but the business is small; treat it as a business contact, not a personal number.
- **No forms, DMs, emails, calls, posts, accounts or spending.** The APPROACH-DRAFT was not sent. Exact recipient list and message still need the owner's approval.
- **Not included:** Ouedkniss classified ads, Bricoram/BrikoPlace/Sanaaty directories, and pages where the WhatsApp route belonged to the platform rather than the business.

## Files

- `prospects.csv` — 20 rows with source URL, visible invitation, date checked, business-contact evidence and dedupe note.
- This note — method, counts, limits.