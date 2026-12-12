import test from "node:test";
import assert from "node:assert/strict";
import { centerRows, covarianceMatrix, varianceOfCombination } from "../assets/js/covariance.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/covariance-matrices.js";

test("pairing moves covariance independently of the marginal spread", () => {
  const x = [-2, -1, 0, 1, 2];
  const rows = y => x.map((value, i) => [value, y[i]]);
  assert.deepEqual(covarianceMatrix(rows(x)), [[2.5, 2.5], [2.5, 2.5]]);
  assert.deepEqual(covarianceMatrix(rows(x.map(value => 7 - value))), [[2.5, -2.5], [-2.5, 2.5]]);
  assert.deepEqual(covarianceMatrix(rows([-1, 2, 0, -2, 1])), [[2.5, 0], [0, 2.5]]);
  assert.deepEqual(covarianceMatrix(rows(x), false), [[2, 2], [2, 2]]);
  assert.deepEqual(covarianceMatrix(rows(x.map(() => 3))), [[2.5, 0], [0, 0]]);
  assert.deepEqual(centerRows([[2, 3], [4, 5]]), { means: [3, 4], centered: [[-1, -1], [1, 1]] });
  assert.throws(() => covarianceMatrix([[1, 2]]), RangeError);
});

test("combination variance matches the variance computed from the resulting values", () => {
  const data = [[-1, 1], [-1, 1], [1, -1], [1, -1]];
  for (const weights of [[0.5, 0.5], [2, -1], [-1, 2]]) {
    const values = data.map(([x, y]) => [weights[0] * x + weights[1] * y]);
    assert.equal(varianceOfCombination(covarianceMatrix(data, false), weights), covarianceMatrix(values, false)[0][0]);
  }
  assert.equal(varianceOfCombination([[4, 3], [3, 9]], [0.5, 0.5]), 4.75);
  assert.equal(varianceOfCombination([[4, -2], [-2, 9]], [1, 1]), 9);
});

for (const [index, correct, wrong, invalid] of [[0,"2","4","two"],[1,"same","up","unknown"],[2,"-3","3","-3%"],[3,"cancel","independent","unknown"],[4,"4.75","3.25","4.75%"],[5,"undefined","zero","unknown"]]) {
  test("grades covariance exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
