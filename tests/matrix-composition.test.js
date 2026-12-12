import test from "node:test";
import assert from "node:assert/strict";
import { applyMatrix, matrixShape } from "../assets/js/matrix-maps.js";
import { multiplyMatrices } from "../assets/js/matrix-composition.js";
import { transformPresets } from "../assets/js/matrix-diagram.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/matrix-multiplication-composition.js";

test("both orders agree with their sequential pipelines and can give different results", () => {
  const a = transformPresets.shear.matrix;
  const b = transformPresets.rotate.matrix;
  const vector = [2, 1];
  assert.deepEqual(multiplyMatrices(b, a), [[0, -1], [1, 1]]);
  assert.deepEqual(multiplyMatrices(a, b), [[1, -1], [1, 0]]);
  assert.deepEqual(applyMatrix(multiplyMatrices(b, a), vector), applyMatrix(b, applyMatrix(a, vector)));
  assert.deepEqual(applyMatrix(multiplyMatrices(b, a), vector), [-1, 3]);
  assert.deepEqual(applyMatrix(multiplyMatrices(a, b), vector), [1, 2]);
});

test("rectangular products have the outer dimensions and preserve compatible groupings", () => {
  const a = [[1, 0], [0, 1], [1, 1]];
  const b = [[1, 2, -1]];
  const c = [[2], [0], [-3], [1]];
  assert.deepEqual(multiplyMatrices(b, a), [[0, 1]]);
  assert.deepEqual(matrixShape(multiplyMatrices(b, a)), [1, 2]);
  assert.deepEqual(multiplyMatrices(multiplyMatrices(c, b), a), multiplyMatrices(c, multiplyMatrices(b, a)));
  assert.throws(() => multiplyMatrices(a, b), RangeError);
  assert.throws(() => multiplyMatrices(b, [[1], [0, 1], [1]]), RangeError);
});

test("entry and application products use paired rows and columns", () => {
  assert.deepEqual(multiplyMatrices([[5, 2]], [[2, 1], [1, 3]]), [[12, 11]]);
  assert.deepEqual(multiplyMatrices([[1, 1], [1, -1]], [[20, -5], [10, 30]]), [[30, 25], [10, -35]]);
  assert.deepEqual(multiplyMatrices([[2, -1, 3]], [[4], [5], [-2]]), [[-3]]);
});

for (const [index, correct, wrong, invalid] of [
  [0, "ba", "ab", "unknown"], [1, "4", "3", "four"], [2, "-3", "9", "-3%"],
  [3, "ba", "both", "unknown"], [4, "3", "2", "3%"], [5, "grouped", "reversed", "unknown"],
]) {
  test("grades composition exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
