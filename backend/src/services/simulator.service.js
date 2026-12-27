import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { Match } from '../models/Match.model.js';
import { commitBall } from './ball.service.js';
import { randomDelivery, newInnings } from './scoreboard.service.js';
const me = randomUUID();
// Keeps the demo running: replaces a finished match and prunes old ones (Atlas storage).
async function renewDemo() {
  const latest = await Match.findOne().sort({ createdAt: -1 }).lean();
  if (latest?.status !== 'completed') return;
  await Match.create({ teams: latest.teams, venue: latest.venue, overs: latest.overs, cards: [newInnings()], status: 'live' });
  const old = await Match.find({ status: 'completed' }).sort({ createdAt: -1 }).skip(3).distinct('_id');
  if (!old.length) return;
  for (const name of ['Ball', 'Prediction', 'ChatMessage', 'Commentary', 'OutboxEvent'])
    await mongoose.models[name]?.deleteMany({ matchId: { $in: old } });
  await Match.deleteMany({ _id: { $in: old } });
}
// A database lease lets only one instance drive each match, and survives restarts.
export function startSimulatorLoop(intervalMs = 2500) {
  let busy = false;
  return setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      await renewDemo();
      for (const { _id } of await Match.find({ status: 'live' }).select('_id').lean()) {
        const now = new Date();
        const claimed = await Match.updateOne(
          { _id, status: 'live', $or: [{ leaseOwner: me }, { leaseUntil: null }, { leaseUntil: { $lt: now } }] },
          { leaseOwner: me, leaseUntil: new Date(now.getTime() + 10000) });
        if (claimed.matchedCount) await commitBall(_id, randomDelivery());
      }
    } catch (e) { console.error('simulator:', e.message); }
    finally { busy = false; }
  }, intervalMs);
}
