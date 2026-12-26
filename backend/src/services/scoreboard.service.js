// Pure cricket rules: no database, no randomness.
export const newInnings = () => ({
  runs: 0, wickets: 0, legalBalls: 0, extras: 0, striker: 0, nonStriker: 1, nextBatter: 2,
  batters: Array.from({ length: 11 }, () => ({ runs: 0, balls: 0, fours: 0, sixes: 0, out: false })),
  bowlers: Array.from({ length: 5 }, () => ({ legalBalls: 0, runs: 0, wickets: 0 })),
});
export const bowlerFor = (legalBalls) => Math.floor(legalBalls / 6) % 5;

export function applyBall(state, d) {
  const s = structuredClone(state);
  const legal = d.extraType !== 'wide' && d.extraType !== 'noball';
  const total = d.batterRuns + d.extras;
  const batter = s.batters[s.striker];
  const bowler = s.bowlers[bowlerFor(s.legalBalls)];
  s.runs += total;
  s.extras += d.extras;
  batter.runs += d.batterRuns;
  if (d.extraType !== 'wide') batter.balls += 1;
  if (d.batterRuns === 4) batter.fours += 1;
  if (d.batterRuns === 6) batter.sixes += 1;
  bowler.runs += d.extraType === 'bye' || d.extraType === 'legbye' ? 0 : total;

  const ran = d.batterRuns
    + (d.extraType === 'bye' || d.extraType === 'legbye' ? d.extras : 0)
    + (d.extraType === 'wide' ? d.extras - 1 : 0);
  if (ran % 2) [s.striker, s.nonStriker] = [s.nonStriker, s.striker];

  if (d.isWicket) { // simulator: bowled, caught or lbw off a legal ball
    batter.out = true;
    bowler.wickets += 1;
    s.wickets += 1;
    if (s.nextBatter < 11) s.striker = s.nextBatter++;
  }
  if (legal) {
    s.legalBalls += 1;
    bowler.legalBalls += 1;
    if (s.legalBalls % 6 === 0) [s.striker, s.nonStriker] = [s.nonStriker, s.striker];
  }
  return s;
}
export const inningsOver = (s, overs, target) =>
  s.wickets >= 10 || s.legalBalls >= overs * 6 || (target != null && s.runs >= target);

export function randomDelivery(rand = Math.random) {
  const base = { batterRuns: 0, extras: 0, extraType: null, isWicket: false, wicketType: null };
  const r = rand();
  if (r < 0.04) return { ...base, extras: 1, extraType: 'wide' };
  if (r < 0.06) return { ...base, extras: 1, extraType: 'noball', batterRuns: rand() < 0.5 ? 1 : 0 };
  if (r < 0.08) return { ...base, extras: 1, extraType: rand() < 0.5 ? 'bye' : 'legbye' };
  if (r < 0.13) return { ...base, isWicket: true, wicketType: ['bowled', 'caught', 'lbw'][Math.floor(rand() * 3)] };
  return { ...base, batterRuns: [0, 0, 0, 1, 1, 1, 1, 2, 2, 3, 4, 4, 6][Math.floor(rand() * 13)] };
}
