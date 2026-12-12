import test from "node:test";
import assert from "node:assert/strict";
import { movingAverageLevels, exponentialLevels, exponentialWeights } from "../assets/js/level-smoothing.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/moving-averages-exponential-smoothing.js";

test("trailing windows require warm-up and contain a spike for exactly the window length", () => {
  assert.deepEqual(movingAverageLevels([5, 8, 11, 14], 3), [null, null, 8, 11]);
  const spike = [10, 10, 10, 10, 10, 18, 10, 10, 10, 10];
  const step = [10, 10, 10, 10, 10, 18, 18, 18, 18, 18];
  assert.deepEqual(movingAverageLevels(spike, 3).slice(5), [38 / 3, 38 / 3, 38 / 3, 10, 10]);
  assert.deepEqual(movingAverageLevels(step, 3).slice(5, 9), [38 / 3, 46 / 3, 18, 18]);
});

test("exponential weights reconstruct the recursion and handle both boundary weights", () => {
  const data = [12, 8, 9, 13, 14, 11];
  for (const alpha of [0, 0.2, 0.5, 1]) {
    const levels = exponentialLevels(data, alpha);
    for (let n = 1; n <= data.length; n++) {
      const weights = exponentialWeights(n, alpha);
      assert.ok(Math.abs(weights.reduce((a, b) => a + b, 0) - 1) < 1e-12);
      assert.ok(Math.abs(weights.reduce((sum, weight, i) => sum + weight * data[i], 0) - levels[n - 1]) < 1e-12);
    }
  }
  assert.deepEqual(exponentialLevels(data, 1), data);
  assert.ok(exponentialLevels(data, 0).every(level => level === 12));
  assert.ok(Math.abs(exponentialLevels([10, 18, 18, 18], 0.2).at(-1) - 13.904) < 1e-12);
});

for (const [index, correct, wrong, invalid] of [
  [0,"11","9.5","eleven"],
  [1,"12","16","twelve"],
  [2,"0.125","0.0625","12.5%"],
  [3,"nine","eight","unknown"],
  [4,"12both","rise","unknown"],
  [5,"large","small","unknown"],
]) {
  test("grades moving averages and smoothing exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
