// GET /api/me — current customer, settings, and connection status.
import { send, currentCustomer, one, many, supabaseReady } from './_supa.mjs';
import { DEFAULT_SETTINGS } from './_lib.mjs';

export default async function handler(req, res) {
  if (!supabaseReady()) return send(res, 503, { error: 'backend_not_configured' });
  if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
  const customer = await currentCustomer(req);
  if (!customer) return send(res, 401, { error: 'not_signed_in' });

  const settings = (await one(`settings?customer_id=eq.${encodeURIComponent(customer.id)}&select=*`)) || { ...DEFAULT_SETTINGS, customer_id: customer.id };
  const locations = await many(`locations?customer_id=eq.${encodeURIComponent(customer.id)}&select=*`);
  const connection = await one(`google_connections?customer_id=eq.${encodeURIComponent(customer.id)}&select=customer_id,google_email,account_name,connected_at,updated_at`);

  return send(res, 200, {
    customer: { id: customer.id, email: customer.email, business_name: customer.business_name, plan: customer.plan, status: customer.status, role: customer.role, created_at: customer.created_at },
    settings: { auto_45: settings.auto_45, auto_3: settings.auto_3, auto_2: settings.auto_2, auto_1: false },
    locations,
    google_connected: Boolean(connection),
    google_email: connection ? connection.google_email : null,
    google_account_name: connection ? connection.account_name : null
  });
}
