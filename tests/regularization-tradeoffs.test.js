import test from "node:test";
import assert from "node:assert/strict";
import { scaledRidgeFit, softThreshold } from "../assets/js/regularization-tradeoffs.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/regularization-tradeoffs.js";

test("the soft threshold is sign symmetric and minimizes the absolute-penalty objective", () => {
  for (const a of [-5, -2, 0, 2, 5]) {
    for (const strength of [0, 1, 2, 5, 6]) {
      const w = softThreshold(a, strength);
      const objective = w => (w - a) ** 2 / 2 + strength * Math.abs(w);
      assert.equal(Math.abs(w), Math.max(0, Math.abs(a) - strength));
      assert.ok(objective(w) <= objective(w - 0.001));
      assert.ok(objective(w) <= objective(w + 0.001));
    }
  }
  assert.equal(softThreshold(-2, 2), 0);
});

test("feature scale changes the fixed penalty and adjustment restores the same predictions", () => {
  for (const scale of [0.25, 0.5, 1, 2, 4]) {
    const same = scaledRidgeFit(4, scale, 1, true);
    const fixed = scaledRidgeFit(4, scale, 1);
    assert.equal(same.prediction, 2);
    assert.equal(same.coefficient, 2 / scale);
    assert.equal(same.effectiveStrength, 1);
    assert.ok(Math.abs(fixed.prediction - 4 / (1 + 1 / scale ** 2)) < 1e-12);
  }
  assert.equal(scaledRidgeFit(4, 2, 1).prediction, 3.2);
});

for (const [index, correct, wrong, invalid] of [
  [0,"-3","-7","negative three"],
  [1,"zero","one","unknown"],
  [2,"2","4","two"],
  [3,"three","strength","unknown"],
  [4,"18","6","eighteen"],
  [5,"split","certain","unknown"],
]) {
  test("grades regularization trade-offs exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
