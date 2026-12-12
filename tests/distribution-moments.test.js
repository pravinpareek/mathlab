import test from "node:test";
import assert from "node:assert/strict";
import { distributionMoments } from "../assets/js/distribution-moments.js";
import { lesson } from "../assets/js/content/expectation-variance.js";
import { gradeExercise } from "../assets/js/grading.js";

const outcomes = pairs => pairs.map(([value, weight]) => ({ value, weight }));

test("the expected payoff uses probability weights and centered variance", () => {
  const payoff = outcomes([[-20, 3], [40, 1]]);
  assert.deepEqual(distributionMoments(payoff), { mean: -5, variance: 675, standardDeviation: Math.sqrt(675) });
  assert.deepEqual(distributionMoments(outcomes([[-20, 75], [40, 25]])), distributionMoments(payoff));
  assert.deepEqual(distributionMoments(outcomes([[-20, 100], [40, 0]])), { mean: -20, variance: 0, standardDeviation: 0 });
});

test("shifting, scaling, reflection, and a zero scale produce the expected moments", () => {
  const starting = outcomes([[-10, 1], [10, 1]]);
  for (let a = -3; a <= 3; a++) {
    for (const b of [-20, 0, 20]) {
      const transformed = starting.map(({ value, weight }) => ({ value: a * value + b, weight }));
      assert.deepEqual(distributionMoments(transformed), { mean: b, variance: a ** 2 * 100, standardDeviation: Math.abs(a) * 10 });
    }
  }
});

test("centered variance preserves small spreads around large means", () => {
  const high = 1e12;
  assert.equal(distributionMoments(outcomes([[high - 1, 1], [high + 1, 1]])).variance, 1);
  assert.throws(() => distributionMoments([]), RangeError);
  assert.throws(() => distributionMoments(outcomes([[1, 0]])), RangeError);
  assert.throws(() => distributionMoments(outcomes([[1, -1]])), RangeError);
});

test("the worked examples have the stated means and spreads", () => {
  const review = distributionMoments(outcomes([[0, 6], [2, 3], [8, 1]]));
  assert.equal(review.mean, 1.4);
  assert.ok(Math.abs(review.variance - 5.64) < 1e-12);
  const latency = distributionMoments(outcomes([[60, 3], [140, 1]]));
  assert.equal(latency.mean, 80);
  assert.equal(latency.variance, 1200);
  assert.equal(distributionMoments(outcomes([[70, 3], [150, 1]])).variance, 1200);
  assert.equal(distributionMoments(outcomes([[0, 1], [40, 1]])).variance, 400);
  assert.equal(distributionMoments(outcomes([[20, 1]])).variance, 0);
  assert.equal(distributionMoments(outcomes([[-100, 1], [100, 3]])).variance, 7500);
});

for (const [index, correct, wrong, invalid] of [
  [0, "−5", "10", "loss"], [1, "25", "5", "25%"], [2, "12", "144", "twelve"],
  [3, "25", "13", "three"], [4, "36", "12", "36%"], [5, "same-center", "same-all", "whatever"],
]) {
  test("grades moments exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
