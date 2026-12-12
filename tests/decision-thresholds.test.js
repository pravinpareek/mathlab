import test from "node:test";
import assert from "node:assert/strict";
import { summarizeRanking, sweepThresholds, thresholdCosts, thresholdExamples } from "../assets/js/decision-thresholds.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/decision-thresholds.js";

test("the grouped sweep preserves ties, endpoints, and ranking summaries", () => {
  const points = sweepThresholds(thresholdExamples);
  assert.deepEqual(points.map(p => p.flagged), [0, 1, 3, 4, 5, 7, 9, 11]);
  assert.equal(points[0].precision, null);
  assert.deepEqual([points[2].tp, points[2].fp, points[2].recall, points[2].precision], [2, 1, 0.5, 2 / 3]);
  assert.equal(points.at(-1).falsePositiveRate, 1);
  const ranking = summarizeRanking(points);
  assert.ok(Math.abs(ranking.rocArea - 0.75) < 1e-12);
  assert.ok(Math.abs(ranking.averagePrecision - 61 / 90) < 1e-12);
  assert.deepEqual(summarizeRanking(sweepThresholds([[0.4, 0]])), { rocArea: null, averagePrecision: null });
  assert.deepEqual(summarizeRanking(sweepThresholds([[0.4, 1]])), { rocArea: null, averagePrecision: 1 });
});

test("capacity filters thresholds and equal costs favor less review", () => {
  const points = sweepThresholds(thresholdExamples);
  for (const [capacity, penalty, threshold, cost] of [
    [5, 4, 0.65, 6], [4, 4, 0.85, 9], [9, 4, 0.45, 5], [5, 1, 0.95, 3], [0, 4, Infinity, 16],
  ]) {
    const result = thresholdCosts(points, capacity, penalty);
    assert.equal(result.best.threshold, threshold);
    assert.equal(result.best.cost, cost);
    assert.ok(result.best.flagged <= capacity);
  }
});

for (const [index, correct, wrong, invalid] of [
  [0, "0.15", "0.3", "fifteen"],
  [1, "0.75", "0.875", "75%"],
  [2, "13", "5", "thirteen"],
  [3, "both", "one", "unknown"],
  [4, "b", "a", "unknown"],
  [5, "pr", "roc", "unknown"],
]) {
  test("grades decision thresholds exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
