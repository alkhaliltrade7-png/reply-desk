// Shared Supabase REST helper for Reply Desk serverless functions (service-role key, server only).
const URL_ = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function supabaseReady() { return Boolean(URL_ && KEY); }

export async function rest(path, { method = 'GET', body, headers = {} } = {}) {
  if (!supabaseReady()) throw new Error('supabase_not_configured');
  const r = await fetch(`${URL_}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      Prefer: method === 'POST' ? 'return=representation,resolution=merge-duplicates' : 'return=representation',
      ...headers
    },
    body: body == null ? undefined : JSON.stringify(body)
  });
  const text = await r.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!r.ok) { const e = new Error(`supabase_${r.status}`); e.detail = data; throw e; }
  return data;
}

export function json(status, obj) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

export function bearer(req) {
  const h = req.headers.get('authorization') || '';
  if (h.startsWith('Bearer ')) return h.slice(7).trim();
  const c = req.headers.get('cookie') || '';
  const m = c.match(/(?:^|;\s*)rd_session=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

/** Resolve the signed-in customer from an HMAC-signed session token (see auth-google). */
export async function currentCustomer(req) {
  const { verifySession } = await import('./_lib.mjs');
  const tok = bearer(req);
  const sub = verifySession(tok, process.env.SESSION_SECRET || '');
  if (!sub) return null;
  const rows = await rest(`customers?google_sub=eq.${encodeURIComponent(sub)}&select=*`);
  return rows && rows[0] ? rows[0] : null;
}
