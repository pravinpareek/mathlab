import test from "node:test";
import assert from "node:assert/strict";
import { expectedARLevel, fitLagOne, iterateARForecast } from "../assets/js/ar-one.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/autoregression-mean-reversion.js";

test("the centered AR forecast matches the intercept recursion at all tested horizons", () => {
  for (const phi of [-1.2, -1, -0.5, 0, 0.5, 1, 1.2]) {
    const forecasts = iterateARForecast(14, { intercept: 10 * (1 - phi), coefficient: phi }, 8);
    assert.ok(forecasts.every((value, h) => Math.abs(value - expectedARLevel(14, 10, phi, h)) < 1e-10));
  }
  assert.equal(expectedARLevel(14, 10, -1, 3), 6);
  assert.equal(expectedARLevel(14, 10, 0, 0), 14);
  assert.deepEqual(iterateARForecast(10, { intercept: 2, coefficient: 1 }, 3), [10, 12, 14, 16]);
});

test("lag regression recovers a known line and rejects unidentified fits", () => {
  const fit = fitLagOne([18, 14, 12, 11, 10.5]);
  assert.ok(Math.abs(fit.intercept - 5) < 1e-12);
  assert.ok(Math.abs(fit.coefficient - 0.5) < 1e-12);
  assert.equal(fitLagOne([5.25, 5.25, 5.25, 5.25]), null);
  assert.equal(fitLagOne([1, 2]), null);
});

for (const [index, correct, wrong, invalid] of [
  [0,"10","5","ten"],
  [1,"12","14","twelve"],
  [2,"damped","steady","unknown"],
  [3,"stable","unit","unknown"],
  [4,"18","15","eighteen"],
  [5,"undefined","zero","unknown"],
]) {
  test("grades autoregression and mean reversion exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
