// YOUR tests. Add at least 5 tests here for rules that the provided tests do not cover.
// Give each test a name that says which rule it checks (see docs/booking-rules.md).
//
// Ideas: the 12-digit "91..." phone form; a hold placed exactly 60 minutes before
// the slot starts; the 23:00 slot at Vijay Nagar on a Friday (and that it does not
// exist on a Thursday); a phone whose hold limit frees up when one hold expires;
// releasing a hold twice; a released hold making the slot free again; the
// Christmas Day price of the Rau football pitch.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers/server.js';

let app;
before(async () => { app = await startServer('2026-12-17T10:00:00+05:30'); });
after(async () => { await app.close(); });

test('example: the health check answers', async () => {
  const res = await app.get('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ok: true });
});


test('a 12-digit phone number beginning with 91 is stored as 10 digits', async () => {
  const res = await app.post('/api/holds', {
    slotId: 'VN-C1-2026-12-17-18', name: 'Meena', phone: '91 90000 12345',
  });
  assert.equal(res.status, 201);
  assert.equal(app.db.prepare('SELECT phone FROM holds WHERE id = ?').get(res.body.holdId).phone, '9000012345');
});

test('a slot exactly 60 minutes away may be held', async () => {
  const res = await app.post('/api/holds', {
    slotId: 'VN-C1-2026-12-17-11', name: 'Meena', phone: '9000012345',
  });
  assert.equal(res.status, 201);
});

test('Vijay Nagar has a 23:00 slot on Friday but not Thursday', async () => {
  const friday = await app.get('/api/slots?pitch=VN-C1&date=2026-12-18');
  const thursday = await app.get('/api/slots?pitch=VN-C1&date=2026-12-17');
  assert.ok(friday.body.slots.some((slot) => slot.start === '23:00'));
  assert.ok(!thursday.body.slots.some((slot) => slot.start === '23:00'));
});

test('releasing the same active hold twice is safe', async () => {
  const h = await app.post('/api/holds', {
    slotId: 'VN-C1-2026-12-18-18', name: 'Meena', phone: '9111111111',
  });
  assert.equal((await app.del(`/api/holds/${h.body.holdId}`)).status, 204);
  assert.equal((await app.del(`/api/holds/${h.body.holdId}`)).status, 204);
});

test('an expired hold no longer counts toward the two-hold phone limit', async () => {
  const first = await app.post('/api/holds', { slotId: 'VN-C1-2026-12-18-18', name: 'Meena', phone: '9111111112' });
  const second = await app.post('/api/holds', { slotId: 'VN-C1-2026-12-18-19', name: 'Meena', phone: '9111111112' });
  assert.equal(first.status, 201);
  assert.equal(second.status, 201);
  app.setNow('2026-12-17T10:10:00+05:30');
  const third = await app.post('/api/holds', { slotId: 'VN-C1-2026-12-18-20', name: 'Meena', phone: '9111111112' });
  assert.equal(third.status, 201);
});
