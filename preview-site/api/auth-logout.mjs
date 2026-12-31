// POST /api/auth-logout — clear the session cookie.
import { send } from './_supa.mjs';

export default function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
  res.setHeader('Set-Cookie', 'rd_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');
  return send(res, 200, { ok: true });
}
