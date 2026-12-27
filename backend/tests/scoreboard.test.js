import { test, expect } from 'vitest';
import { applyBall, newInnings } from '../src/services/scoreboard.service.js';
const d = (o) => ({ batterRuns: 0, extras: 0, extraType: null, isWicket: false, ...o });
test('wide adds a run but no ball', () => {
  const s = applyBall(newInnings(), d({ extras: 1, extraType: 'wide' }));
  expect([s.runs, s.legalBalls, s.batters[0].balls]).toEqual([1, 0, 0]);
});
test('leg bye is legal, rotates strike and is not charged to the bowler', () => {
  const s = applyBall(newInnings(), d({ extras: 1, extraType: 'legbye' }));
  expect([s.legalBalls, s.striker, s.bowlers[0].runs]).toEqual([1, 1, 0]);
});
test('wicket on the last ball of an over', () => {
  let s = newInnings();
  for (let i = 0; i < 5; i++) s = applyBall(s, d({}));
  s = applyBall(s, d({ isWicket: true }));
  expect([s.wickets, s.striker, s.nonStriker]).toEqual([1, 1, 2]);
});
