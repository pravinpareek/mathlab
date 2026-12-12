import test from "node:test";
import assert from "node:assert/strict";
import { binaryActionCosts, lotteryUtility } from "../assets/js/expected-utility.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/expected-utility.js";

test("review costs change action at the asymmetric threshold", () => {
  assert.deepEqual(binaryActionCosts(0.2, 2, 8), { review: 1.6, clear: 1.6, threshold: 0.2, action: "tie", minimum: 1.6 });
  assert.equal(binaryActionCosts(0.3, 2, 8).review, 1.4);
  assert.equal(binaryActionCosts(0.3, 2, 8).action, "review");
  assert.equal(binaryActionCosts(0.1, 2, 8).action, "clear");
  assert.equal(binaryActionCosts(0, 0, 8).action, "tie");
  assert.equal(binaryActionCosts(1, 2, 0).action, "tie");
  assert.throws(() => binaryActionCosts(0.1, 0, 0), RangeError);
});

test("expected payoff and utility can disagree while certainty equivalence preserves ordering", () => {
  const linear = lotteryUtility(0.5, 50, "linear");
  const root = lotteryUtility(0.5, 50, "root");
  assert.deepEqual([linear.expectedPoints, linear.equivalent, linear.action], [58, 58, "lottery"]);
  assert.deepEqual([root.lottery, root.equivalent, root.action], [7, 49, "guarantee"]);
  assert.equal(lotteryUtility(0.5, 49, "root").action, "tie");
  assert.equal(lotteryUtility(1, 100, "root").action, "tie");
});

for (const [index, correct, wrong, invalid] of [
  [0, "2", "5", "two"],
  [1, "0.1", "0.9", "10%"],
  [2, "16", "20", "sixteen"],
  [3, "down", "up", "wrong"],
  [4, "equal", "review", "wrong"],
  [5, "calibrated", "raw", "wrong"],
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
