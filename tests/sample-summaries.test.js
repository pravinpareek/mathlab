import test from "node:test";
import assert from "node:assert/strict";
import { quantilePosition, sampleQuantile, sampleSummary } from "../assets/js/sample-summaries.js";
import { lesson } from "../assets/js/content/summaries-quantiles-outliers.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9);

test("quantiles sort observations, handle boundaries and interpolate without mutating data", () => {
  const original = [14, 2, 6, 10];
  assert.equal(sampleQuantile(original, 0), 2);
  assert.equal(sampleQuantile(original, 0.5), 8);
  assert.equal(sampleQuantile(original, 1), 14);
  assert.deepEqual(original, [14, 2, 6, 10]);
  assert.deepEqual(quantilePosition([10, 20, 30, 70], 0.75), { lower: 2, upper: 3, fraction: 0.25, value: 40 });
  assert.equal(sampleQuantile([42], 0.42), 42);
  assert.throws(() => sampleQuantile([], 0.5), RangeError);
  assert.throws(() => sampleQuantile([1, NaN], 0.5), RangeError);
  assert.throws(() => sampleQuantile([1, 2], 1.01), RangeError);
});

test("moving only the maximum shifts the mean and upper quantile but leaves the middle rank", () => {
  const base = [80, 85, 90, 95, 100, 105, 110, 115, 120];
  const low = sampleSummary([...base, 300]);
  const high = sampleSummary([...base, 600]);
  close(low.mean, 120);
  close(high.mean, 150);
  assert.equal(low.median, 102.5);
  assert.equal(high.median, 102.5);
  close(quantilePosition(low.ordered, 0.9).value, 138);
  close(quantilePosition(high.ordered, 0.9).value, 168);
});

test("fences use a strict boundary and handle zero IQR from ties", () => {
  const flagged = ({ ordered, lowFence, highFence }) => ordered.filter(value => value < lowFence || value > highFence);
  const slow = sampleSummary([60, 65, 68, 70, 74, 80, 84, 125]);
  assert.deepEqual([slow.q1, slow.q3, slow.iqr, slow.lowFence, slow.highFence], [67.25, 81, 13.75, 46.625, 101.625]);
  assert.deepEqual(flagged(slow), [125]);
  const edge = sampleSummary([90, 92, 92, 93, 95, 96, 96, 102]);
  assert.equal(edge.highFence, 102);
  assert.deepEqual(flagged(edge), []);
  const ties = sampleSummary([98, 100, 100, 100, 100, 100, 100, 101]);
  assert.equal(ties.iqr, 0);
  assert.deepEqual(flagged(ties), [98, 101]);
});

test("the applied examples match the stated ranks and summaries", () => {
  close(sampleQuantile([1, 2, 2, 3, 12], 0.9), 8.4);
  const orders = sampleSummary([2, 3, 3, 4, 5, 6, 14]);
  assert.equal(orders.highFence, 9.25);
  const returns = sampleSummary([-6, -1, 0, 1, 1]);
  close(returns.mean, -1);
  assert.equal(returns.median, 0);
  assert.equal(returns.lowFence, -4);
});

for (const [index, correct, wrong, invalid] of [
  [0, "120", "100", "120%"], [1, "8", "4", "eight"], [2, "40", "70", "40%"],
  [3, "12", "18", "12 seconds"], [4, "above", "both", "unknown"], [5, "p90", "median", "none"],
]) {
  test("grades sample summary exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
