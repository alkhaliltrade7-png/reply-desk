// GET /api/portal-data — signed-in customer's dashboard payload.
import { json, rest, supabaseReady, currentCustomer } from './_supa.mjs';
import { DEFAULT_SETTINGS, progressSummary } from './_lib.mjs';

export default async function handler(req) {
  if (!supabaseReady()) return json(503, { error: 'backend_not_configured' });
  const cust = await currentCustomer(req);
  if (!cust) return json(401, { error: 'sign_in_required' });
  const [settingsRows, reviews] = await Promise.all([
    rest(`settings?customer_id=eq.${cust.id}&select=*`),
    rest(`reviews?customer_id=eq.${cust.id}&select=*&order=review_time.desc&limit=200`)
  ]);
  const settings = { ...DEFAULT_SETTINGS, ...(settingsRows[0] || {}) };
  const list = reviews || [];
  const waiting = list.filter(r => r.status === 'waiting_approval');
  const replied = list.filter(r => r.status === 'posted' || r.status === 'approved');
  const summary = progressSummary({ replied: replied.length, waiting: waiting.length, total: list.length || 1 });
  return json(200, { customer: { email: cust.email, business_name: cust.business_name, plan: cust.plan, status: cust.status }, settings, progress: summary, waiting, published: replied.slice(0, 20) });
}
