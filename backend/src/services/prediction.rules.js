export const BUCKETS = ['0-5', '6-10', '11+'];
export const bucketOf = (runs) => BUCKETS[runs <= 5 ? 0 : runs <= 10 ? 1 : 2];
export const pointsFor = (guess, runs) => [10, 3, 0][Math.abs(BUCKETS.indexOf(guess) - BUCKETS.indexOf(bucketOf(runs)))];
