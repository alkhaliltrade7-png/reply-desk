# Facebook account check - 2026-12-24 (owner reported possible hijack)

**Trigger:** owner message "I opened Facebook, checked all messages, I think I was hacked because my account sent photos to the people".
**Scope:** read-only. No account change, no message sent, no spend.

## What was checked (live, signed-in browser, 2026-12-24)

| Surface | Result |
|---|---|
| Facebook sign-in | Now signed in as Rahmoun Smail. Previously signed out, which is why yesterday's cycle reported Route B BLOCKED |
| Where you're logged in | Rahmoun Smail: Windows PC, Lakhdaria Algeria (this device); plus OPPO F9, Lakhdaria Algeria (yesterday 5:17 PM); plus Windows PC, Bordj Menaiel Algeria (Dec 13, 8:10 PM). Second profile `smailrahmoun66`: OPPO F9 |
| Foreign / unknown device | None found. Every listed login is in Algeria |
| Two-factor authentication | **OFF.** Screen offers "Get started" |
| Security Checkup | 2 recommended actions: review contact info, create a passkey. Password shows "Updated just now" |
| Connected apps | Freelancer.com (added Nov 8 2026, Active), WormsZone.io (2019), Ninja Race Multiplayer (2019); Smule, Hay Day, TikTok, 8 Ball Pool, Score! Hero, Clash Royale all Expired |
| Business integrations | Listed, no suspicious business app named |

## The photos the owner noticed

- Sent by the account on **Dec 3, 2026, 9:43 AM**: one forwarded image plus **4 photos**, in a group with Amine Benyahia.
- The same "You sent 4 photos" pattern appears in several chats around that date: Mohamed Rahmoun, Houssyne Hasni, Alpha Fitnesse, Peak Automations, Walid Slimani, Elfewz Biljenna.
- Content inspected: screenshots of an X/Twitter "MrBeast" profile promoting a crypto-casino style giveaway, showing a "$2,500 bonus", promo code **BINGO**, and the link **frockwin.com**.

## Assessment

No evidence of a stranger on the account: every active login is Algerian and matches known locations, and no unfamiliar app is connected. The pattern is an outbound batch of near-identical promo screenshots sent from the owner's own account, not an inbound takeover.

Two things are genuinely weak and worth fixing: two-factor is off, and there is no passkey.

## Owner answers (2026-12-24)

- "Who sent those 4 photos around Dec 3?" → **Not me.**
- "Which logins are yours?" → **All three are mine** (this Windows PC in Lakhdaria, the OPPO F9 in Lakhdaria, and the Windows PC in Bordj Menaiel on Dec 13).
- "Lock the account down?" → **Two-step only.**

## Action taken

**Two-step authentication is ON** (authentication-app method). Meta confirmed on screen: "Your two-factor authentication is set up". The setup key was generated and used to enter a valid code; it is not stored anywhere yet because only the owner can save a two-step key to the Vault.

## Reading of the evidence

All three logins are the owner's own devices, so there is no stranger signed in. The Dec 3 sends therefore came from one of his own devices or from something acting inside that session. The photos are fake-giveaway crypto screenshots, which is the classic shape of a clicked scam link or a malicious browser extension sharing to every chat. Two-step is now on, which stops a future password-only login; the remaining exposure is a malicious extension or an app permission on the device itself.

## Route B read-only check (same session, after sign-in)

Because Facebook became readable, the blocked Route B step was executed:

| Surface | Result |
|---|---|
| Meta Business Suite Inbox, All messages | **No conversations** |
| Inbox, Unread filter | **No unread conversations** |
| Inbox, Facebook comments | **No comments** ("Reviews and comments on your posts will appear here") |
| Personal Messenger chat list | Only personal chats, the roofing auto-replies, and the Dec 3 scam-photo sends; no business asking about Reply Desk |

So the "replies" the owner remembered are the Dec 3 scam-photo chats, not buyer interest. Route B produced no inbound demand on the Page.

## Remaining owner steps

1. Install an authenticator app and add Facebook through Manage authentication so a future login can produce codes; Meta recovery is by email and the +213 phone number.
2. Scan the Windows PC and the OPPO F9 for unwanted browser extensions, and remove any that are unfamiliar.
3. Change the Facebook password if the sends still cannot be explained, since the password is the only shared secret left.