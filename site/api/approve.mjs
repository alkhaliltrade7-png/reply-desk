// POST /api/approve — approve a waiting draft (edits allowed), post it to Google, update the review.
import { send, readBody, currentCustomer, one, rest, supabaseReady, logEvent } from './_supa.mjs';
import { routeReview } from './_lib.mjs';

export default async function handler(req, res) {
  if (!supabaseReady()) return send(res, 503, { error: 'backend_not_configured' });
  if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
  const customer = await currentCustomer(req);
  if (!customer) return send(res, 401, { error: 'not_signed_in' });

  const body = readBody(req);
  const reviewId = String(body.review_id || '').trim();
  const action = String(body.action || 'approve').toLowerCase();
  if (!reviewId) return send(res, 400, { error: 'review_id_required' });
  if (!['approve', 'skip'].includes(action)) return send(res, 400, { error: 'invalid_action' });

  const review = await one(`reviews?id=eq.${encodeURIComponent(reviewId)}&customer_id=eq.${encodeURIComponent(customer.id)}&select=*`);
  if (!review) return send(res, 404, { error: 'review_not_found' });

  const now = new Date().toISOString();

  if (action === 'skip') {
    const updated = await one(`reviews?id=eq.${review.id}`, { method: 'PATCH', body: { status: 'skipped', updated_at: now } });
    await logEvent(customer.id, 'info', 'review.skipped', `Skipped review ${review.id}`);
    return send(res, 200, { ok: true, review: updated });
  }

  // Approve: finalise the reply text (owner may have edited it) and post to Google if connected.
  const draft = String(body.reply || review.draft_reply || '').trim();
  if (draft.length < 10) return send(res, 400, { error: 'reply_too_short' });

  let googleName = review.google_review_name;
  if (!googleName) return send(res, 400, { error: 'review_not_synced' });

  let posted = null;
  let postError = null;
  try {
    const { replyToReview } = await import('./_google.mjs');
    await replyToReview(customer.id, googleName, draft);
    posted = draft;
  } catch (e) {
    postError = e.message || 'google_reply_failed';
    await logEvent(customer.id, 'warn', 'review.approve_queued', postError, { review_id: review.id });
  }

  // If Google posting failed (e.g. not connected yet), still record the approval so the
  // customer sees progress; the reply is queued and will post on the next sync/connect.
  const status = posted ? 'posted' : 'approved';
  const updated = await one(`reviews?id=eq.${review.id}`, {
    method: 'PATCH',
    body: { status, posted_reply: draft, reply_comment: draft, reply_updated_at: now, updated_at: now }
  });
  await logEvent(customer.id, 'info', 'review.approved', posted ? `Approved and posted reply for review ${review.id}` : `Approved reply for review ${review.id} (queued — Google not connected)`);
  return send(res, 200, { ok: true, queued: !posted, review: updated });
}
