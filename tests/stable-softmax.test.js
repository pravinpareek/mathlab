import test from "node:test";
import assert from "node:assert/strict";
import { compareSoftmax, logSoftmax, logSumExp, softmax } from "../assets/js/stable-softmax.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/stable-softmax.js";

test("softmax is shift invariant and detects invalid direct normalization", () => {
  const reference = softmax([2, 1, 0]);
  assert.ok(Math.abs(reference.reduce((a, b) => a + b, 0) - 1) < 1e-12);
  assert.ok(Math.abs(reference[0] / reference[1] - Math.E) < 1e-12);
  for (const [logits, directSum] of [[[1002, 1001, 1000], Infinity], [[-998, -999, -1000], 0]]) {
    const result = compareSoftmax(logits);
    assert.deepEqual(result.stable, reference);
    assert.equal(result.direct, null);
    assert.equal(result.directSum, directSum);
  }
  assert.deepEqual(softmax([7, 7, 7, 7]), [0.25, 0.25, 0.25, 0.25]);
});

test("stable log values retain finite loss when probability underflows", () => {
  assert.equal(softmax([400, 0, -400]).at(-1), 0);
  assert.equal(logSoftmax([400, 0, -400]).at(-1), -800);
  assert.equal(logSoftmax([200, 0, -200]).at(-1), -400);
  assert.ok(Math.abs(logSumExp([1000, 1000]) - (1000 + Math.log(2))) < 1e-12);
  assert.throws(() => softmax([]), RangeError);
  assert.throws(() => logSoftmax([1, Infinity]), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0,"0.25","1","25%"],
  [1,"-2","2","minus two"],
  [2,"750","0","750%"],
  [3,"same","sharp","wrong"],
  [4,"one","min","wrong"],
  [5,"flatter","flip","wrong"],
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
