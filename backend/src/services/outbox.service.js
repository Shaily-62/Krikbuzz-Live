import { OutboxEvent } from '../models/OutboxEvent.model.js';
import { enqueueCommentary } from './ai.service.js';
import { publish } from '../websocket/hub.js';
import { scoreOver, leaderboard } from './prediction.service.js';
// Publishes committed balls; a row is marked only after publishing and scoring succeed.
export function startOutbox(ms = 250) {
  let busy = false;
  return setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      for (const row of await OutboxEvent.find({ publishedAt: null }).sort({ createdAt: 1, _id: 1 }).limit(50)) {
        const { overComplete, inningsEnded, ...event } = row.payload;
        await publish(row.matchId, event);
        enqueueCommentary(row.matchId, event);
        if (overComplete) {
          await scoreOver(row.matchId, event.innings, event.over, inningsEnded);
          await publish(row.matchId, { type: 'leaderboard', entries: await leaderboard(String(row.matchId)) });
        }
        await OutboxEvent.updateOne({ _id: row._id }, { publishedAt: new Date() });
      }
    } catch (e) { console.error('outbox:', e.message); }
    finally { busy = false; }
  }, ms);
}
