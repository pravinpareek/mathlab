import test from "node:test";
import assert from "node:assert/strict";
import { codingCosts } from "../assets/js/cross-entropy.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/cross-entropy.js";

test("cross-entropy decomposes into entropy and directional excess cost", () => {
  const p = [0.75, 0.25];
  const q = [0.5, 0.5];
  const forward = codingCosts(p, q);
  const reverse = codingCosts(q, p);
  assert.equal(forward.crossEntropy, 1);
  assert.ok(Math.abs(forward.entropy - 0.8112781244591328) < 1e-12);
  assert.ok(Math.abs(forward.divergence - 0.18872187554086717) < 1e-12);
  assert.ok(Math.abs(reverse.divergence - 0.20751874963942185) < 1e-12);
  assert.equal(codingCosts(p, p).divergence, 0);
});

test("support mismatch is directional and distributions must match the outcome space", () => {
  assert.deepEqual(codingCosts([1, 0], [0.5, 0.5]), { entropy: 0, crossEntropy: 1, divergence: 1 });
  assert.deepEqual(codingCosts([0.5, 0.5], [1, 0]), { entropy: 1, crossEntropy: Infinity, divergence: Infinity });
  assert.deepEqual(codingCosts([0, 1], [0, 1]), { entropy: 0, crossEntropy: 0, divergence: 0 });
  assert.throws(() => codingCosts([0.4, 0.5], [0.5, 0.5]), RangeError);
  assert.throws(() => codingCosts([1], [0.5, 0.5]), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0,"2","4","two"],
  [1,"0.25","2.75","25%"],
  [2,"4","16","four"],
  [3,"reverse","forward","wrong"],
  [4,"source","model","wrong"],
  [5,"same","mode","wrong"],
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
