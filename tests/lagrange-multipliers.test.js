import test from "node:test";
import assert from "node:assert/strict";
import { budgetProduct, optimalBudgetProduct, circleCandidate } from "../assets/js/lagrange-multipliers.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/lagrange-multipliers.js";

test("budget products have the correct derivative, endpoints, and unique maximum", () => {
  for (const budget of [4, 6, 8, 10]) {
    const best = optimalBudgetProduct(budget);
    assert.deepEqual(best, { x: budget / 2, y: budget / 2, product: budget ** 2 / 4, alongSlope: 0, multiplier: budget / 2 });
    for (const x of [0, budget / 4, 3 * budget / 4, budget]) {
      const candidate = budgetProduct(budget, x);
      assert.equal(candidate.x + candidate.y, budget);
      assert.equal(candidate.alongSlope, budget - 2 * x);
      assert.equal(best.product - candidate.product, (x - budget / 2) ** 2);
    }
  }
});

test("circle extrema satisfy feasibility and stationarity while radius zero is singular", () => {
  for (const [direction, sign] of [["maximum", 1], ["minimum", -1]]) {
    const point = circleCandidate(2, direction);
    assert.ok(Math.abs(point.x ** 2 + point.y ** 2 - 4) < 1e-12);
    assert.ok(Math.abs(point.objective - sign * 2 * Math.sqrt(5)) < 1e-12);
    assert.ok(point.alongSlope === 0);
  }
  assert.equal(circleCandidate(2, "right").alongSlope, 2);
  assert.deepEqual(circleCandidate(0, "right"), { x: 0, y: 0, objective: 0, tangent: null, alongSlope: null });
});

for (const [index, correct, wrong, invalid] of [
  [0,"5","10","five"],
  [1,"zero","gradient","unknown"],
  [2,"6","3","six"],
  [3,"origin","empty","unknown"],
  [4,"6","36","six"],
  [5,"evaluate","both","unknown"],
]) {
  test("grades Lagrange multipliers exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
