import test from "node:test";
import assert from "node:assert/strict";
import { lagProducts } from "../assets/js/autocorrelation.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/autocorrelation-lag-structure.js";

test("lag products use one center and normalization across lags", () => {
  const sample = [1, 2, 3, 4];
  assert.deepEqual(lagProducts(sample, 1), { mean: 2.5, numerator: 1.25, denominator: 5, pairs: [[-1.5, -0.5], [-0.5, 0.5], [0.5, 1.5]], correlation: 0.25 });
  assert.equal(lagProducts(sample, 2).correlation, -0.3);
  assert.equal(lagProducts(sample, 3).correlation, -0.45);
  assert.equal(lagProducts(sample, 4).correlation, null);
  assert.equal(lagProducts(sample.map(x => 1e12 + x * 2), 1).correlation, 0.25);
});

test("alternation and seasonal repetition produce the predicted signs and pair counts", () => {
  const alternating = [2, 0, 2, 0, 2, 0, 2, 0];
  assert.equal(lagProducts(alternating, 1).correlation, -7 / 8);
  assert.equal(lagProducts(alternating, 2).correlation, 6 / 8);
  assert.equal(lagProducts(alternating, 0).correlation, 1);
  const cycle = [4, 1, 0, 1, 4, 1, 0, 1, 4, 1, 0, 1];
  assert.equal(lagProducts(cycle, 4).correlation, 2 / 3);
  assert.equal(lagProducts(Array(7).fill(5.25), 1).correlation, null);
});

for (const [index, correct, wrong, invalid] of [
  [0,"9","12","nine"],
  [1,"0.25","1.25","25%"],
  [2,"neg-pos","pos-neg","unknown"],
  [3,"1","0","one"],
  [4,"weekly","daily","unknown"],
  [5,"undefined","one","unknown"],
]) {
  test("grades sample autocorrelation exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
