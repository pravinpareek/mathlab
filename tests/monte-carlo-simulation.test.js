import test from "node:test";
import assert from "node:assert/strict";
import { anyFailureProbability, monteCarloMean, simulateFailureRates, simulateOutcomeCounts } from "../assets/js/monte-carlo.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/monte-carlo-simulation.js";

test("stage simulation counts failures once per trial and consumes all stage draws", () => {
  const draws = [0.04, 0.01, 0.2, 0.2, 0.8, 0.9, 0.5, 0.03, 0.5];
  let index = 0;
  assert.deepEqual(simulateFailureRates(3, 3, 0.05, () => draws[index++]), [1, 0.5, 2 / 3]);
  assert.equal(index, 9);
  assert.ok(Math.abs(anyFailureProbability(3, 0.05) - 0.142625) < 1e-12);
  assert.equal(anyFailureProbability(8, 0), 0);
  assert.equal(anyFailureProbability(8, 1), 1);
  assert.equal(anyFailureProbability(0, 1), 0);
});

test("simulated outcome counts and estimated standard error are computed from trials", () => {
  const outcomes = [{ value: 80, weight: 1 }, { value: 100, weight: 2 }, { value: 160, weight: 1 }];
  const draws = [0, 0.25, 0.74, 0.75];
  const counts = simulateOutcomeCounts(outcomes, 4, () => draws.shift());
  assert.deepEqual([...counts], [[80, 1], [100, 2], [160, 1]]);
  assert.deepEqual(monteCarloMean([2, 4, 6, 8]), { estimate: 5, standardError: Math.sqrt(20 / 3) / 2 });
  assert.deepEqual(monteCarloMean([0]), { estimate: 0, standardError: null });
});

for (const [index, correct, wrong, invalid] of [
  [0,"19%","20%","19pp"],
  [1,"3.5%","7%","3.5pp"],
  [2,"2","4","two"],
  [3,"trial-costs","mean-demand","unknown"],
  [4,"four","two","unknown"],
  [5,"precise-model","fix","unknown"],
]) {
  test("grades Monte Carlo simulation exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
