import test from "node:test";
import assert from "node:assert/strict";
import { compareCoordinateMoves, sliceRate, surfacePartials, surfaceSlice, surfaceValue } from "../assets/js/partial-derivatives.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/partial-derivatives-slices.js";

test("the two slice secants follow their own rates and step errors", () => {
  assert.equal(surfaceValue(1, 2), 11);
  assert.deepEqual(surfacePartials(1, 2), [4, 9]);
  for (const h of [-0.5, -0.01, 0.01, 0.5]) {
    assert.ok(Math.abs(sliceRate("x", 1, 2, h) - (4 + h)) < 1e-11);
    assert.ok(Math.abs(sliceRate("y", 1, 2, h) - (9 + 2 * h)) < 1e-11);
  }
  assert.equal(sliceRate("x", 1, 2, 0), null);
  assert.throws(() => surfaceSlice("other", 2), RangeError);
});

test("separate changes and a joint change differ by the mixed step", () => {
  assert.deepEqual(compareCoordinateMoves(1, 1, 0.5, 0.5), { xOnly: 1.75, yOnly: 3, joint: 5, interaction: 0.25 });
  assert.equal(compareCoordinateMoves(1, 1, 0.5, -0.5).interaction, -0.25);
  assert.equal(compareCoordinateMoves(1, 1, 0, -0.5).interaction, 0);
});

for (const [index, correct, wrong, invalid] of [
  [0,"4","9","four"],
  [1,"x","y","unknown"],
  [2,"9","8","9%"],
  [3,"y","zero","unknown"],
  [4,"-0.25","0.25","-25%"],
  [5,"rate","inverse","unknown"],
]) {
  test("grades partial derivative exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
