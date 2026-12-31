import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  DEFAULT_SETTINGS, routeReview, isSensitive, applySettingsPatch,
  progressSummary, verifyFreemiusSignature, mapFreemiusEvent
} from '../site/api/_lib.mjs';

test('owner defaults: 4-5 auto on, 3 and 2 off, 1 locked manual', () => {
  assert.equal(DEFAULT_SETTINGS.auto_45, true);
  assert.equal(DEFAULT_SETTINGS.auto_3, false);
  assert.equal(DEFAULT_SETTINGS.auto_2, false);
  assert.equal(DEFAULT_SETTINGS.auto_1, false);
  assert.equal(routeReview({ stars: 5, text: 'Lovely place' }).route, 'auto');
  assert.equal(routeReview({ stars: 4, text: 'Good coffee' }).route, 'auto');
  assert.equal(routeReview({ stars: 3, text: 'Fine but slow' }).route, 'manual');
  assert.equal(routeReview({ stars: 2, text: 'Cold coffee' }).route, 'manual');
  assert.equal(routeReview({ stars: 1, text: 'Awful' }).route, 'manual');
});

test('switches are independent and never gated by 3 prior approvals', () => {
  assert.equal(routeReview({ stars: 3, text: 'Slow service', settings: { auto_3: true } }).route, 'auto');
  assert.equal(routeReview({ stars: 2, text: 'Cold coffee', settings: { auto_2: true } }).route, 'auto');
  assert.equal(routeReview({ stars: 3, text: 'Slow service', settings: { auto_45: false } }).route, 'manual');
});

test('sensitive topics and 1-star always manual even when switches are on', () => {
  assert.equal(routeReview({ stars: 5, text: 'I got food poisoning here', settings: { auto_45: true } }).route, 'manual');
  assert.equal(routeReview({ stars: 4, text: 'I have a nut allergy', settings: { auto_45: true } }).route, 'manual');
  assert.equal(routeReview({ stars: 3, text: 'Asked for a refund', settings: { auto_3: true } }).route, 'manual');
  assert.equal(routeReview({ stars: 1, text: 'Great place', settings: { auto_45: true, auto_3: true, auto_2: true } }).route, 'manual');
  assert.equal(isSensitive('Nice staff'), false);
  assert.throws(() => applySettingsPatch({}, { auto_1: true }), /auto_1_locked/);
  assert.equal(applySettingsPatch({}, { auto_3: true }).auto_3, true);
  assert.equal(applySettingsPatch({}, { auto_3: true }).auto_1, false);
});

test('progress wording is honest and motivating', () => {
  const p = progressSummary({ replied: 17, waiting: 3, total: 20 });
  assert.equal(p.pct, 85);
  assert.match(p.headline, /17 of your last 20/);
  assert.match(p.sub, /3 are one tap/);
  const q = progressSummary({ replied: 20, waiting: 0, total: 20 });
  assert.match(q.sub, /every review answered/);
});

test('Freemius HMAC signature verification', () => {
  const body = '{"type":"install","user":{"email":"owner@cafe.co.uk"}}';
  const sig = crypto.createHmac('sha256', 'secret').update(body).digest('hex');
  assert.equal(verifyFreemiusSignature(body, sig, 'secret'), true);
  assert.equal(verifyFreemiusSignature(body, 'deadbeef', 'secret'), false);
  assert.equal(verifyFreemiusSignature(body, sig, 'wrong'), false);
  assert.equal(verifyFreemiusSignature(body, '', 'secret'), false);
});

test('session token sign/verify', async () => {
  const { signSession, verifySession } = await import('../site/api/_lib.mjs');
  const t = signSession('google-sub-123', 's3cret');
  assert.equal(verifySession(t, 's3cret'), 'google-sub-123');
  assert.equal(verifySession(t, 'wrong'), null);
  assert.equal(verifySession(t + 'x', 's3cret'), null);
  assert.equal(verifySession('', 's3cret'), null);
  assert.equal(verifySession(signSession('a', 'k', -10), 'k'), null);
});

test('Freemius event mapping', () => {
  const a = mapFreemiusEvent({ type: 'install', user: { id: 1, email: 'A@Cafe.co.uk' }, license: { id: 9, plan: { title: 'Growth' } } });
  assert.equal(a.email, 'a@cafe.co.uk');
  assert.equal(a.plan, 'Growth');
  assert.equal(a.status, 'active');
  assert.equal(mapFreemiusEvent({ type: 'subscription.cancelled' }).status, 'cancelled');
  assert.equal(mapFreemiusEvent({ type: 'payment.refunded' }).status, 'refunded');
});
