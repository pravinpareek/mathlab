import test from "node:test";
import assert from "node:assert/strict";
import { momentumStep, rmsPropStep } from "../assets/js/optimizer-updates.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/momentum-adaptive-updates.js";

test("zero momentum recovers plain descent and history satisfies the quadratic recurrence", () => {
  assert.deepEqual(momentumStep(2, 2, 2, 0.25, 0), { value: 1.5, velocity: 2 });
  assert.deepEqual(momentumStep(2, 2, 2, 0.25, 0.5), { value: 1.25, velocity: 3 });
  const first = momentumStep(1, 16, 0, 0.08, 0.7);
  const second = momentumStep(first.value, 16 * first.value, first.velocity, 0.08, 0.7);
  assert.ok(Math.abs(first.value - (-0.28)) < 1e-12);
  assert.ok(Math.abs(second.value - (-0.8176)) < 1e-12);
  assert.ok(Math.abs(second.value - ((1 + 0.7 - 0.08 * 16) * first.value - 0.7)) < 1e-12);
});

test("RMSProp uses updated squared memory, preserves first-step scale without epsilon, and handles zero", () => {
  const shallow = rmsPropStep(2, 2, 0, 0.08, 0.75, 0);
  const steep = rmsPropStep(1, 16, 0, 0.08, 0.75, 0);
  assert.deepEqual(shallow, { value: 1.84, meanSquare: 1, change: -0.16 });
  assert.deepEqual(steep, { value: 0.84, meanSquare: 64, change: -0.16 });
  assert.equal(rmsPropStep(1, -4, 4, 0.08, 0.75, 1e-6).meanSquare, 7);
  assert.equal(rmsPropStep(1, 0, 0, 0.08, 0.75, 1e-6).value, 1);
});

for (const [index, correct, wrong, invalid] of [
  [0,"2","3","two"],
  [1,"gd","stop","unknown"],
  [2,"1.25","1.5","1.25%"],
  [3,"7","3","seven"],
  [4,"quarter","larger","unknown"],
  [5,"history","impossible","unknown"],
]) {
  test("grades momentum and adaptive updates exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
