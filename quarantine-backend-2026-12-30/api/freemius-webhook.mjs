// POST /api/freemius-webhook — Freemius sends HMAC-signed events (X-Signature: sha256 hex).
// Creates/updates the customer row on install / plan change / cancel / refund.
import { json, rest, supabaseReady } from './_supa.mjs';
import { verifyFreemiusSignature, mapFreemiusEvent, DEFAULT_SETTINGS } from './_lib.mjs';

export default async function handler(req) {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
  if (!supabaseReady()) return json(503, { error: 'backend_not_configured' });
  const raw = await req.text();
  const sig = req.headers.get('x-signature') || '';
  if (!verifyFreemiusSignature(raw, sig, process.env.FREEMIUS_WEBHOOK_SECRET || '')) return json(401, { error: 'bad_signature' });
  let payload; try { payload = JSON.parse(raw); } catch { return json(400, { error: 'bad_json' }); }
  const ev = mapFreemiusEvent(payload);
  await rest('webhook_events', { method: 'POST', body: { event_type: ev.type, payload } });
  if (!ev.email) return json(200, { ok: true, note: 'no_email' });
  const existing = await rest(`customers?email=eq.${encodeURIComponent(ev.email)}&select=*`);
  if (existing.length) {
    const patch = { updated_at: new Date().toISOString() };
    if (ev.status) patch.status = ev.status;
    if (ev.plan) patch.plan = ev.plan;
    if (ev.freemius_license_id) patch.freemius_license_id = ev.freemius_license_id;
    if (ev.freemius_user_id) patch.freemius_user_id = ev.freemius_user_id;
    await rest(`customers?id=eq.${existing[0].id}`, { method: 'PATCH', body: patch });
  } else {
    const created = await rest('customers', { method: 'POST', body: { email: ev.email, plan: ev.plan, status: ev.status || 'active', freemius_user_id: ev.freemius_user_id, freemius_license_id: ev.freemius_license_id } });
    if (created[0]) await rest('settings', { method: 'POST', body: { customer_id: created[0].id, ...DEFAULT_SETTINGS } });
  }
  return json(200, { ok: true, type: ev.type });
}
