import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const S = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("the mean and the median of a small set", () => {
  close(S.mean([2, 4, 6]), 4, 1e-12, "the mean");
  close(S.median([3, 1, 2]), 2, 1e-12, "the middle of three");
  close(S.median([4, 1, 3, 2]), 2.5, 1e-12, "the average of the middle two");
  close(S.median([5]), 5, 1e-12, "a single reading");
});

test("the mode, including a tie and no mode at all", () => {
  assert.deepEqual(S.mode([1, 2, 2, 3]).modes, [2]);
  assert.equal(S.mode([1, 2, 2, 3]).frequency, 2);
  assert.deepEqual(S.mode([1, 1, 2, 2, 3]).modes, [1, 2], "a tie reports both");
  assert.equal(S.mode([1, 2, 3]).noMode, true, "all different means no mode");
});

test("the range and the quartiles by the halves method", () => {
  close(S.range([7, 2, 9]), 7, 1e-12, "largest minus smallest");
  const q = S.quartiles([1, 2, 3, 4, 5, 6, 7, 8]);
  close(q.q1, 2.5, 1e-12, "lower half median");
  close(q.q2, 4.5, 1e-12, "the median");
  close(q.q3, 6.5, 1e-12, "upper half median");
  close(q.iqr, 4, 1e-12, "the interquartile range");
  const odd = S.quartiles([1, 2, 3, 4, 5, 6, 7]);
  close(odd.q2, 4, 1e-12, "the middle of an odd count");
  const three = S.quartiles([1, 2, 3]);
  close(three.q1, 1, 1e-12, "with three values the halves are the ends");
  close(three.q3, 3, 1e-12, "and the median is left out of both halves");
  assert.throws(() => S.quartiles([5]), /قيمتين/);
});

test("the variance and the standard deviation, sample and population", () => {
  const sample = S.variance([2, 4, 4, 4, 5, 5, 7, 9]);
  close(sample, 32 / 7, 1e-12, "sample variance divides by n-1");
  close(S.variance([2, 4, 4, 4, 5, 5, 7, 9], false), 4, 1e-12, "population variance divides by n");
  close(S.standardDeviation([2, 4, 4, 4, 5, 5, 7, 9], false), 2, 1e-12, "the population standard deviation");
  assert.throws(() => S.variance([5]), /قيمتين/);
});

test("a z score says how far a value sits from the mean", () => {
  const data = [2, 4, 4, 4, 5, 5, 7, 9];
  close(S.zScore(9, data), (9 - 5) / S.standardDeviation(data), 1e-12, "the top reading");
  close(S.zScore(5, data), 0, 1e-12, "a reading at the mean");
  assert.throws(() => S.zScore(1, [3, 3, 3]), /صفر/);
});

test("outliers outside 1.5 times the interquartile range", () => {
  const r = S.outliers([1, 2, 3, 4, 5, 6, 7, 8, 100]);
  assert.deepEqual(r.values, [100], "the far value is the only outlier");
  assert.ok(r.high < 100 && r.low < 1, "and the fences sit where they should");
  assert.deepEqual(S.outliers([1, 2, 3, 4]).values, [], "a tidy set has none");
});

test("the correlation and the least squares line", () => {
  close(S.correlation([1, 2, 3, 4], [2, 4, 6, 8]), 1, 1e-12, "a perfect straight line");
  close(S.correlation([1, 2, 3, 4], [8, 6, 4, 2]), -1, 1e-12, "a perfect falling line");
  const line = S.regression([1, 2, 3, 4], [3, 5, 7, 9]);
  close(line.slope, 2, 1e-12, "the slope");
  close(line.intercept, 1, 1e-12, "the intercept");
  close(S.predict(line, 5), 11, 1e-12, "the prediction");
  assert.throws(() => S.correlation([1, 1], [2, 3]), /مفيش تغير/);
  assert.throws(() => S.regression([1, 1], [2, 3]), /زي بعضها/);
});

test("the summary the page shows for one set of readings", () => {
  const s = S.summary([2, 4, 4, 5, 9]);
  assert.equal(s.count, 5);
  close(s.mean, 4.8, 1e-12, "the mean");
  close(s.median, 4, 1e-12, "the median");
  assert.deepEqual(s.mode.modes, [4]);
  close(s.range, 7, 1e-12, "the range");
  assert.ok(s.sd > 0);
  assert.ok(s.quartiles);
  const single = S.summary([7]);
  assert.equal(single.sd, null, "one reading has no spread");
  assert.equal(single.quartiles, null, "and no quartiles");
});

test("nonsense input is refused, not guessed", () => {
  assert.throws(() => S.mean([]), /قيم واحدة/);
  assert.throws(() => S.mean([1, "abc"]), /مش رقم/);
  assert.throws(() => S.correlation([1, 2, 3], [1, 2]), /يساوي/);
});