// GET /api/auth-google?start=1 -> Google consent; callback -> upsert customer, set session cookie, redirect /portal.html
// Env: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SESSION_SECRET, APP_URL (https://reply-desk-chi.vercel.app)
import { json, rest, supabaseReady } from './_supa.mjs';
import { signSession, DEFAULT_SETTINGS } from './_lib.mjs';

const SCOPE = 'openid email profile https://www.googleapis.com/auth/business.manage';

export default async function handler(req) {
  if (!supabaseReady()) return json(503, { error: 'backend_not_configured' });
  const url = new URL(req.url);
  const app = process.env.APP_URL || `${url.protocol}//${url.host}`;
  const redirectUri = `${app}/api/auth-google`;
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  if (!clientId) return json(503, { error: 'google_oauth_not_configured' });

  const code = url.searchParams.get('code');
  if (!code) {
    const g = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    g.searchParams.set('client_id', clientId);
    g.searchParams.set('redirect_uri', redirectUri);
    g.searchParams.set('response_type', 'code');
    g.searchParams.set('scope', SCOPE);
    g.searchParams.set('access_type', 'offline');
    g.searchParams.set('prompt', 'consent');
    return Response.redirect(g.toString(), 302);
  }

  const tr = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: process.env.GOOGLE_CLIENT_SECRET || '', redirect_uri: redirectUri, grant_type: 'authorization_code' })
  });
  const tok = await tr.json();
  if (!tr.ok || !tok.id_token) return json(401, { error: 'google_exchange_failed' });
  const claims = JSON.parse(Buffer.from(tok.id_token.split('.')[1], 'base64url').toString('utf8'));
  const email = String(claims.email || '').toLowerCase();
  if (!email) return json(401, { error: 'no_email' });

  let rows = await rest(`customers?email=eq.${encodeURIComponent(email)}&select=*`);
  if (!rows.length) {
    rows = await rest('customers', { method: 'POST', body: { email, status: 'active', google_sub: String(claims.sub) } });
    await rest('settings', { method: 'POST', body: { customer_id: rows[0].id, ...DEFAULT_SETTINGS } });
  } else if (!rows[0].google_sub) {
    rows = await rest(`customers?id=eq.${rows[0].id}`, { method: 'PATCH', body: { google_sub: String(claims.sub) } });
  }
  const session = signSession(String(claims.sub), process.env.SESSION_SECRET || '');
  return new Response(null, {
    status: 302,
    headers: {
      Location: `${app}/portal.html`,
      'Set-Cookie': `rd_session=${session}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`
    }
  });
}
