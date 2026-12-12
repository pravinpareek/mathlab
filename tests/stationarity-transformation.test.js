import test from "node:test";
import assert from "node:assert/strict";
import { differenceSeries, relativeChanges, transformationExample } from "../assets/js/stationarity.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/stationarity-transformation.js";

test("differencing preserves alignment and cancels deterministic patterns at the right lag", () => {
  assert.deepEqual(differenceSeries([20, 22, 24, 26]), [null, 2, 2, 2]);
  const plain = differenceSeries(transformationExample("steady"), 4);
  assert.deepEqual(differenceSeries(transformationExample("seasonal"), 4), plain);
  assert.deepEqual(differenceSeries([10, 10, 20, 20]), [null, 0, 10, 0]);
  assert.deepEqual(differenceSeries([5], 4), [null]);
});

test("log changes telescope, are scale invariant, and require positive values", () => {
  for (const [a, b] of [[20, 25], [100, 125], [200, 250]]) {
    assert.equal(relativeChanges([a, b])[1], 0.25);
    assert.ok(Math.abs(relativeChanges([a, b], true)[1] - Math.log(1.25)) < 1e-12);
  }
  assert.deepEqual(relativeChanges([20, 0, 25]), [null, -1, null]);
  assert.deepEqual(relativeChanges([20, 0, 25], true), [null, null, null]);
  const changes = relativeChanges([100, 110, 132], true);
  assert.ok(Math.abs(Math.exp(changes[1] + changes[2]) - 1.32) < 1e-12);
});

for (const [index, correct, wrong, invalid] of [
  [0,"4","-4","four"],
  [1,"lag","normal","unknown"],
  [2,"4","7","four"],
  [3,"25%","22.314%","25pp"],
  [4,"simple","both","unknown"],
  [5,"transition","proof","unknown"],
]) {
  test("grades stationarity and transformation exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
