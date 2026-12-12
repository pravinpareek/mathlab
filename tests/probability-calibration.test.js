import test from "node:test";
import assert from "node:assert/strict";
import { binaryLosses, calibrationExample, evaluateProbabilities, expectedBinaryLosses } from "../assets/js/probability-calibration.js";
import { summarizeRanking, sweepThresholds } from "../assets/js/decision-thresholds.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/probability-calibration.js";

test("confidence changes proper scores without changing ranking", () => {
  const models = [0.5, 1, 1.5].map(calibrationExample);
  const [under, original, over] = models.map(model => evaluateProbabilities(model, 5));
  assert.deepEqual(original.bins.filter(bin => bin.count).map(bin => [bin.eventRate, bin.count]), [[0.2, 5], [0.5, 10], [0.8, 5]]);
  assert.ok(Math.abs(original.brier - 0.205) < 1e-12);
  assert.equal(under.brier, over.brier);
  assert.ok(original.logLoss < under.logLoss && under.logLoss < over.logLoss);
  const ranks = models.map(model => summarizeRanking(sweepThresholds(model.map(row => [row.probability, row.label]))));
  assert.deepEqual(ranks[0], ranks[1]);
  assert.deepEqual(ranks[1], ranks[2]);
  assert.equal(evaluateProbabilities(calibrationExample(0.4), 3).bins.filter(bin => bin.count).length, 1);
  assert.equal(evaluateProbabilities(calibrationExample(0.4), 10).bins.filter(bin => bin.count).length, 3);
});

test("endpoint losses and expected minima follow the binary formulas", () => {
  assert.deepEqual(binaryLosses(1, 1), { brier: 0, logLoss: 0 });
  assert.deepEqual(binaryLosses(1, 0), { brier: 1, logLoss: Infinity });
  assert.deepEqual(binaryLosses(0, 1), { brier: 1, logLoss: Infinity });
  assert.deepEqual(expectedBinaryLosses(0, 0), { brier: 0, logLoss: 0 });
  const minimum = expectedBinaryLosses(0.25, 0.25);
  assert.equal(minimum.brier, 0.1875);
  for (const p of [0, 0.1, 0.4, 0.75, 1]) {
    const score = expectedBinaryLosses(p, 0.25);
    assert.ok(score.logLoss > minimum.logLoss);
    assert.ok(Math.abs(score.brier - (minimum.brier + (p - 0.25) ** 2)) < 1e-12);
  }
  assert.equal(evaluateProbabilities([{ probability: 1, label: 0 }], 5).bins[4].count, 1);
  assert.throws(() => binaryLosses(1.01, 0), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0, "0.3", "0.6", "30%"],
  [1, "0.64", "0.04", "sixty four"],
  [2, "0.288", "1.386", "0.288%"],
  [3, "oneinf", "zeros", "unknown"],
  [4, "sameordering", "sameeverything", "unknown"],
  [5, "quarter", "zero", "unknown"],
]) {
  test("grades probability calibration exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
