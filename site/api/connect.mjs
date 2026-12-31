// POST /api/connect — start the Google Business Profile OAuth flow (or disconnect).
import { send, readBody, currentCustomer, one, rest, supabaseReady, logEvent } from './_supa.mjs';
import { googleConfigured, makeState, consentUrl } from './_google.mjs';

export default async function handler(req, res) {
  if (!supabaseReady()) return send(res, 503, { error: 'backend_not_configured' });
  if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
  const customer = await currentCustomer(req);
  if (!customer) return send(res, 401, { error: 'not_signed_in' });

  const body = readBody(req);
  if (body.action === 'disconnect') {
    await rest(`google_connections?customer_id=eq.${encodeURIComponent(customer.id)}`, { method: 'DELETE' });
    await rest(`locations?customer_id=eq.${encodeURIComponent(customer.id)}`, { method: 'DELETE' });
    await logEvent(customer.id, 'info', 'google.disconnected', 'Disconnected Google Business Profile');
    return send(res, 200, { ok: true, connected: false });
  }

  if (!googleConfigured()) return send(res, 503, { error: 'google_not_configured', message: 'Google OAuth is not configured on this deployment yet.' });
  const secret = process.env.SESSION_SECRET || '';
  if (!secret) return send(res, 503, { error: 'session_secret_missing' });
  const state = makeState(secret);
  res.setHeader('Set-Cookie', `rd_oauth_state=${encodeURIComponent(state)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`);
  return send(res, 200, { ok: true, url: consentUrl(state) });
}
