// POST /api/auth-signup — create a customer account (email + password).
import { json, send, readBody, logEvent, authReady } from './_supa.mjs';
import { signUpWithPassword, signInWithPassword, findOrCreateCustomer, issueSession } from './_auth.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
  if (!authReady() || !process.env.SESSION_SECRET) return send(res, 503, { error: 'auth_not_configured' });
  const body = readBody(req);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const businessName = String(body.business_name || '').trim().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'valid_email_required' });
  if (password.length < 8) return send(res, 400, { error: 'password_min_8_chars' });

  const up = await signUpWithPassword(email, password, businessName);
  if (!up.ok) return send(res, up.status, { error: up.error, detail: up.detail });

  const signIn = await signInWithPassword(email, password);
  if (!signIn.ok) {
    // Supabase may require email confirmation; account is created but not yet usable.
    return send(res, 200, { ok: true, needs_confirmation: true, email, message: 'Check your email to confirm your account, then sign in.' });
  }
  const user = signIn.user;
  const customer = await findOrCreateCustomer({ email, businessName, authUserId: user.id });
  await logEvent(customer.id, 'info', 'account.created', `Account created for ${email}`);
  issueSession(res, customer.id);
  return send(res, 201, { ok: true, customer: { id: customer.id, email: customer.email, business_name: customer.business_name, status: customer.status } });
}
