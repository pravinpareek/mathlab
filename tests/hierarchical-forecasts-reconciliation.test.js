import test from "node:test";
import assert from "node:assert/strict";
import { bottomUp, topDown, reconcileForecasts } from "../assets/js/hierarchical-forecasts.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/hierarchical-forecasts-reconciliation.js";

test("bottom-up and top-down preserve different inputs and produce coherent forecasts", () => {
  assert.deepEqual(bottomUp(50, 40), [90, 50, 40]);
  assert.deepEqual(topDown(120, 0.6), [120, 72, 48]);
  assert.deepEqual(topDown(100, 1), [100, 100, 0]);
  assert.deepEqual(topDown(100, 0), [100, 0, 100]);
});

test("weighted reconciliation satisfies the constraint and uniform scaling preserves the solution", () => {
  const base = [120, 50, 40];
  assert.deepEqual(reconcileForecasts(base, [1, 1, 1]), [110, 60, 50]);
  assert.deepEqual(reconcileForecasts(base, [4, 1, 1]), [100, 55, 45]);
  assert.deepEqual(reconcileForecasts(base, [8, 2, 2]), [100, 55, 45]);
  assert.deepEqual(reconcileForecasts([100, 40, 60], [1, 7, 4]), [100, 40, 60]);
  for (const values of [base, [90, 60, 50]]) {
    const [total, a, b] = reconcileForecasts(values, [2, 3, 1]);
    assert.equal(total, a + b);
    assert.ok(Math.abs((total - values[0]) / 2 + (a - values[1]) / 3) < 1e-12);
    assert.ok(Math.abs((a - values[1]) / 3 - (b - values[2])) < 1e-12);
  }
  assert.throws(() => reconcileForecasts(base, [0, 1, 1]), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0,"100","125","one hundred"],
  [1,"60","90","sixty"],
  [2,"100","110","one hundred"],
  [3,"identity","better","unknown"],
  [4,"aggregate","add","unknown"],
  [5,"constrain","clip","unknown"],
]) {
  test("grades hierarchical forecasts exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
