import test from "node:test";
import assert from "node:assert/strict";
import { rollbackReviewTree } from "../assets/js/value-of-information.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/value-of-information.js";

const standard = { prior: 0.3, sensitivity: 0.8, specificity: 0.8 };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-12);

test("rollback computes posterior actions before averaging, and prices the fee", () => {
  const result = rollbackReviewTree({ ...standard, fee: 0.6 });
  assert.deepEqual(result.branches.map(branch => branch.action), ["review", "clear"]);
  near(result.branches[0].posterior, 0.24 / 0.38);
  near(result.branches[1].posterior, 0.06 / 0.62);
  near(result.withSignal, 0.76);
  near(result.evsi, 0.64);
  near(result.evpi, 1.4);
  near(result.net, 0.04);
  assert.equal(result.decision, "buy");
  assert.equal(rollbackReviewTree({ ...standard, fee: 0.64 }).decision, "tie");
  assert.equal(rollbackReviewTree({ ...standard, fee: 0.65 }).decision, "skip");
});

test("impossible, uninformative, and perfect branches behave as limiting cases", () => {
  near(rollbackReviewTree({ ...standard, sensitivity: 0.5, specificity: 0.5 }).evsi, 0);
  const perfect = rollbackReviewTree({ ...standard, sensitivity: 1, specificity: 1 });
  assert.equal(perfect.withSignal, 0);
  assert.equal(perfect.evsi, perfect.evpi);
  const known = rollbackReviewTree({ prior: 0, sensitivity: 1, specificity: 1 });
  assert.equal(known.branches[0].posterior, null);
  assert.equal(known.evsi, 0);
});

for (const [index, correct, wrong, invalid] of [
  [0, "0.38", "0.24", "38%"],
  [1, "0.7", "1.5", "not numeric"],
  [2, "0.64", "2.16", "64%"],
  [3, "branch", "fixed", "wrong"],
  [4, "zero", "positive", "wrong"],
  [5, "skip", "buy", "wrong"],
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
