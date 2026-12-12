import test from "node:test";
import assert from "node:assert/strict";
import { applyMatrix, matrixShape } from "../assets/js/matrix-maps.js";
import { transformPresets } from "../assets/js/matrix-diagram.js";
import { addVectors } from "../assets/js/vector-coordinates.js";
import { scaleVector } from "../assets/js/vector-combinations.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/matrices-linear-maps.js";

test("basis images select columns and weighted column sums agree with row products", () => {
  for (const { matrix } of Object.values(transformPresets)) {
    const first = applyMatrix(matrix, [1, 0]);
    const second = applyMatrix(matrix, [0, 1]);
    assert.deepEqual(first, matrix.map(row => row[0]));
    assert.deepEqual(second, matrix.map(row => row[1]));
    assert.deepEqual(applyMatrix(matrix, [2, -1]), addVectors(scaleVector(first, 2), scaleVector(second, -1)));
    assert.deepEqual(applyMatrix(matrix, [0, 0]), [0, 0]);
  }
  assert.deepEqual(applyMatrix(transformPresets.rotate.matrix, [-2, 3]), [-3, -2]);
  assert.deepEqual(applyMatrix(transformPresets.collapse.matrix, [2, -1]), [2, 0]);
});

test("rectangular maps preserve linear combinations and reject incompatible shapes", () => {
  const matrix = [[1, 0], [0, 1], [1, 1]];
  assert.deepEqual(matrixShape(matrix), [3, 2]);
  assert.deepEqual(applyMatrix(matrix, [2, -1]), [2, -1, 1]);
  assert.deepEqual(applyMatrix(matrix, [-4, 2]), scaleVector(applyMatrix(matrix, [2, -1]), -2));
  assert.deepEqual(applyMatrix(matrix, [3, 1]), addVectors(applyMatrix(matrix, [2, -1]), applyMatrix(matrix, [1, 2])));
  assert.throws(() => applyMatrix(matrix, [1]), RangeError);
  assert.throws(() => applyMatrix([], [1, 2]), RangeError);
  assert.throws(() => applyMatrix([[1, 2], [3]], [1, 2]), RangeError);
  assert.throws(() => applyMatrix([[1, NaN]], [1, 2]), RangeError);
});

test("matrix row products reproduce the worked applications", () => {
  assert.deepEqual(applyMatrix([[1, 3], [-1, 2]], [2, 1]), [5, 0]);
  assert.deepEqual(applyMatrix(transformPresets.rotate.matrix, [2, 1]), [-1, 2]);
  assert.deepEqual(applyMatrix([[2, 1], [1, 3]], [3, 2]), [8, 9]);
  assert.deepEqual(applyMatrix([[20, -5], [10, 30]], [2, -1]), [45, -10]);
});

for (const [index, correct, wrong, invalid] of [
  [0, "3", "2", "3%"], [1, "column", "row", "unknown"], [2, "2", "-1", "two"],
  [3, "turn", "clockwise", "unknown"], [4, "0", "4", "0%"], [5, "origin", "size", "unknown"],
]) {
  test("grades matrix map exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
