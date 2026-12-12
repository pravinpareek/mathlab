import test from "node:test";
import assert from "node:assert/strict";
import { summarizeModelMixture, mixtureDistribution, evaluateCapacityStress } from "../assets/js/model-uncertainty.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/model-uncertainty-stress-tests.js";

test("mixture variance adds within-model and between-model uncertainty", () => {
  const outcomes = mean => [mean - 10, mean + 10].map(value => ({ value, weight: 1 }));
  const models = [{ weight: 1, outcomes: outcomes(50) }, { weight: 1, outcomes: outcomes(80) }];
  const mix = summarizeModelMixture(models);
  assert.deepEqual(mix, { mean: 65, within: 100, between: 225, variance: 325 });
  const masses = mixtureDistribution(models);
  assert.deepEqual(masses, [40, 60, 70, 90].map(value => ({ value, weight: 0.25 })));
  assert.equal(masses.reduce((sum, row) => sum + row.weight * (row.value - mix.mean) ** 2, 0), mix.variance);
  assert.equal(summarizeModelMixture([{ ...models[0], weight: 0 }, models[1]]).between, 0);
  assert.equal(summarizeModelMixture([models[0], models[0]]).between, 0);
  assert.deepEqual(mixtureDistribution([models[0], models[0]]), [{ value: 40, weight: 0.5 }, { value: 60, weight: 0.5 }]);
});

test("stress headroom uses both the demand model and actual capacity in each named case", () => {
  const result = evaluateCapacityStress(120);
  assert.deepEqual(result.map(row => [row.available, row.aHeadroom, row.bHeadroom]), [
    [120, 20, 12], [120, 0, -18], [100, 0, -8], [100, -20, -38],
  ]);
  assert.equal(result.filter(row => row.aHeadroom >= 0 && row.bHeadroom >= 0).length, 1);
  assert.equal(evaluateCapacityStress(160).at(-1).bHeadroom, 2);
  assert.ok(evaluateCapacityStress(160).every(row => row.aHeadroom >= 0 && row.bHeadroom >= 0));
});

for (const [index, correct, wrong, invalid] of [
  [0,"65","130","sixty five"],
  [1,"225","450","two hundred"],
  [2,"325","225","three hundred"],
  [3,"within","zero","unknown"],
  [4,"conditional","prob","unknown"],
  [5,"counts","chance","unknown"],
]) {
  test("grades model uncertainty and stress tests exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
