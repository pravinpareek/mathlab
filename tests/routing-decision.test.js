import test from "node:test";
import assert from "node:assert/strict";
import { compareRouting, routingCases } from "../assets/js/routing-decision.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/routing-decision.js";

test("compare both policies, including threshold equality and an infeasible queue", () => {
  const report = compareRouting(routingCases);
  assert.deepEqual(report.baseline, { reviews: 6, scoredReviews: 6, misses: 2, cost: 18 });
  assert.deepEqual(report.candidate, { reviews: 4, scoredReviews: 4, misses: 2, cost: 16 });
  assert.equal(report.lossDifferences.reduce((sum, value) => sum + value, 0), 2);
  assert.equal(compareRouting(routingCases, { threshold: 0.45 }).candidate.reviews, 7);
  assert.equal(compareRouting(routingCases, { threshold: 0.45 }).candidate.cost, 13);
  assert.equal(compareRouting(routingCases, { threshold: 0.9 }).candidate.cost, 25);
});

test("a delayed label restricts cost scoring but does not remove issued reviews", () => {
  const report = compareRouting(routingCases, { cutoff: 7 });
  assert.deepEqual([report.rows.length, report.pending, report.baseline.cost, report.candidate.cost], [8, 4, 9, 4]);
  assert.equal(report.savings / report.rows.length, 0.625);
  assert.equal(compareRouting(routingCases, { cutoff: 1 }).candidate.reviews, 4);
  assert.deepEqual(compareRouting(routingCases, { cutoff: 1 }).lossDifferences, []);
});

for (const [index, correct, wrong, invalid] of [
  [0, "17", "12", "seventeen"],
  [1, "0.5", "6", "50%"],
  [2, "7", "12", "seven"],
  [3, "incumbent", "always", "wrong"],
  [4, "infeasible", "best", "wrong"],
  [5, "capture", "cost", "wrong"],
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
