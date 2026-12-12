import test from "node:test";
import assert from "node:assert/strict";
import { dotProduct } from "../assets/js/vector-alignment.js";
import { scaleVector } from "../assets/js/vector-combinations.js";
import { addVectors, subtractVectors } from "../assets/js/vector-coordinates.js";
import { projectOnto } from "../assets/js/vector-projections.js";
import { lesson } from "../assets/js/content/projections-residuals.js";
import { gradeExercise } from "../assets/js/grading.js";

test("the projection and orthogonal residual reconstruct the target", () => {
  for (const [v, u, coefficient, projection, residual] of [
    [[3, 4], [1, 1], 3.5, [3.5, 3.5], [-0.5, 0.5]],
    [[4, 2], [1, 1], 3, [3, 3], [1, -1]],
    [[3, 4], [2, 0], 1.5, [3, 0], [0, 4]],
    [[6, 2], [1, 1], 4, [4, 4], [2, -2]],
    [[4, 0], [1, -1], 2, [2, -2], [2, 2]],
    [[1, 2, 3], [1, 0, 1], 2, [2, 0, 2], [-1, 2, 1]],
    [[1, -1], [1, 1], 0, [0, 0], [1, -1]],
    [[2, 2], [1, 1], 2, [2, 2], [0, 0]],
  ]) {
    assert.deepEqual(projectOnto(v, u), { coefficient, projection, residual });
    assert.deepEqual(addVectors(projection, residual), v);
    assert.equal(dotProduct(u, residual), 0);
  }
});

test("rescaling and reversal change the coefficient while preserving the projection", () => {
  const v = [3, 4];
  const split = projectOnto(v, [1, 1]);
  assert.deepEqual(projectOnto(v, [-1, -1]), { ...split, coefficient: -3.5 });
  assert.deepEqual(projectOnto(v, [2, 2]), { ...split, coefficient: 1.75 });
  assert.deepEqual(projectOnto([4, 3], [1e-200, 0]).projection, [4, 0]);
  assert.equal(projectOnto(v, [0, 0]), null);
  assert.throws(() => projectOnto(v, [1]), RangeError);
  assert.throws(() => projectOnto([NaN, 1], [1, 1]), RangeError);
});

test("any other point on the line has a positive squared error penalty", () => {
  const v = [2, 4];
  const u = [1, 1];
  const { coefficient, residual } = projectOnto(v, u);
  const minimum = dotProduct(residual, residual);
  assert.equal(coefficient, 3);
  assert.equal(minimum, 2);
  for (const [trial, expected] of [[1, 10], [2, 4], [3, 2], [4, 4], [-1, 34]]) {
    const error = subtractVectors(v, scaleVector(u, trial));
    const squared = dotProduct(error, error);
    assert.equal(squared, expected);
    assert.equal(squared, minimum + (coefficient - trial) ** 2 * dotProduct(u, u));
  }
});

for (const [index, correct, wrong, invalid] of [
  [0, "1.5", "3", "one and a half"], [1, "residual", "reverse", "unknown"], [2, "3", "6", "3%"],
  [3, "same", "flip", "unknown"], [4, "10", "2", "10%"], [5, "orthogonal", "l1", "unknown"],
]) {
  test("grades projection exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
