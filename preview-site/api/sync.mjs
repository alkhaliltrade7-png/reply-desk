// POST /api/sync — pull the connected location's reviews from Google and route each one.
import { send, currentCustomer, one, many, rest, supabaseReady, logEvent } from './_supa.mjs';
import { routeReview, DEFAULT_SETTINGS } from './_lib.mjs';
import { listReviews, replyToReview, starCount } from './_google.mjs';
import { generateDraft } from './_drafts.mjs';

export default async function handler(req, res) {
  if (!supabaseReady()) return send(res, 503, { error: 'backend_not_configured' });
  if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
  const customer = await currentCustomer(req);
  if (!customer) return send(res, 401, { error: 'not_signed_in' });

  const settings = (await one(`settings?customer_id=eq.${encodeURIComponent(customer.id)}&select=*`)) || DEFAULT_SETTINGS;
  const locations = await many(`locations?customer_id=eq.${encodeURIComponent(customer.id)}&select=*`);
  if (!locations.length) return send(res, 400, { error: 'no_locations', message: 'Connect Google Business Profile first.' });

  let imported = 0, autoPosted = 0, waiting = 0, errors = 0;
  const voice = { owner_name: customer.business_name || '', tone: 'warm', avoid: '' };

  for (const loc of locations) {
    let googleReviews = [];
    try { googleReviews = await listReviews(customer.id, loc.google_location_id, 10); }
    catch (e) { errors++; await logEvent(customer.id, 'error', 'google.sync_failed', e.message, { location: loc.google_location_id }); continue; }

    for (const g of googleReviews) {
      const stars = starCount(g.starRating);
      if (!stars) continue;
      const reviewName = g.name; // accounts/.../locations/.../reviews/...
      const reviewId = reviewName.split('/reviews/')[1] || reviewName;
      const existing = await one(`reviews?customer_id=eq.${encodeURIComponent(customer.id)}&google_review_id=eq.${encodeURIComponent(reviewId)}&select=*`);
      const reviewTime = g.updateTime || g.createTime || new Date().toISOString();
      const text = g.comment || '';
      const reviewer = g.reviewer?.displayName || 'A guest';

      // Already replied on Google? Record that as posted.
      const existingReply = g.reviewReply?.comment || null;

      if (existing && existing.posted_reply) {
        if (existingReply && existingReply !== existing.posted_reply) {
          await rest(`reviews?id=eq.${existing.id}`, { method: 'PATCH', body: { posted_reply: existingReply, reply_comment: existingReply, updated_at: new Date().toISOString() } });
        }
        continue;
      }

      const route = routeReview({ stars, text, settings });
      const draft = await generateDraft({ stars, text, reviewerName: reviewer, business: customer.business_name, voice });
      imported++;

      const row = {
        customer_id: customer.id,
        location_id: loc.id,
        google_location_id: loc.google_location_id,
        google_review_id: reviewId,
        google_review_name: reviewName,
        stars,
        reviewer_name: reviewer,
        review_text: text,
        review_time: reviewTime,
        draft_reply: draft.draft,
        route: route.route,
        route_reason: route.reason,
        last_synced_at: new Date().toISOString()
      };

      if (existingReply) {
        // Google already has a reply (perhaps posted manually) — mark posted, do not duplicate.
        row.status = 'posted';
        row.posted_reply = existingReply;
        row.reply_comment = existingReply;
        row.reply_updated_at = reviewTime;
      } else if (route.route === 'auto') {
        try {
          await replyToReview(customer.id, reviewName, draft.draft);
          row.status = 'posted';
          row.posted_reply = draft.draft;
          row.reply_comment = draft.draft;
          row.reply_updated_at = new Date().toISOString();
          autoPosted++;
        } catch (e) {
          row.status = 'waiting_approval';
          row.error = e.message;
          waiting++;
          await logEvent(customer.id, 'error', 'review.autoreply_failed', e.message, { review: reviewId });
        }
      } else {
        row.status = 'waiting_approval';
        waiting++;
      }

      if (existing) await rest(`reviews?id=eq.${existing.id}`, { method: 'PATCH', body: { ...row, updated_at: new Date().toISOString() } });
      else await rest('reviews', { method: 'POST', body: [row] });
    }
  }

  await logEvent(customer.id, 'info', 'sync.completed', `imported=${imported} autoPosted=${autoPosted} waiting=${waiting} errors=${errors}`);
  return send(res, 200, { ok: true, imported, autoPosted, waiting, errors });
}
