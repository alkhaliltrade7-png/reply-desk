// GET /api/portal-data — real dashboard data for the signed-in customer.
import { send, currentCustomer, one, many, supabaseReady } from './_supa.mjs';
import { DEFAULT_SETTINGS, progressSummary } from './_lib.mjs';

export default async function handler(req, res) {
  if (!supabaseReady()) return send(res, 503, { error: 'backend_not_configured' });
  if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
  const customer = await currentCustomer(req);
  if (!customer) return send(res, 401, { error: 'not_signed_in' });

  const settings = (await one(`settings?customer_id=eq.${encodeURIComponent(customer.id)}&select=*`)) || { ...DEFAULT_SETTINGS, customer_id: customer.id };
  const locations = await many(`locations?customer_id=eq.${encodeURIComponent(customer.id)}&select=*`);
  const connection = await one(`google_connections?customer_id=eq.${encodeURIComponent(customer.id)}&select=customer_id,google_email,account_name,connected_at`);
  const reviews = await many(`reviews?customer_id=eq.${encodeURIComponent(customer.id)}&select=*&order=review_time.desc.nullslast&limit=200`);

  const connected = Boolean(connection);
  const posted = reviews.filter(r => r.posted_reply);
  const waiting = reviews.filter(r => r.status === 'waiting_approval');
  const newOnes = reviews.filter(r => r.status === 'new');
  const skipped = reviews.filter(r => r.status === 'skipped');
  const total = reviews.length;
  const unanswered = total - posted.length;
  const repliedPct = total ? Math.round((posted.length / total) * 100) : 0;
  const unansweredPct = total ? Math.round((unanswered / total) * 100) : 0;

  const summary = progressSummary({ replied: posted.length, waiting: waiting.length, total });

  return send(res, 200, {
    customer: { id: customer.id, email: customer.email, business_name: customer.business_name, plan: customer.plan, status: customer.status, role: customer.role },
    settings: { auto_45: settings.auto_45, auto_3: settings.auto_3, auto_2: settings.auto_2, auto_1: false },
    connected,
    google_email: connection ? connection.google_email : null,
    google_account_name: connection ? connection.account_name : null,
    locations,
    stats: {
      total, posted: posted.length, waiting: waiting.length, new: newOnes.length, skipped: skipped.length,
      unanswered, repliedPct, unansweredPct
    },
    progress: summary,
    queue: waiting.map(r => ({ id: r.id, stars: r.stars, reviewer_name: r.reviewer_name, review_text: r.review_text, review_time: r.review_time, draft_reply: r.draft_reply, route: r.route, route_reason: r.route_reason })),
    published: posted.slice(0, 30).map(r => ({ id: r.id, stars: r.stars, reviewer_name: r.reviewer_name, review_text: r.review_text, posted_reply: r.posted_reply, review_time: r.review_time, reply_updated_at: r.reply_updated_at })),
    skipped: skipped.length,
    new_reviews: newOnes.slice(0, 20).map(r => ({ id: r.id, stars: r.stars, reviewer_name: r.reviewer_name, review_text: r.review_text, review_time: r.review_time, status: r.status }))
  });
}
