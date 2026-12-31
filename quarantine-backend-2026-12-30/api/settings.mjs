// POST /api/settings — toggle 4–5★ / 3★ / 2★ auto-reply switches. 1★ can never be enabled.
import { json, rest, supabaseReady, currentCustomer } from './_supa.mjs';
import { applySettingsPatch } from './_lib.mjs';

export default async function handler(req) {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
  if (!supabaseReady()) return json(503, { error: 'backend_not_configured' });
  const cust = await currentCustomer(req);
  if (!cust) return json(401, { error: 'sign_in_required' });
  let patch; try { patch = await req.json(); } catch { return json(400, { error: 'bad_json' }); }
  const cur = (await rest(`settings?customer_id=eq.${cust.id}&select=*`))[0] || {};
  let next;
  try { next = applySettingsPatch(cur, patch); } catch (e) { return json(400, { error: String(e.message || e) }); }
  const saved = await rest('settings?on_conflict=customer_id', { method: 'POST', body: { customer_id: cust.id, ...next, updated_at: new Date().toISOString() } });
  return json(200, { settings: saved[0] });
}
