import test from 'node:test';
import assert from 'node:assert/strict';

for (const route of ['auth-google', 'freemius-webhook', 'portal-data', 'settings', 'approve']) {
  test(`${route} fails closed`, async () => {
    const { default: handler } = await import(`../site/api/${route}.mjs`);
    let status;
    let body;
    const headers = {};
    const res = {
      setHeader(name, value) { headers[name] = value; },
      status(value) { status = value; return this; },
      json(value) { body = value; return this; }
    };
    await handler({ method: 'POST' }, res);
    assert.equal(status, 503);
    assert.deepEqual(body, { error: 'backend_not_available' });
    assert.equal(headers['Cache-Control'], 'no-store');
  });
}
