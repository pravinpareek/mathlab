import test from "node:test";
import assert from "node:assert/strict";
import { batchGradient, batchTargets, gradientDistribution, sampledGradientTrace } from "../assets/js/stochastic-gradients.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/stochastic-gradients-mini-batches.js";

test("exact batch distributions have the right mean, variance and mass", () => {
  for (const weight of [-2, 0, 1]) {
    for (const size of [1, 2, 4, 8]) {
      const support = gradientDistribution(weight, size);
      assert.equal(support.length, size * 3 + 1);
      assert.equal(support.reduce((sum, item) => sum + item.probability, 0), 1);
      assert.equal(support.reduce((sum, item) => sum + item.gradient * item.probability, 0), weight);
      assert.equal(support.reduce((sum, item) => sum + (item.gradient - weight) ** 2 * item.probability, 0), 5 / size);
    }
  }
  assert.equal(batchGradient(1, batchTargets), 1);
  assert.equal(gradientDistribution(1, 2).find(item => item.gradient === 1).probability, 0.25);
});

test("sampled descent uses the requested draws and can leave the full-gradient optimum", () => {
  const draws = [0, 0.9, 0.8, 0.99];
  let used = 0;
  assert.deepEqual(sampledGradientTrace(2, 2, 0.25, 2, () => draws[used++]), [2, 1.5, 1.875]);
  assert.equal(used, 4);
  assert.deepEqual(sampledGradientTrace(0, 1, 0.25, 1, () => 0), [0, -0.75]);
});

for (const [index, correct, wrong, invalid] of [
  [0,"2","4","two"],
  [1,"1.25","0","one"],
  [2,"variable","exact","unknown"],
  [3,"300","9600","300%"],
  [4,"move","stay","unknown"],
  [5,"quadruple","double","unknown"],
]) {
  test("grades stochastic gradients exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
