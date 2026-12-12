import test from "node:test";
import assert from "node:assert/strict";
import { naiveSource, forecastMetrics } from "../assets/js/naive-forecasts.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/naive-forecasts-error-metrics.js";

test("naive sources respect the target phase and skip unobserved days", () => {
  const rows = [1, 2, 4, 6, 7].map(day => ({ day, value: day * 10 }));
  assert.equal(naiveSource(rows, 10).value, 70);
  assert.equal(naiveSource(rows, 14, 4).day, 6);
  assert.equal(naiveSource(rows, 12, 4).day, 4);
  assert.equal(naiveSource(rows, 11, 4).day, 7);
  assert.equal(naiveSource(rows.slice(0, 2), 7, 4), null);
  assert.equal(naiveSource([], 10, 4), null);
});

test("forecast metrics preserve units, signs and unequal per-unit costs", () => {
  assert.deepEqual(forecastMetrics([2, 2, 2, 2], 3, 1), { meanError: 2, mae: 2, rmse: 2, cost: 6 });
  assert.deepEqual(forecastMetrics([0, 0, 0, 6], 3, 1), { meanError: 1.5, mae: 1.5, rmse: 3, cost: 4.5 });
  assert.deepEqual(forecastMetrics([0, 0, 0, -6], 3, 1), { meanError: -1.5, mae: 1.5, rmse: 3, cost: 1.5 });
  assert.equal(forecastMetrics([4, -4]).meanError, 0);
  assert.throws(() => forecastMetrics([]), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0,"31","26","thirty one"],
  [1,"6","10","six"],
  [2,"3","9","three"],
  [3,"split","a","unknown"],
  [4,"under","over","unknown"],
  [5,"asymmetric","mae","unknown"],
]) {
  test("grades naive forecasts and error metrics exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
