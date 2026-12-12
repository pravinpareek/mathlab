import test from "node:test";
import assert from "node:assert/strict";
import { endpointIntegral, movingAccumulation } from "../assets/js/fundamental-calculus.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/fundamental-theorem-calculus.js";

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12);

test("endpoint integrals preserve additivity and constant invariance and reverse sign", () => {
  const primitive = t => t ** 3 / 3 - t;
  near(endpointIntegral(primitive, 0, 2), 2 / 3);
  near(endpointIntegral(primitive, 2, 0), -2 / 3);
  near(endpointIntegral(t => primitive(t) + 10, 0, 2), 2 / 3);
  near(endpointIntegral(primitive, 0, 1) + endpointIntegral(primitive, 1, 2), 2 / 3);
  assert.equal(endpointIntegral(primitive, 2, 2), 0);
  assert.throws(() => endpointIntegral(primitive, NaN, 2), RangeError);
});

test("short accumulation windows approach the instantaneous rate from both sides", () => {
  assert.equal(movingAccumulation(2, 0.5).value, 0);
  for (const h of [-0.5, -0.1, -0.01, 0.01, 0.1, 0.5]) {
    const result = movingAccumulation(2, h);
    near(result.average, 1 + h / 2);
    near(result.change, h * (1 + h / 2));
    assert.equal(result.rate, 1);
  }
  assert.equal(movingAccumulation(2, 0).average, null);
});

for (const [index, correct, wrong, invalid] of [
  [0,"1","0","one"],
  [1,"same","rise","unknown"],
  [2,"8","9","8%"],
  [3,"negative","positive","unknown"],
  [4,"0","5","zero"],
  [5,"average","always","unknown"],
]) {
  test("grades fundamental theorem exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
