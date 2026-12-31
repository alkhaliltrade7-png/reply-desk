// Shared Supabase REST helper for Reply Desk serverless functions (service-role key, server only).
const URL_ = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ANON = process.env.SUPABASE_ANON_KEY;

export function supabaseReady() { return Boolean(URL_ && KEY); }
export function authReady() { return Boolean(URL_ && ANON); }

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

export async function one(path, opts) { const d = await rest(path, opts); return Array.isArray(d) ? (d[0] || null) : d; }
export async function many(path, opts) { const d = await rest(path, opts); return Array.isArray(d) ? d : []; }

export function json(status, obj) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

export function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

export function bearer(req) {
  const h = req.headers?.authorization || '';
  if (h.startsWith('Bearer ')) return h.slice(7).trim();
  const c = req.headers?.cookie || '';
  const m = c.match(/(?:^|;\s*)rd_session=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

/** Resolve the signed-in customer from an HMAC-signed session token. */
export async function currentCustomer(req) {
  const { verifySession } = await import('./_lib.mjs');
  const tok = bearer(req);
  const sub = verifySession(tok, process.env.SESSION_SECRET || '');
  if (!sub) return null;
  const rows = await rest(`customers?id=eq.${encodeURIComponent(sub)}&select=*`);
  return rows && rows[0] ? rows[0] : null;
}

export function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}

export async function logEvent(customerId, level, type, message, meta) {
  try {
    await rest('events', { method: 'POST', body: [{ customer_id: customerId || null, level, type, message: message || null, meta: meta || null }] });
  } catch { /* logging must never break a request */ }
}
