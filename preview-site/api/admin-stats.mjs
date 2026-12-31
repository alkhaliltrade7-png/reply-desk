// GET /api/admin-stats — operator dashboard: customers, reviews, errors, revenue signals.
import { send, currentCustomer, many, one, supabaseReady } from './_supa.mjs';

export default async function handler(req, res) {
  if (!supabaseReady()) return send(res, 503, { error: 'backend_not_configured' });
  if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
  const customer = await currentCustomer(req);
  if (!customer) return send(res, 401, { error: 'not_signed_in' });
  if (customer.role !== 'admin') return send(res, 403, { error: 'admin_only' });

  const [customers, reviews, events, connections] = await Promise.all([
    many('customers?select=*&order=created_at.desc&limit=500'),
    many('reviews?select=*&limit=2000'),
    many('events?select=*&order=created_at.desc&limit=200'),
    many('google_connections?select=customer_id,google_email,account_name,connected_at')
  ]);

  const byStatus = {}; for (const c of customers) byStatus[c.status] = (byStatus[c.status] || 0) + 1;
  const connectedIds = new Set(connections.map(c => c.customer_id));
  const errors = events.filter(e => e.level === 'error').slice(0, 50);

  const reviewStats = {
    total: reviews.length,
    posted: reviews.filter(r => r.posted_reply).length,
    waiting: reviews.filter(r => r.status === 'waiting_approval').length,
    new: reviews.filter(r => r.status === 'new').length,
    skipped: reviews.filter(r => r.status === 'skipped').length,
    auto: reviews.filter(r => r.route === 'auto').length,
    manual: reviews.filter(r => r.route === 'manual').length
  };

  return send(res, 200, {
    totals: {
      customers: customers.length,
      connected: connectedIds.size,
      statuses: byStatus,
      reviews: reviewStats,
      errorEvents: events.filter(e => e.level === 'error').length
    },
    customers: customers.map(c => ({
      id: c.id, email: c.email, business_name: c.business_name, plan: c.plan, status: c.status,
      role: c.role, created_at: c.created_at, last_login_at: c.last_login_at,
      google_connected: connectedIds.has(c.id)
    })),
    recent_events: events.slice(0, 100),
    errors
  });
}
