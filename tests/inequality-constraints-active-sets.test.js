import test from "node:test";
import assert from "node:assert/strict";
import { budgetProjection, capProjection } from "../assets/js/active-sets.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/inequality-constraints-active-sets.js";

test("a cap below, at, or above the preferred value gives distinct slack and multiplier combinations", () => {
  assert.deepEqual(capProjection(3, 2), { x: 2, slack: 0, multiplier: 1 });
  assert.deepEqual(capProjection(3, 3), { x: 3, slack: 0, multiplier: 0 });
  assert.deepEqual(capProjection(3, 5), { x: 3, slack: 2, multiplier: 0 });
});

test("triangle projection satisfies the KKT conditions at every tested active set", () => {
  for (const a of [-2, 0, 1, 4, 6]) {
    for (const b of [-2, 0, 1, 3, 6]) {
      for (const budget of [1, 2, 3, 5, 7, 8]) {
        const { x, y, slack, multipliers: { cap, xFloor, yFloor } } = budgetProjection(a, b, budget);
        assert.ok([x, y, slack, cap, xFloor, yFloor].every(value => value >= 0));
        assert.equal(x - a + cap - xFloor, 0);
        assert.equal(y - b + cap - yFloor, 0);
        assert.equal(cap * slack, 0);
        assert.equal(xFloor * x, 0);
        assert.equal(yFloor * y, 0);
      }
    }
  }
  assert.deepEqual(budgetProjection(6, 1, 3), { x: 3, y: 0, loss: 5, slack: 0, multipliers: { cap: 3, xFloor: 0, yFloor: 2 } });
});

for (const [index, correct, wrong, invalid] of [
  [0,"2","-2","two"],
  [1,"active-zero","inactive","unknown"],
  [2,"3","-3","three"],
  [3,"4","5","four"],
  [4,"budget-y","budget-only","unknown"],
  [5,"zero","two","unknown"],
]) {
  test("grades inequality constraints exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
