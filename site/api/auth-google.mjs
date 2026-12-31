// GET /api/auth-google — Google Business Profile OAuth callback.
import { send, currentCustomer, one, rest, supabaseReady, logEvent } from './_supa.mjs';
import { googleConfigured, verifyState, exchangeCode, idTokenInfo, listAccounts, listLocations } from './_google.mjs';

export default async function handler(req, res) {
  if (!supabaseReady()) return send(res, 503, { error: 'backend_not_configured' });
  if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
  const customer = await currentCustomer(req);
  if (!customer) return send(res, 401, { error: 'not_signed_in' });

  const url = new URL(req.url, `https://${req.headers.host || 'localhost'}`);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const err = url.searchParams.get('error');
  if (err) return send(res, 400, { error: 'google_denied', detail: err });

  const cookie = req.headers.cookie || '';
  const m = cookie.match(/(?:^|;\s*)rd_oauth_state=([^;]+)/);
  const cookieState = m ? decodeURIComponent(m[1]) : '';
  if (!code || !state || !cookieState || state !== cookieState || !verifyState(state, process.env.SESSION_SECRET || '')) {
    return send(res, 400, { error: 'invalid_state' });
  }

  if (!googleConfigured()) return send(res, 503, { error: 'google_not_configured' });
  let token;
  try { token = await exchangeCode(code); } catch (e) { return send(res, 502, { error: 'token_exchange_failed', detail: e.message }); }
  if (!token.refresh_token) return send(res, 400, { error: 'google_no_refresh_token', message: 'Please approve offline access (remove and re-add the app).' });

  let info = {};
  try { if (token.id_token) info = await idTokenInfo(token.id_token); } catch { /* identity optional */ }

  const existing = await one(`google_connections?customer_id=eq.${encodeURIComponent(customer.id)}&select=*`);
  const conn = {
    customer_id: customer.id,
    google_sub: info.sub || null,
    google_email: info.email || null,
    refresh_token: token.refresh_token,
    access_token: token.access_token || null,
    token_expires_at: new Date(Date.now() + (token.expires_in || 3600) * 1000).toISOString(),
    scopes: token.scope || null,
    updated_at: new Date().toISOString()
  };
  if (existing) await rest(`google_connections?customer_id=eq.${encodeURIComponent(customer.id)}`, { method: 'PATCH', body: conn });
  else await rest('google_connections', { method: 'POST', body: [conn] });

  // Immediately discover accounts + locations and store the first location so the dashboard has something real.
  let accountName = null; let locations = [];
  try {
    const accounts = await listAccounts(customer.id);
    accountName = accounts[0]?.accountName || null;
    if (accountName) {
      locations = await listLocations(customer.id, accountName);
      for (const loc of locations.slice(0, 20)) {
        const locId = loc.name; // accounts/{a}/locations/{l}
        await rest('locations', { method: 'POST', body: [{ customer_id: customer.id, google_location_id: locId, google_account_id: accountName, name: loc.title || loc.name || locId }] });
      }
    }
    if (accountName) await rest(`google_connections?customer_id=eq.${encodeURIComponent(customer.id)}`, { method: 'PATCH', body: { account_name: accountName } });
  } catch (e) {
    await logEvent(customer.id, 'error', 'google.discovery_failed', e.message);
  }

  await logEvent(customer.id, 'info', 'google.connected', `Connected ${info.email || ''} with ${locations.length} location(s)`);
  res.setHeader('Set-Cookie', 'rd_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');
  return send(res, 200, { ok: true, connected: true, email: info.email || null, locations: locations.map(l => ({ id: l.name, title: l.title || l.name })) });
}
