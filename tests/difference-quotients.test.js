import test from "node:test";
import assert from "node:assert/strict";
import { differenceQuotient } from "../assets/js/difference-quotients.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/derivatives-first-principles.js";

test("square secants converge to twice the base input from both sides", () => {
  for (const a of [1, 2, 3]) {
    for (const h of [-1, -0.01, 0.01, 1]) {
      assert.ok(Math.abs(differenceQuotient(x => x ** 2, a, h) - (2 * a + h)) < 1e-12);
    }
  }
  assert.equal(differenceQuotient(x => x ** 2, 2, 0), null);
  assert.equal(differenceQuotient(x => x, 1, Number.MIN_VALUE), null);
});

test("corner and smooth minimum separate existence of a derivative", () => {
  const corner = x => Math.abs(x - 2);
  const bowl = x => (x - 2) ** 2;
  assert.equal(differenceQuotient(corner, 2, -0.25), -1);
  assert.equal(differenceQuotient(corner, 2, 0.25), 1);
  assert.equal(differenceQuotient(bowl, 2, -0.25), -0.25);
  assert.equal(differenceQuotient(bowl, 2, 0.25), 0.25);
});

for (const [index, correct, wrong, invalid] of [
  [0,"4.5","4","4.5%"],
  [1,"undefined","zero","unknown"],
  [2,"6","9","six"],
  [3,"missing","average","unknown"],
  [4,"0.4","0.41","40%"],
  [5,"speed","squared","unknown"],
]) {
  test("grades difference quotient exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
