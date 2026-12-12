import test from "node:test";
import assert from "node:assert/strict";
import { directionRates } from "../assets/js/directional-rates.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/gradients-directional-derivatives.js";

test("rate per unit distance is unchanged by positive path scaling", () => {
  const g = [3, 5];
  assert.deepEqual(directionRates(g, [3, 4]), { parameterRate: 29, unitRate: 5.8, length: 5 });
  assert.deepEqual(directionRates(g, [6, 8]), { parameterRate: 58, unitRate: 5.8, length: 10 });
  assert.deepEqual(directionRates(g, [-3, -4]), { parameterRate: -29, unitRate: -5.8, length: 5 });
  assert.deepEqual(directionRates(g, [0, 0]), { parameterRate: 0, unitRate: null, length: 0 });
});

test("parallel, perpendicular, and zero gradients yield their predicted slopes", () => {
  assert.equal(directionRates([3, 4], [3, 4]).unitRate, 5);
  assert.equal(directionRates([3, 4], [-3, -4]).unitRate, -5);
  assert.equal(directionRates([3, 4], [-4, 3]).unitRate, 0);
  assert.equal(directionRates([0, 0], [-4, 3]).unitRate, 0);
  assert.throws(() => directionRates([1, 2], [1]), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0,"5.8","29","5.8%"],
  [1,"along","normal","unknown"],
  [2,"58","5.8","58%"],
  [3,"undefined","zero","unknown"],
  [4,"0","5","zero"],
  [5,"all","none","unknown"],
]) {
  test("grades directional rate exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
