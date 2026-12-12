import test from "node:test";
import assert from "node:assert/strict";
import { riemannRectangles, twoStageFlow } from "../assets/js/accumulated-change.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/integrals-accumulated-change.js";

test("rectangle estimates bracket an increasing rate and converge", () => {
  const rate = x => x * x;
  const estimate = (n, rule) => riemannRectangles(rate, 0, 2, n, rule).sum;
  assert.deepEqual(["left", "midpoint", "right"].map(rule => estimate(4, rule)), [1.75, 2.625, 3.75]);
  assert.equal(estimate(8, "right") - estimate(8, "left"), 1);
  assert.ok(Math.abs(estimate(64, "midpoint") - 8 / 3) < Math.abs(estimate(4, "midpoint") - 8 / 3));
  assert.equal(riemannRectangles(x => 1 + x, 0, 2, 1, "midpoint").sum, 4);
  assert.throws(() => estimate(0, "left"), RangeError);
});

test("signed flow handles early stop, cancellation, and negative net change", () => {
  assert.deepEqual(twoStageFlow(4, 1), { inflowAmount: 4, outflowAmount: 2, net: 2, total: 6 });
  assert.deepEqual(twoStageFlow(1, 3), { inflowAmount: 2, outflowAmount: 0, net: 2, total: 2 });
  assert.equal(twoStageFlow(4, 2).net, 0);
  assert.equal(twoStageFlow(4, 2).total, 8);
  assert.equal(twoStageFlow(4, 3).net, -2);
});

for (const [index, correct, wrong, invalid] of [
  [0,"3","6","3%"],
  [1,"under","over","unknown"],
  [2,"4","2","four"],
  [3,"eight","zero","unknown"],
  [4,"2","8","2%"],
  [5,"limit","sample","unknown"],
]) {
  test("grades accumulated change exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
