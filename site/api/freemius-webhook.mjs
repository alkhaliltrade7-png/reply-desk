// POST /api/freemius-webhook — subscription lifecycle from Freemius (signature verified).
import { send, readBody, rest, one, logEvent } from './_supa.mjs';
import { verifyFreemiusSignature, mapFreemiusEvent } from './_lib.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
  const secret = process.env.FREEMIUS_WEBHOOK_SECRET || '';
  if (!secret) return send(res, 503, { error: 'webhook_not_configured' });

  const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  const sig = req.headers['x-signature'] || req.headers['X-Signature'] || '';
  if (!verifyFreemiusSignature(raw, sig, secret)) return send(res, 401, { error: 'invalid_signature' });

  let payload; try { payload = JSON.parse(raw); } catch { return send(res, 400, { error: 'invalid_json' }); }
  const evt = mapFreemiusEvent(payload);

  try {
    await rest('webhook_events', { method: 'POST', body: [{ event_type: evt.type, payload }] });
  } catch { /* audit table best-effort */ }

  if (evt.email) {
    const email = evt.email.toLowerCase();
    const existing = await one(`customers?email=eq.${encodeURIComponent(email)}&select=*`);
    if (existing) {
      const patch = {};
      if (evt.status) patch.status = evt.status;
      if (evt.plan) patch.plan = evt.plan;
      if (evt.freemius_user_id) patch.freemius_user_id = evt.freemius_user_id;
      if (evt.freemius_license_id) patch.freemius_license_id = evt.freemius_license_id;
      if (Object.keys(patch).length) {
        patch.updated_at = new Date().toISOString();
        await rest(`customers?id=eq.${existing.id}`, { method: 'PATCH', body: patch });
      }
      await logEvent(existing.id, 'info', 'freemius.' + evt.type, `Subscription ${evt.status || 'updated'}`);
    }
  }
  return send(res, 200, { ok: true, type: evt.type });
}
