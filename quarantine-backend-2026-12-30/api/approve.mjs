// POST /api/approve — owner approves (optionally edited) reply for a waiting review.
// Phase 1: marks the reply 'approved' for posting; Google post happens via GBP API or the reply email.
import { json, rest, supabaseReady, currentCustomer } from './_supa.mjs';

export default async function handler(req) {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
  if (!supabaseReady()) return json(503, { error: 'backend_not_configured' });
  const cust = await currentCustomer(req);
  if (!cust) return json(401, { error: 'sign_in_required' });
  let body; try { body = await req.json(); } catch { return json(400, { error: 'bad_json' }); }
  const { review_id, reply, action } = body || {};
  if (!review_id || !['approve', 'skip'].includes(action)) return json(400, { error: 'bad_request' });
  const rows = await rest(`reviews?id=eq.${encodeURIComponent(review_id)}&customer_id=eq.${cust.id}&select=*`);
  if (!rows.length) return json(404, { error: 'review_not_found' });
  const patch = action === 'skip'
    ? { status: 'skipped', updated_at: new Date().toISOString() }
    : { status: 'approved', draft_reply: String(reply || rows[0].draft_reply || ''), updated_at: new Date().toISOString() };
  const saved = await rest(`reviews?id=eq.${encodeURIComponent(review_id)}&customer_id=eq.${cust.id}`, { method: 'PATCH', body: patch });
  return json(200, { review: saved[0] });
}
