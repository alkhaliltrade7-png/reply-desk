# Reply Desk backend — NOT READY FOR DEPLOYMENT

The previous setup instructions were premature. Do **not** connect production credentials, activate a webhook, apply the prototype schema, or deploy these files as a working customer service. The five public endpoint files currently fail closed with HTTP 503. A copy of the earlier code is preserved outside the deployment folder in `../quarantine-backend-2026-12-30/` for review, not use.

Known blockers include OAuth state/PKCE and verified identity tokens, safe customer/account linking, session security and authorization, verified Freemius webhook signing and event handling, idempotency and subscription lifecycle, cross-tenant isolation, and a real review-fetching and posting integration. The earlier keyword list is not a reliable sensitive-review classifier and must never authorize automatic posting.

The dashboard at `portal.html` is a mockup, not an authenticated customer account. It cannot receive review data, change settings, submit approvals, or post to Google. Automated replies, billing synchronization and email delivery are not implemented. Test results for isolated prototype functions are not integration or security proof.

Before launch, select and verify actual provider integrations and costs, build against their current official interfaces, conduct privacy and security review, then test the entire checkout-to-onboarding-to-review lifecycle, including failures, cancellation, cross-tenant access, safety holds, and Google API permission eligibility. Do not accept customers on the strength of this prototype.
