import test from "node:test";
import assert from "node:assert/strict";
import { composedSquareRate, productRate, quotientRate } from "../assets/js/differentiation-rules.js";
import { differenceQuotient } from "../assets/js/difference-quotients.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/product-quotient-chain-rules.js";

test("product and quotient contributions add and match centered numerical rates", () => {
  assert.deepEqual(productRate(2, 1, 2, 2), { terms: [2, 4], slope: 6 });
  assert.deepEqual(quotientRate(2, 1, 2, 2), { terms: [0.5, -1], slope: -0.5 });
  assert.equal(quotientRate(1, 2, 0, 3), null);
  for (const [fn, expected] of [[x => (x + 1) * (x * x + 1), 6], [x => (x + 1) / (x * x + 1), -0.5]]) {
    const h = 0.00001;
    const estimate = (differenceQuotient(fn, 1, h) + differenceQuotient(fn, 1, -h)) / 2;
    assert.ok(Math.abs(estimate - expected) < 1e-8);
  }
});

test("the chain tracks sign and can vanish in either stage", () => {
  assert.deepEqual(composedSquareRate(1, 3), { inner: 5, outerSlope: 10, value: 25, slope: 30 });
  assert.equal(composedSquareRate(1, -1).slope, -2);
  assert.equal(composedSquareRate(1, 0).slope, 0);
  assert.equal(composedSquareRate(1, -2).slope === 0, true);
});

for (const [index, correct, wrong, invalid] of [
  [0,"6","4","six"],
  [1,"negative","positive","unknown"],
  [2,"-0.5","0.5","-50%"],
  [3,"inner","original","unknown"],
  [4,"30","10","30%"],
  [5,"domain","zero","unknown"],
]) {
  test("grades differentiation rule exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
