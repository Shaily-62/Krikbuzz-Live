import mongoose from 'mongoose';
import { Ball } from '../models/Ball.model.js';
import { Match } from '../models/Match.model.js';
import { Prediction } from '../models/Prediction.model.js';
import { ApiError } from '../middleware/error.js';
import { pointsFor } from './prediction.rules.js';

// Writing the Match makes this conflict with a concurrent ball commit, so late entries lose.
export const predict = (matchId, userId, { innings, over, bucket }) => mongoose.connection.transaction(async (session) => {
  const open = await Match.updateOne(
    { _id: matchId, status: { $ne: 'completed' }, innings, openOver: over, overs: { $gte: over } },
    { $inc: { predictionCount: 1 } }, { session });
  if (!open.modifiedCount) throw new ApiError(409, 'OVER_LOCKED', 'That over is not open for predictions');
  await Prediction.create([{ matchId, userId, innings, over, bucket }], { session });
});

export async function scoreOver(matchId, innings, over, inningsEnded) {
  const [sum] = await Ball.aggregate([{ $match: { matchId, innings, over } }, { $group: { _id: null, runs: { $sum: '$totalRuns' } } }]);
  const runs = sum?.runs ?? 0;
  for (const p of await Prediction.find({ matchId, innings, over, status: 'pending' })) {
    await Prediction.updateOne({ _id: p._id, status: 'pending' }, { status: 'scored', actualRuns: runs, pointsAwarded: pointsFor(p.bucket, runs) });
  }
  if (inningsEnded) await Prediction.updateMany({ matchId, innings, over: { $gt: over }, status: 'pending' }, { status: 'void', pointsAwarded: 0 });
}

export async function leaderboard(matchId) {
  const rows = await Prediction.aggregate([
    { $match: { matchId: new mongoose.Types.ObjectId(matchId), status: 'scored' } },
    { $group: { _id: '$userId', points: { $sum: '$pointsAwarded' }, correct: { $sum: { $cond: [{ $eq: ['$pointsAwarded', 10] }, 1, 0] } }, total: { $sum: 1 }, first: { $min: '$createdAt' } } },
    { $sort: { points: -1, correct: -1, total: 1, first: 1, _id: 1 } },
    { $limit: 50 },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
  ]);
  return rows.map((r, i) => ({ rank: i + 1, name: r.user[0]?.name ?? 'Fan', points: r.points, correct: r.correct, total: r.total }));
}
