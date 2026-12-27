import { test, expect } from 'vitest';
import { createSession } from '../src/websocket/session.js';
import { pointsFor } from '../src/services/prediction.rules.js';

test('live events during replay arrive once, in order, with gaps filled', async () => {
  const db = [1, 2, 3].map((seq) => ({ seq }));
  const sent = [];
  const s = createSession({
    since: 1,
    fetchAfter: async (n) => { await new Promise((r) => setTimeout(r, 5)); return db.filter((b) => b.seq > n); },
    send: (e) => e.type === 'ball' && sent.push(e.seq),
    onError: (e) => { throw e; },
  });
  s.push({ type: 'ball', seq: 3 });
  await s.idle();
  db.push({ seq: 4 }, { seq: 5 });
  s.push({ type: 'ball', seq: 5 });
  s.push({ type: 'ball', seq: 4 });
  await s.idle();
  expect(sent).toEqual([2, 3, 4, 5]);
});
test('adjacent buckets score 3', () => {
  expect([pointsFor('0-5', 5), pointsFor('0-5', 6), pointsFor('6-10', 11), pointsFor('11+', 0)]).toEqual([10, 3, 3, 0]);
});
