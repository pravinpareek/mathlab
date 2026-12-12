import test from "node:test";
import assert from "node:assert/strict";
import { descentTrace, quadraticLoss, quadraticStepChange } from "../assets/js/gradient-descent.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/gradient-descent-step-size.js";

test("quadratic descent separates six step sizes including both boundaries", () => {
  for (const [eta, expected] of [
    [0, [1, 1, 1, 1]], [0.25, [1, 0.5, 0.25, 0.125]], [0.5, [1, 0, 0, 0]],
    [0.75, [1, -0.5, 0.25, -0.125]], [1, [1, -1, 1, -1]], [1.25, [1, -1.5, 2.25, -3.375]],
  ]) assert.deepEqual(descentTrace(1, 2, eta, 3), expected);
  assert.ok(descentTrace(0, 4, 1.25, 3).every(error => error === 0));
  assert.equal(descentTrace(1, 4, 0.25, 1).at(-1), 0);
});

test("the exact loss change equals the direct difference on both sides of the optimum", () => {
  for (const a of [1, 2, 4]) {
    for (const error of [-2, 0, 1]) {
      for (const eta of [0, 0.125, 0.25, 0.5, 0.75, 1, 1.25]) {
        const expected = quadraticLoss(descentTrace(error, a, eta, 1)[1], a) - quadraticLoss(error, a);
        assert.ok(quadraticStepChange(error, a, eta).change === expected);
      }
    }
  }
  assert.deepEqual(quadraticStepChange(1, 2, 0.75), { linear: -3, curvatureCost: 2.25, change: -0.75 });
});

for (const [index, correct, wrong, invalid] of [
  [0,"2.5","1.5","2.5%"],
  [1,"-0.5","0.5","minus half"],
  [2,"constant","zero","unknown"],
  [3,"-0.75","-3","0.75%"],
  [4,"stable","boundary","unknown"],
  [5,"curvature","sign","unknown"],
]) {
  test("grades gradient descent exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
