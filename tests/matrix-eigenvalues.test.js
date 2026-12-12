import test from "node:test";
import assert from "node:assert/strict";
import { applyMatrix } from "../assets/js/matrix-maps.js";
import { evolveTwoModes, realEigenvalues2 } from "../assets/js/matrix-eigenvalues.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/eigenvectors-eigenvalues.js";

test("real roots and eigendirections include repeated, negative, zero, and absent roots", () => {
  assert.deepEqual(realEigenvalues2([[2, 1], [1, 2]]), [3, 1]);
  assert.deepEqual(applyMatrix([[2, 1], [1, 2]], [1, -1]), [1, -1]);
  assert.deepEqual(realEigenvalues2([[1, 1], [0, 1]]), [1, 1]);
  assert.deepEqual(realEigenvalues2([[0, 1], [1, 0]]), [1, -1]);
  assert.deepEqual(realEigenvalues2([[2, 0], [0, 0]]), [2, 0]);
  assert.deepEqual(realEigenvalues2([[0, -1], [1, 0]]), []);
  assert.throws(() => realEigenvalues2([[1]]), RangeError);
});

test("modal powers match repeated multiplication and preserve a missing leading mode", () => {
  const mixer = [[0.75, 0.25], [0.25, 0.75]];
  let expected = [4, 2];
  for (let k = 0; k <= 6; k++) {
    const state = evolveTwoModes([1, 1], [1, -1], [3, 1], [1, 0.5], k);
    assert.deepEqual(state.vector, expected);
    expected = applyMatrix(mixer, expected);
  }
  assert.deepEqual(evolveTwoModes([1, 1], [1, -1], [0, 8], [1.25, -0.5], 3), { coefficients: [0, -1], vector: [-1, 1] });
  assert.throws(() => evolveTwoModes([1, 1], [1, -1], [0, 1], [1, -1], -1), RangeError);
});

for (const [index, correct, wrong, invalid] of [[0,"-3","3","-3%"],[1,"zero","none","unknown"],[2,"3","2","three"],[3,"singular","original","unknown"],[4,"-1","1","-1%"],[5,"zero","grow","unknown"]]) {
  test("grades eigenvalue exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
