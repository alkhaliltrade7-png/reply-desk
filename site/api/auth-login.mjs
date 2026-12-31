// POST /api/auth-login — sign in with email + password, sets session cookie.
import { send, readBody, logEvent, authReady } from './_supa.mjs';
import { signInWithPassword, findOrCreateCustomer, issueSession } from './_auth.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
  if (!authReady() || !process.env.SESSION_SECRET) return send(res, 503, { error: 'auth_not_configured' });
  const body = readBody(req);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !password) return send(res, 400, { error: 'email_and_password_required' });

  const signIn = await signInWithPassword(email, password);
  if (!signIn.ok) return send(res, 401, { error: 'invalid_credentials' });

  const user = signIn.user;
  const customer = await findOrCreateCustomer({ email: user.email || email, authUserId: user.id });
  await logEvent(customer.id, 'info', 'account.login', `Signed in ${email}`);
  issueSession(res, customer.id);
  return send(res, 200, { ok: true, customer: { id: customer.id, email: customer.email, business_name: customer.business_name, status: customer.status, role: customer.role } });
}
