# MAESTRO DECISION — Reply Desk replacement routine after WhatsApp send incident

Decision ID: `DEC-2026-11-29-REPLY-DESK-SAFE-ROUTINE`. Date: 2026-11-29 (Africa/Algiers). Maestro: Sol (simulated Council role). Recorder/executor: sed3ly. Full deliberation: `COUNCIL-DELIBERATION-WHATSAPP-ROUTINE-2026-11-29.md`.

## 1. Decision
Create exactly one replacement routine: a **read-only Reply Desk reconciliation and inbound-ready routine**. It does not send any cold WhatsApp, email, form, DM, call or other external message. It reconciles source-of-truth records, detects genuine inbound Reply Desk enquiries only from an approved/accessible source, and prepares an exact draft reply for the owner’s confirm card when a real person has contacted us first. It reports no-update when nothing changed.

The six remaining cold WhatsApp first touches stay LOCKED. The four already sent are never re-contacted. The old execution routine `68af10a4-9e45-45d6-9db4-1744734e8e70` stays paused.

## 2. Why it wins
Realistic benefit: preserves the market experiment’s measurement and captures genuine inbound demand without risking the owner’s WhatsApp account through unsolicited sends. Cost: one daily read-only check and clear reporting. Risk: substantially lower than any cold-resume variant. The rejected cold variants offered unproven benefit with account-restriction, one-touch and unresolved Algerian-law harm. This is the minimum-harm option that still moves outcomes (replies/conversations), not a way to manufacture activity.

## 3. Baseline and evidence
- F: `reply_desk_prospects` has 20 rows; 4 SENT, 16 UNSENT; 0 replies. Ledger: cohort A 10 approved, 4 sent, 0 conversations/demos/quotes/revenue; status `PAUSED_SPAM_RISK_REVIEW`.
- F: `INDEPENDENT-WHATSAPP-SAFETY-2026-11-28.md` (12 sources) found opt-in required, bulk/automated and unsolicited messaging prohibited, no official safe cold interval, and email not a safe automatic fallback.
- F: Law 18-07 Official Gazette `F2018034.pdf` was independently opened: the definition of `prospection directe` is medium-agnostic; Article 37 bars direct prospecting using call/fax/email or similar technology with a person’s coordinates absent prior consent, subject only to a narrow existing-customer email exception.
- U: live WhatsApp pages were not re-fetched today; the saved 2026-11-28 source review is the latest available. Law 25-11 amendments and regulator guidance on messaging apps/contact forms remain unresolved.
- U: no verified inbound source, no account restriction evidence, no receipt from the four sends.

## 4. Implementation
Owner: sed3ly. Files/tools: `openbot.list_routines`, `openbot.create_routine`, `openbot.list_routine_flows`, `openbot.query_data`, `CASES.md`, market ledger, Council decision files, `openbot.ask_ui` confirm card for any external reply, `routine_no_update`.
Sequence: (1) register this verdict in `council_decisions`; (2) create one daily own-thread routine, inactive until verified; (3) read it back with `openbot.list_routines`; (4) test once; (5) inspect the test result; (6) activate only after readback/test pass; (7) update `CASES.md`, ledger as needed, and `OPS-REVIEW-LOG.md` by one append-only line.
No spending. No external message without a confirm card or standing approval named in the instruction.

## 5. Measurement
Baseline: 0 replies, 0 conversations, 0 DZD. Target: capture any genuine inbound reply and prepare an owner-approved response within the same run; otherwise keep counts unchanged and report no-update. Data source: shared table/ledger plus any verified inbound source. Next verification: after first test run and at each existing cohort deadline (Algeria conversation verdict 2026-12-31; payment verdict 2027-01-15).

## 6. Kill criterion and rollback
Kill/retire the routine if by 2026-12-31 there is no genuine inbound enquiry and no new safe basis for outbound contact, or if any instruction causes an external send without approval. Rollback: pause the new routine and leave the original paused; restore the four-sent/six-locked counts from source records. Do not re-contact any company to repair a failed mechanism.

## 7. Rejected/deferred work
Rejected: 48-hour cold WhatsApp routine, manual cold one-per-day send, cold email/contact-form fallback. Deferred: any outbound resume until opt-in evidence or written Algerian legal advice establishes a compliant route, and the owner approves exact recipient/message. No new agent, no new platform, no spend.

## 8. Residual risk and owner gate
Residual: the market test may produce no replies because the safe route is passive; that is a measured outcome, not a reason to resume unsafe sends. Owner gate: only for a real approval of an exact external message, or a decision to obtain qualified Algerian legal advice. Not OWNER_GATED merely to “review the cadence”.

## 9. Verification result
Verified 2026-11-29: Council decision registered in `council_decisions` as `DECIDED_VERIFIED`; one routine created (`17989b46-a205-453f-b2ce-3224721c6446`, read-only/inbound-ready), read back inactive, test run queued then succeeded at 08:36:01Z with no outward report, then activated at 08:36:58Z. `list_routines` readback confirms active=true, own thread, daily 10:30 Africa/Algiers, missedPolicy=run-once, limitPolicy=wait. `list_routine_flows` confirms no new handoff links and original execution routine remains paused. No external message, no spend, no counts changed (4 SENT / 16 UNSENT / 0 replies / 0 DZD). This is implementation verified, not commercial success.
