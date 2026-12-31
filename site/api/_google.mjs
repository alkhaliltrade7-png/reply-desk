// Reply Desk — Google Business Profile integration (OAuth + reviews).
import crypto from 'node:crypto';
import { rest, one } from './_supa.mjs';

export const GB_SCOPE = 'https://www.googleapis.com/auth/business.manage';
// Google deprecated mybusiness.googleapis.com/v4/accounts (accounts.list); it returned google_api_404
// in this GCP project (project-1581a803-4490-4bfd-909). Account listing now uses the Business
// Profile Account Management API v1, enabled in the console:
// GET https://mybusinessaccountmanagement.googleapis.com/v1/accounts (pageSize max 20)
export const GBP_ACCOUNTS_API = 'https://mybusinessaccountmanagement.googleapis.com/v1';
// Locations are served by the Business Information API; reviews by the Business Profile Reviews API v1alpha:
export const GBP_LOCATIONS_API = 'https://mybusinessbusinessinformation.googleapis.com/v1';
export const GBP_REVIEWS_API = 'https://businessprofilereviews.googleapis.com/v1alpha';
const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

function env(name) { return (process.env[name] || '').trim(); }
export function googleConfigured() { return Boolean(env('GOOGLE_CLIENT_ID') && env('GOOGLE_CLIENT_SECRET') && env('APP_URL')); }
export function redirectUri() { return `${env('APP_URL').replace(/\/$/, '')}/api/auth-google`; }

export function makeState(secret, ttlSeconds = 600) {
  const payload = Buffer.from(JSON.stringify({ n: crypto.randomBytes(12).toString('hex'), exp: Math.floor(Date.now() / 1000) + ttlSeconds })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update('state.' + payload).digest('base64url');
  return `${payload}.${sig}`;
}
export function verifyState(token, secret) {
  if (!token || !secret || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret).update('state.' + payload).digest('base64url');
  const a = Buffer.from(sig || ''), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try { const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')); return exp > Math.floor(Date.now() / 1000); } catch { return false; }
}

export function consentUrl(state) {
  const q = new URLSearchParams({
    client_id: env('GOOGLE_CLIENT_ID'),
    redirect_uri: redirectUri(),
    response_type: 'code',
    scope: GB_SCOPE,
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    state
  });
  return `${AUTH_URL}?${q.toString()}`;
}

export async function exchangeCode(code) {
  const body = new URLSearchParams({
    code, client_id: env('GOOGLE_CLIENT_ID'), client_secret: env('GOOGLE_CLIENT_SECRET'),
    redirect_uri: redirectUri(), grant_type: 'authorization_code'
  });
  const r = await fetch(TOKEN_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('google_token_exchange_failed: ' + (data.error || r.status));
  return data;
}

export async function idTokenInfo(idToken) {
  const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
  const data = await r.json().catch(() => ({}));
  if (!r.ok || !data.sub) throw new Error('google_idtoken_invalid');
  if (data.aud !== env('GOOGLE_CLIENT_ID')) throw new Error('google_idtoken_audience_mismatch');
  if (data.email_verified !== 'true' && data.email_verified !== true) throw new Error('google_email_unverified');
  return data;
}

async function ensureFreshToken(conn) {
  const expiresAt = conn.token_expires_at ? new Date(conn.token_expires_at).getTime() : 0;
  if (conn.access_token && expiresAt - Date.now() > 120000) return conn.access_token;
  const body = new URLSearchParams({
    client_id: env('GOOGLE_CLIENT_ID'), client_secret: env('GOOGLE_CLIENT_SECRET'),
    refresh_token: conn.refresh_token, grant_type: 'refresh_token'
  });
  const r = await fetch(TOKEN_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || !data.access_token) throw new Error('google_refresh_failed: ' + (data.error || r.status));
  await rest(`google_connections?customer_id=eq.${conn.customer_id}`, {
    method: 'PATCH',
    body: { access_token: data.access_token, token_expires_at: new Date(Date.now() + (data.expires_in || 3600) * 1000).toISOString(), updated_at: new Date().toISOString() }
  });
  return data.access_token;
}

export async function getConnection(customerId) {
  return one(`google_connections?customer_id=eq.${encodeURIComponent(customerId)}&select=*`);
}

async function gbFetch(customerId, path, opts = {}) {
  const conn = await getConnection(customerId);
  if (!conn) throw new Error('google_not_connected');
  const token = await ensureFreshToken(conn);
  const r = await fetch(path.startsWith('http') ? path : `${GBP_ACCOUNTS_API}/${path}`, {
    method: opts.method || 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(opts.headers || {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const text = await r.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!r.ok) { const e = new Error(`google_api_${r.status}`); e.status = r.status; e.detail = data; throw e; }
  return data;
}

export async function listAccounts(customerId) {
  // Deprecated mybusiness.googleapis.com/v4/accounts was disabled in this project; use the
  // Business Profile Account Management API v1 (GET accounts/{account_id}?pageSize=N)
  const conn = await getConnection(customerId);
  const token = await ensureFreshToken(conn);
  const r = await fetch(`${GBP_ACCOUNTS_API}/accounts?pageSize=20`, { headers: { Authorization: `Bearer ${token}` } });
  const text = await r.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!r.ok) { const e = new Error(`google_api_${r.status}`); e.status = r.status; e.detail = data; throw e; }
  return (data && data.accounts) || [];
}

export async function listLocations(customerId, accountName) {
  // Business Information API: GET accounts/{id}/locations
  const m = /^accounts\/([^/]+)/.exec(accountName);
  const parent = m ? `accounts/${m[1]}` : accountName;
  const all = []; let pageToken;
  do {
    const q = new URLSearchParams({ pageSize: '100', readMask: 'name,title,storeCode,address' });
    if (pageToken) q.set('pageToken', pageToken);
    const d = await gbFetch(customerId, `${GBP_LOCATIONS_API}/${parent}/locations?${q.toString()}`);
    if (d && d.locations) all.push(...d.locations);
    pageToken = d && d.nextPageToken;
  } while (pageToken);
  return all;
}

export async function listReviews(customerId, locationName, maxPages = 10) {
  // Business Profile Reviews API v1alpha: GET locations/{locationId}/reviews
  const m = /locations\/([^/]+)/.exec(locationName);
  const locationPath = m ? `locations/${m[1]}` : locationName;
  const all = []; let pageToken; let pages = 0;
  do {
    const q = new URLSearchParams({ pageSize: '50', orderBy: 'updateTime desc' });
    if (pageToken) q.set('pageToken', pageToken);
    const d = await gbFetch(customerId, `${GBP_REVIEWS_API}/${locationPath}/reviews?${q.toString()}`);
    if (d && d.reviews) all.push(...d.reviews);
    pageToken = d && d.nextPageToken;
    pages++;
  } while (pageToken && pages < maxPages);
  return all;
}

export async function replyToReview(customerId, reviewName, comment) {
  // Business Profile Reviews API v1alpha: locations/{locationId}/reviews/{reviewId}/reply
  return gbFetch(customerId, `${GBP_REVIEWS_API}/${reviewName}/reply`, { method: 'PUT', body: { comment } });
}

export async function deleteReply(customerId, reviewName) {
  return gbFetch(customerId, `${GBP_REVIEWS_API}/${reviewName}/reply`, { method: 'DELETE' });
}

export function starCount(starRating) {
  const map = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
  return map[String(starRating || '').toUpperCase()] || 0;
}
