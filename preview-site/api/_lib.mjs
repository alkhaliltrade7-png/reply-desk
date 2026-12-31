// Reply Desk — pure backend logic (no network, no secrets). Unit-tested in tests/backend.test.mjs
import crypto from 'node:crypto';

export const DEFAULT_SETTINGS = Object.freeze({
  auto_45: true,   // owner rule: 4–5★ automatic replies ON by default
  auto_3: false,   // owner rule: 3★ switch OFF by default
  auto_2: false,   // owner rule: 2★ switch OFF by default
  auto_1: false    // locked: 1★ is always manual (never auto-posted)
});

const SENSITIVE = [
  /food\s*poison/i, /allerg/i, /anaphyla/i, /ill(ness)?\b/i, /vomit/i, /diarrh/i,
  /hospital/i, /injur/i, /ambulance/i, /sick\b/i, /health\s*inspector/i, /\bEHO\b/i,
  /refund/i, /chargeback/i, /lawyer|solicitor|attorney/i, /legal\s*action|sue\b|lawsuit/i,
  /discriminat|racis|sexis|homophob/i, /\bGDPR\b/i, /data\s*protection/i
];

export function isSensitive(text) {
  if (!text) return false;
  return SENSITIVE.some((re) => re.test(text));
}

/** Decide how a review is handled: 'auto' (post automatically) or 'manual' (wait for owner OK). */
export function routeReview({ stars, text, settings = DEFAULT_SETTINGS }) {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  const n = Number(stars);
  if (!Number.isFinite(n) || n < 1 || n > 5) return { route: 'manual', reason: 'invalid_stars' };
  if (n === 1) return { route: 'manual', reason: 'one_star_locked' };
  if (isSensitive(text)) return { route: 'manual', reason: 'sensitive_topic' };
  if (n >= 4) return { route: s.auto_45 ? 'auto' : 'manual', reason: '4_5_star' };
  if (n === 3) return { route: s.auto_3 ? 'auto' : 'manual', reason: '3_star' };
  return { route: s.auto_2 ? 'auto' : 'manual', reason: '2_star' };
}

/** Validate a settings patch from the owner dashboard. auto_1 can never be enabled. */
export function applySettingsPatch(current, patch = {}) {
  const next = { ...DEFAULT_SETTINGS, ...current };
  for (const k of ['auto_45', 'auto_3', 'auto_2']) {
    if (typeof patch[k] === 'boolean') next[k] = patch[k];
  }
  if (patch.auto_1 === true) throw new Error('auto_1_locked');
  next.auto_1 = false;
  return next;
}

/** Motivating, honest progress text (no "100% covered" spin). */
export function progressSummary({ replied, waiting, total }) {
  const t = Math.max(total, replied + waiting, 1);
  const pct = Math.round((replied / t) * 100);
  const headline = `You've replied to ${replied} of your last ${t} reviews.`;
  let sub;
  if (waiting === 0) sub = 'That’s every review answered. Brilliant.';
  else if (waiting === 1) sub = '1 review is one tap from answered — that takes you to 100%.';
  else sub = `${waiting} are one tap from answered — answer them and you’re at 100%.`;
  return { pct, headline, sub };
}

/** Freemius webhook signature: HMAC-SHA256 hex over the raw body in X-Signature. */
export function verifyFreemiusSignature(rawBody, signatureHeader, secret) {
  if (!rawBody || !signatureHeader || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(String(signatureHeader).trim().toLowerCase(), 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Session token: base64url(payload).hmac — payload = {sub, exp}. */
export function signSession(sub, secret, ttlSeconds = 60 * 60 * 24 * 30) {
  const payload = Buffer.from(JSON.stringify({ sub, exp: Math.floor(Date.now() / 1000) + ttlSeconds })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}
export function verifySession(token, secret) {
  if (!token || !secret || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const { sub, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!sub || !exp || exp < Math.floor(Date.now() / 1000)) return null;
    return String(sub);
  } catch { return null; }
}

/** Map a Freemius webhook payload to the subscription fields we store. */
export function mapFreemiusEvent(payload) {
  const p = payload || {};
  const type = String(p.type || '');
  const user = p.user || p.objects?.user || {};
  const license = p.license || p.objects?.license || {};
  const plan = license.plan || p.plan || p.objects?.plan || {};
  const email = (user.email || p.email || '').toLowerCase() || null;
  const out = {
    type,
    email,
    plan: plan.title || plan.name || null,
    freemius_user_id: user.id != null ? String(user.id) : null,
    freemius_license_id: license.id != null ? String(license.id) : null
  };
  if (/uninstall|subscription\.cancel|license\.(expired|deleted)/.test(type)) out.status = 'cancelled';
  else if (/refund|dispute/.test(type)) out.status = 'refunded';
  else if (/plan_change|license\.updated|subscription\.(renew|resume)|payment\.created/.test(type)) out.status = 'active';
  else if (/install|license\.created|after_purchase/.test(type)) out.status = 'active';
  return out;
}
