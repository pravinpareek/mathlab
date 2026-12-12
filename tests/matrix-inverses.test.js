import test from "node:test";
import assert from "node:assert/strict";
import { determinant2, diagonalCondition2, inverse2 } from "../assets/js/matrix-inverses.js";
import { applyMatrix } from "../assets/js/matrix-maps.js";
import { multiplyMatrices } from "../assets/js/matrix-composition.js";
import { vectorDistance, vectorNorm } from "../assets/js/vector-distances.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/determinants-inverses-conditioning.js";

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, String(actual));

test("determinant records orientation, collapse, and area preserved by shear", () => {
  assert.equal(determinant2([[2, 3], [1, 1]]), -1);
  assert.equal(determinant2([[2, 1], [0, 1]]), 2);
  assert.equal(determinant2([[2, -2], [0, 1]]), 2);
  assert.equal(determinant2([[2, 1], [0, -1]]), -2);
  assert.equal(determinant2([[1, 2], [2, 4]]), 0);
  assert.equal(inverse2([[1, 2], [2, 4]]), null);
  assert.throws(() => determinant2([[1, 2, 3], [1, 0, 0]]), RangeError);
});

test("both inverse products are identity and the worked recoveries satisfy the original maps", () => {
  const a = [[2, 1], [1, 2]];
  const inverse = inverse2(a);
  const identity = [[1, 0], [0, 1]];
  assert.deepEqual(multiplyMatrices(a, inverse), identity);
  assert.deepEqual(multiplyMatrices(inverse, a), identity);
  applyMatrix(inverse, [7, 8]).forEach((value, i) => near(value, [2, 3][i]));
  applyMatrix(inverse2([[2, 1], [1, 3]]), [8, 9]).forEach((value, i) => near(value, [3, 2][i]));
});

test("same determinant allows different conditioning and the error bound holds", () => {
  const a = [[1, 0], [0, 0.01]];
  const b = [[0.1, 0], [0, 0.1]];
  near(determinant2(a), determinant2(b));
  assert.equal(diagonalCondition2(a), 100);
  assert.equal(diagonalCondition2(b), 1);
  assert.equal(diagonalCondition2([[-2, 0], [0, 1]]), 2);
  assert.equal(diagonalCondition2([[1, 0], [0, 0]]), Infinity);
  assert.throws(() => diagonalCondition2([[1, 1], [0, 1]]), RangeError);
  const truth = [1, 1];
  for (const [matrix, expected] of [[a, 2], [b, 1.1]]) {
    const output = applyMatrix(matrix, truth);
    const measured = [output[0], output[1] + 0.01];
    const recovered = applyMatrix(inverse2(matrix), measured);
    near(recovered[1], expected);
    const dataError = vectorDistance(output, measured) / vectorNorm(output);
    const solutionError = vectorDistance(truth, recovered) / vectorNorm(truth);
    assert.ok(solutionError <= diagonalCondition2(matrix) * dataError + 1e-12);
  }
});

for (const [index, correct, wrong, invalid] of [
  [0, "-1", "1", "-1%"], [1, "collapse", "area", "unknown"], [2, "2", "6", "two"],
  [3, "a", "tie", "unknown"], [4, "2", "0.02", "2%"], [5, "bound", "always", "unknown"],
]) {
  test("grades determinant and conditioning exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
