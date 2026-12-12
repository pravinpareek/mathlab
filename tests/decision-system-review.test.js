import test from "node:test";
import assert from "node:assert/strict";
import { calibratedBands, reviewDecisionSystem, stressDecisionSystem } from "../assets/js/decision-system-review.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/decision-system-review.js";

const near = (left, right) => assert.ok(Math.abs(left - right) < 1e-10);

test("validation alone selects a feasible cutoff and the frozen test gives matched costs", () => {
  const report = reviewDecisionSystem();
  assert.equal(report.threshold, 0.7);
  assert.deepEqual(calibratedBands, [0.1, 0.35, 0.7]);
  assert.deepEqual(report.choices.map(choice => [choice.reviews, choice.cost]), [[0, 204], [20, 134], [60, 90], [100, 100]]);
  assert.deepEqual([report.baseline.cost, report.candidate.cost, report.candidate.reviews, report.savings], [124, 92, 20, 32]);
  near(report.uncertainty.lower, -0.01);
  near(report.uncertainty.upper, 0.63);
  assert.equal(reviewDecisionSystem(10).threshold, Infinity);
  assert.equal(reviewDecisionSystem(60).threshold, 0.35);
});

test("held-out calibration uses frozen group probabilities rather than refitting to its own frequencies", () => {
  const report = reviewDecisionSystem(45);
  assert.deepEqual(report.calibration.map(bin => [bin.positives, bin.count]), [[3, 44], [9, 36], [15, 20]]);
  near(report.brier, 0.1375);
  near(report.constantBrier, 0.1996);
  assert.equal(reviewDecisionSystem(10).brier, report.brier);
});

test("nominal stress matches the observed replay, with separate capacity and cost reversals", () => {
  near(stressDecisionSystem("nominal").savings, 32);
  near(stressDecisionSystem("volume").headroom, -3);
  near(stressDecisionSystem("error").savings, -4);
  near(stressDecisionSystem("combined").savings, -110.6);
  assert.equal(stressDecisionSystem("combined").candidateReviews, 53);
  assert.equal(stressDecisionSystem("combined", 53).headroom, 0);
});

for (const [index, correct, wrong, invalid] of [
  [0, "134", "114", "number"],
  [1, "0.7", "0.14", "70%"],
  [2, "3", "48", "three"],
  [3, "new", "same", "wrong"],
  [4, "reversal", "ignore", "wrong"],
  [5, "limited", "release", "wrong"],
]) {
  test("grades " + lesson.id + " exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
