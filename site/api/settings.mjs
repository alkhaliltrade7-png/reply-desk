// GET/PATCH /api/settings — read and update the customer's automation switches.
import { send, readBody, currentCustomer, one, rest, supabaseReady, logEvent } from './_supa.mjs';
import { DEFAULT_SETTINGS, applySettingsPatch } from './_lib.mjs';

export default async function handler(req, res) {
  if (!supabaseReady()) return send(res, 503, { error: 'backend_not_configured' });
  const customer = await currentCustomer(req);
  if (!customer) return send(res, 401, { error: 'not_signed_in' });

  const cid = encodeURIComponent(customer.id);
  const existing = (await one(`settings?customer_id=eq.${cid}&select=*`)) || { ...DEFAULT_SETTINGS, customer_id: customer.id };

  if (req.method === 'GET') {
    return send(res, 200, { settings: { auto_45: existing.auto_45, auto_3: existing.auto_3, auto_2: existing.auto_2, auto_1: false } });
  }
  if (req.method !== 'PATCH' && req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });

  const body = readBody(req);
  let next;
  try { next = applySettingsPatch(existing, body); } catch (e) { return send(res, 400, { error: e.message }); }
  const saved = await one('settings', {
    method: 'POST',
    body: { customer_id: customer.id, auto_45: next.auto_45, auto_3: next.auto_3, auto_2: next.auto_2, auto_1: false, updated_at: new Date().toISOString() }
  });
  await logEvent(customer.id, 'info', 'settings.updated', `auto_45=${next.auto_45} auto_3=${next.auto_3} auto_2=${next.auto_2}`);
  return send(res, 200, { settings: { auto_45: saved.auto_45, auto_3: saved.auto_3, auto_2: saved.auto_2, auto_1: false } });
}
