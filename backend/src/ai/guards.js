const numbers = (s) => s.match(/\d+(\.\d+)?/g) ?? [];
export const grounded = (answer, facts) => {
  const allowed = new Set(numbers(JSON.stringify(facts)));
  return numbers(answer).every((n) => allowed.has(n));
};
export const unsupported = (q) => /who.*win|predict|will\b|career|average|history|last season/i.test(q);
export const validCommentary = (text, ball) => text.length <= 220 && (ball.isWicket || !/\b(wicket|bowled|caught|lbw|dismissed)\b/i.test(text));
