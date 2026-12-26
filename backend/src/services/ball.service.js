import mongoose from 'mongoose';
import { Match } from '../models/Match.model.js';
import { Ball } from '../models/Ball.model.js';
import { OutboxEvent } from '../models/OutboxEvent.model.js';
import { applyBall, bowlerFor, inningsOver, newInnings } from './scoreboard.service.js';

// Score, ball and outbox row commit together or not at all. Needs a replica set.
export async function commitBall(matchId, delivery) {
  return mongoose.connection.transaction(async (session) => {
    const m = await Match.findById(matchId).session(session).lean();
    if (!m || m.status !== 'live') return null;
    const i = m.innings - 1;
    const before = m.cards[i];
    const after = applyBall(before, delivery);
    const seq = m.currentSequence + 1;
    const legal = after.legalBalls > before.legalBalls;
    const ball = {
      matchId: m._id, innings: m.innings, seq,
      over: Math.floor(before.legalBalls / 6) + 1, ball: (before.legalBalls % 6) + 1,
      batsman: before.striker, bowler: bowlerFor(before.legalBalls), ...delivery,
      totalRuns: delivery.batterRuns + delivery.extras, isLegalDelivery: legal,
      dismissedPlayer: delivery.isWicket ? before.striker : null,
    };
    ball.score = { runs: after.runs, wickets: after.wickets, legalBalls: after.legalBalls };
    const inningsEnded = inningsOver(after, m.overs, m.target);
    const overComplete = inningsEnded || (legal && after.legalBalls % 6 === 0);
    const cards = [...m.cards];
    cards[i] = after;
    const set = { cards, currentSequence: seq, openOver: ball.over + 1 };
    if (inningsEnded) {
      if (m.innings === 1) Object.assign(set, { innings: 2, target: after.runs + 1, cards: [after, newInnings()], openOver: 1 });
      else set.status = 'completed';
    }
    await Match.updateOne({ _id: m._id }, { $set: set }, { session });
    await Ball.create([ball], { session });
    await OutboxEvent.create([{ matchId: m._id, type: 'ball', payload: { type: 'ball', ...ball, overComplete, inningsEnded } }], { session });
    return ball;
  });
}
