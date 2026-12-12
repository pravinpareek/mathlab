import test from "node:test";
import assert from "node:assert/strict";
import { sigmoid, binaryLogLoss, binaryLogitGradient } from "../assets/js/logistic-regression.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/logistic-regression-cross-entropy.js";

test("sigmoid gives the correct odds and stable log loss at extremes", () => {
  assert.equal(sigmoid(0), 0.5);
  assert.ok(Math.abs(sigmoid(Math.log(3)) - 0.75) < 1e-15);
  assert.ok(Math.abs(sigmoid(-Math.log(3)) - 0.25) < 1e-15);
  assert.equal(binaryLogLoss(1000, 0), 1000);
  assert.equal(binaryLogLoss(-1000, 1), 1000);
  assert.equal(binaryLogLoss(1000, 1), 0);
  assert.equal(binaryLogLoss(-1000, 0), 0);
  assert.ok(binaryLogitGradient(50, 1) < 0);
});

test("score gradients agree with probability residuals and finite differences", () => {
  for (const z of [-6, -1, 0, Math.log(3), 6]) {
    for (const y of [0, 1]) {
      const h = 1e-5;
      const finiteDifference = (binaryLogLoss(z + h, y) - binaryLogLoss(z - h, y)) / (2 * h);
      assert.ok(Math.abs(binaryLogitGradient(z, y) - (sigmoid(z) - y)) < 1e-15);
      assert.ok(Math.abs(binaryLogitGradient(z, y) - finiteDifference) < 1e-9);
    }
  }
});

for (const [index, correct, wrong, invalid] of [
  [0,"0.75","3","75%"],
  [1,"b-higher","same","unknown"],
  [2,"-0.75","0.75","minus three quarters"],
  [3,"0.5","-0.5","50%"],
  [4,"constant","half","unknown"],
  [5,"finite","zero","unknown"],
]) {
  test("grades logistic regression exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
