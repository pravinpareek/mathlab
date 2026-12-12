import test from "node:test";
import assert from "node:assert/strict";
import { approachAtTwo, squareWindow } from "../assets/js/local-limits.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/limits-local-behavior.js";

test("hole and jump have different two-sided conclusions", () => {
  assert.deepEqual(approachAtTwo("hole", 0.01), { left: 3.99, right: 4.01, limit: 4 });
  assert.deepEqual(approachAtTwo("jump", 0.01), { left: 2.99, right: 5.01, limit: null });
  assert.throws(() => approachAtTwo("hole", 0), RangeError);
});

test("the square error bound includes equality for an open input window", () => {
  assert.deepEqual(squareWindow(0.25, 0.5), { bound: 1.0625, fits: false });
  assert.equal(squareWindow(0.25, 1.0625).fits, true);
  assert.equal(squareWindow(0.1, 0.5).fits, true);
  for (const epsilon of [0.01, 0.25, 1, 10]) {
    assert.equal(squareWindow(Math.min(1, epsilon / 5), epsilon).fits, true);
  }
});

for (const [index, correct, wrong, invalid] of [
  [0,"4","0","four"],
  [1,"four","one","unknown"],
  [2,"3","5","3%"],
  [3,"none","mean","unknown"],
  [4,"0.05","0.25","5%"],
  [5,"window","sample","unknown"],
]) {
  test("grades limits exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
