import test from "node:test";
import assert from "node:assert/strict";
import { cubicModels, cubicValue, mixedCubicModels, mixedCubicValue, taylorModels } from "../assets/js/taylor-models.js";
import { surfacePartials, surfaceValue } from "../assets/js/partial-derivatives.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/taylor-approximation-linearization.js";

test("cubic remainders preserve signs and shrink by eight under halving", () => {
  for (const base of [-0.5, 0, 0.5]) {
    for (const h of [-1, -0.5, 0, 0.25, 0.5, 1]) {
      assert.equal(cubicValue(base + h) - cubicModels(base, h).second, h ** 3);
    }
  }
  assert.equal(cubicValue(-1), cubicModels(0, -1).first);
  assert.equal(cubicValue(0.5) - cubicModels(0, 0.5).second, 8 * (cubicValue(0.25) - cubicModels(0, 0.25).second));
});

test("the multivariable quadratic form accounts for the mixed term", () => {
  assert.deepEqual(mixedCubicModels(0.5, 0.5), { linearChange: 0.5, quadraticChange: 1, first: 1.5, second: 2.5 });
  assert.equal(mixedCubicValue(0.5, 0.5), 2.625);
  assert.equal(mixedCubicValue(0.5, -0.5) - mixedCubicModels(0.5, -0.5).second, -0.125);
  assert.equal(mixedCubicValue(0.5, 0) - mixedCubicModels(0.5, 0).second, 0);
  const quadratic = taylorModels(surfaceValue(1, 2), surfacePartials(1, 2), [[2, 1], [1, 4]], [0.5, -0.25]);
  assert.equal(quadratic.second, surfaceValue(1.5, 1.75));
});

for (const [index, correct, wrong, invalid] of [
  [0,"2","1","two"],
  [1,"half","full","unknown"],
  [2,"2.25","2","2.25%"],
  [3,"eighth","quarter","unknown"],
  [4,"-0.25","-0.5","-25%"],
  [5,"exact","stationary","unknown"],
]) {
  test("grades Taylor approximation exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
