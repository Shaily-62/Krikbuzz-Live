// k6 run -e WS=ws://localhost:4000 -e ID=<matchId> tests/load/ws.k6.js
// The server allows 20 sockets per IP, so keep VUs at 20 or below from one machine.
import ws from 'k6/ws';
import { check } from 'k6';
import { Counter } from 'k6/metrics';
const gaps = new Counter('sequence_errors');
export const options = { vus: 20, duration: '1m' };
export default function () {
  let last = 0;
  const res = ws.connect(`${__ENV.WS}/ws?matchId=${__ENV.ID}&since=0&v=${__VU}`, {}, (s) => {
    s.on('message', (raw) => {
      const e = JSON.parse(raw);
      if (e.type !== 'ball') return;
      if (e.seq !== last + 1) gaps.add(1);
      last = e.seq;
    });
    s.setTimeout(() => s.close(), 30000);
  });
  check(res, { upgraded: (r) => r && r.status === 101 });
}
