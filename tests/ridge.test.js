import test from "node:test";
import assert from "node:assert/strict";
import { ridgeDemonstration, ridgeMode } from "../assets/js/ridge.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/regularized-least-squares.js";

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, String(actual));

test("ridge separates relative retention from actual coefficient", () => {
  assert.deepEqual(ridgeMode(2, 4, 1), { coefficient: 1.6, retention: 0.8 });
  assert.deepEqual(ridgeMode(0.5, 1, 1), { coefficient: 0.4, retention: 0.2 });
  assert.deepEqual(ridgeMode(0.5, 1, 0), { coefficient: 2, retention: 1 });
  assert.deepEqual(ridgeMode(0, 1, 0), { coefficient: 0, retention: null });
  assert.deepEqual(ridgeMode(0, 1, 1), { coefficient: 0, retention: null });
  assert.throws(() => ridgeMode(1, 1, -1), RangeError);
});

test("the same penalty can improve or worsen held-out error without moving the intercept", () => {
  near(ridgeDemonstration(0, 2).heldOutError, 16);
  const fit = ridgeDemonstration(2, 2);
  assert.equal(fit.intercept, 3);
  near(fit.slope, 2);
  near(fit.trainingError, 8);
  near(fit.heldOutError, 0);
  near(ridgeDemonstration(2, 0).heldOutError, 4);
  near(ridgeDemonstration(2, -2).heldOutError, 16);
});

for (const [index, correct, wrong, invalid] of [
  [0,"0.2","0.4","20%"],
  [1,"diagonal","all","unknown"],
  [2,"1.6","0.8","1.6%"],
  [3,"zero","free","unknown"],
  [4,"2","4","two"],
  [5,"unknown","worse","missing"],
]) {
  test("grades ridge exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
