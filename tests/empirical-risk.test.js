import test from "node:test";
import assert from "node:assert/strict";
import { constantMinimizers, meanLoss, outcomes, pointLoss, probabilities, trainingOutcomes } from "../assets/js/empirical-risk.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/empirical-risk.js";

test("risk averages use the requested loss and sampling weights", () => {
  const sample = trainingOutcomes.slice(0, 4);
  assert.equal(pointLoss(8, 4, "absolute"), 4);
  assert.equal(pointLoss(8, 4, "squared"), 16);
  assert.equal(meanLoss(4.5, sample, "squared"), 12.75);
  assert.ok(Math.abs(meanLoss(4.5, outcomes, "squared", probabilities) - 15.25) < 1e-12);
  const center = 2.2;
  assert.ok(Math.abs(meanLoss(center, outcomes, "squared", probabilities) - 9.96) < 1e-12);
  assert.throws(() => meanLoss(0, [2], "absolute", [0]), RangeError);
});

test("the constant minima respond to the loss and handle equal middle mass", () => {
  assert.deepEqual(constantMinimizers(trainingOutcomes.slice(0, 4), "squared"), [4.5, 4.5]);
  assert.deepEqual(constantMinimizers(outcomes, "absolute", probabilities), [0, 0]);
  assert.deepEqual(constantMinimizers([0, 4, 10, 10], "absolute"), [4, 10]);
  assert.deepEqual(constantMinimizers([0, 4, 10], "absolute", [1, 0, 1]), [0, 10]);
  assert.deepEqual(constantMinimizers(trainingOutcomes, "squared"), [2.2, 2.2]);
  for (const value of [4, 7, 10]) assert.equal(meanLoss(value, [0, 4, 10, 10], "absolute"), 4);
});

for (const [index, correct, wrong, invalid] of [
  [0, "16", "4", "sixteen"],
  [1, "4", "6", "4%"],
  [2, "4", "12", "four"],
  [3, "mean", "median", "unknown"],
  [4, "range", "middle", "unknown"],
  [5, "holdout", "reuse", "unknown"],
]) {
  test("grades empirical risk exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
