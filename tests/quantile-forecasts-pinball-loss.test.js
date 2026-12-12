import test from "node:test";
import assert from "node:assert/strict";
import { pinballLoss, meanPinballLoss, minimizingQuantiles, asymmetricDecisionCost } from "../assets/js/quantile-forecast.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/quantile-forecasts-pinball-loss.js";

test("pinball loss weights positive and negative errors and normalizes the asymmetric cost", () => {
  assert.equal(pinballLoss(10, 5, 0.8), 4);
  assert.equal(pinballLoss(5, 9, 0.75), 1);
  assert.equal(pinballLoss(5, 5, 0.75), 0);
  for (const actual of [0, 2, 4, 5, 9]) {
    assert.ok(Math.abs(asymmetricDecisionCost(actual, 4, 4, 1) - 5 * pinballLoss(actual, 4, 0.8)) < 1e-12);
  }
});

test("sample pinball minima include every point in the flat quantile range", () => {
  const values = [4, 2, 6, 9, 4];
  assert.deepEqual(minimizingQuantiles(values, 0.5), { lower: 4, upper: 4 });
  assert.deepEqual(minimizingQuantiles(values, 0.6), { lower: 4, upper: 6 });
  assert.deepEqual(minimizingQuantiles(values, 0.8), { lower: 6, upper: 9 });
  const minimum = meanPinballLoss(values, 5, 0.6);
  assert.ok(Math.abs(minimum - 1) < 1e-12);
  assert.ok(Math.abs(meanPinballLoss(values, 4, 0.6) - minimum) < 1e-12);
  assert.ok(Math.abs(meanPinballLoss(values, 6, 0.6) - minimum) < 1e-12);
  assert.ok(meanPinballLoss(values, 3.9, 0.6) > minimum);
  assert.ok(meanPinballLoss(values, 6.1, 0.6) > minimum);
});

for (const [index, correct, wrong, invalid] of [
  [0,"4","1","four"],
  [1,"1","3","one"],
  [2,"75%","25%","75pp"],
  [3,"range","four","unknown"],
  [4,"median","mean","unknown"],
  [5,"bracket","equal","unknown"],
]) {
  test("grades quantile forecasts exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
