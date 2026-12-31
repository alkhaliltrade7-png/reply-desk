// Reply Desk — auth helper (Supabase Auth via GoTrue REST).
import { rest, one, many, json, send, readBody, logEvent, authReady } from './_supa.mjs';
import { signSession } from './_lib.mjs';

function sbUrl() { return (process.env.SUPABASE_URL || '').replace(/\/$/, ''); }
function anonKey() { return (process.env.SUPABASE_ANON_KEY || '').trim(); }

async function gotrue(path, { method = 'POST', body, token } = {}) {
  const r = await fetch(`${sbUrl()}/auth/v1/${path}`, {
    method,
    headers: { apikey: anonKey(), Authorization: `Bearer ${token || anonKey()}`, 'Content-Type': 'application/json' },
    body: body == null ? undefined : JSON.stringify(body)
  });
  const text = await r.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { ok: r.ok, status: r.status, data };
}

export async function signUpWithPassword(email, password, businessName) {
  const res = await gotrue('signup', { body: { email, password } });
  if (!res.ok) {
    const msg = res.data?.msg || res.data?.error_description || res.data?.message || 'signup_failed';
    if (/already registered|already exists|user already/i.test(msg)) return { ok: false, status: 409, error: 'email_already_registered' };
    if (/password/i.test(msg)) return { ok: false, status: 400, error: 'weak_password' };
    return { ok: false, status: 400, error: 'signup_failed', detail: msg };
  }
  const user = res.data?.user || res.data;
  return { ok: true, userId: user?.id || null, email: user?.email || email, needsConfirmation: !res.data?.access_token && !!user };
}

export async function signInWithPassword(email, password) {
  const res = await gotrue('token?grant_type=password', { body: { email, password } });
  if (!res.ok) return { ok: false, status: 401, error: 'invalid_credentials' };
  return { ok: true, accessToken: res.data.access_token, refreshToken: res.data.refresh_token, user: res.data.user };
}

export async function getUserFromToken(accessToken) {
  const res = await gotrue('user', { method: 'GET', token: accessToken });
  if (!res.ok || !res.data?.id) return null;
  return res.data;
}

export async function refreshSession(refreshToken) {
  const res = await gotrue('token?grant_type=refresh_token', { body: { refresh_token: refreshToken } });
  if (!res.ok) return null;
  return res.data;
}

export async function findOrCreateCustomer({ email, businessName, authUserId }) {
  const norm = String(email || '').trim().toLowerCase();
  if (!norm) throw new Error('email_required');
  let row = await one(`customers?email=eq.${encodeURIComponent(norm)}&select=*`);
  if (row) {
    const patch = {};
    if (!row.auth_user_id && authUserId) patch.auth_user_id = authUserId;
    if (!row.business_name && businessName) patch.business_name = businessName;
    if (Object.keys(patch).length) row = await one(`customers?id=eq.${row.id}`, { method: 'PATCH', body: { ...patch, updated_at: new Date().toISOString() } });
    return row;
  }
  const insert = { email: norm, business_name: businessName || null, auth_user_id: authUserId || null, status: 'trial' };
  try {
    row = await one('customers', { method: 'POST', body: insert });
  } catch (e) {
    row = await one(`customers?email=eq.${encodeURIComponent(norm)}&select=*`);
    if (!row) throw e;
  }
  try { await one('settings', { method: 'POST', body: { customer_id: row.id } }); } catch { /* settings may already exist */ }
  return row;
}

export function issueSession(res, customerId) {
  const token = signSession(customerId, process.env.SESSION_SECRET || '', 60 * 60 * 24 * 30);
  res.setHeader('Set-Cookie', `rd_session=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`);
  return token;
}
