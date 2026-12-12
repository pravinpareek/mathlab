import test from "node:test";
import assert from "node:assert/strict";
import { normalPValue, rightTestErrors, testDecision } from "../assets/js/hypothesis-tests.js";
import { lesson } from "../assets/js/content/hypotheses-p-values-errors.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (a, b, tolerance = 1e-8) => assert.ok(Math.abs(a - b) < tolerance, a + " differs from " + b);

test("the normal p-value uses the prespecified side or both symmetric tails", () => {
  close(normalPValue(2, "greater"), 0.0227501319481792);
  close(normalPValue(2, "less"), 0.977249868051821);
  close(normalPValue(2, "two-sided"), 0.0455002638963584);
  close(normalPValue(-2, "less"), normalPValue(2, "greater"));
  close(normalPValue(-2, "two-sided"), normalPValue(2, "two-sided"));
  assert.equal(normalPValue(0, "two-sided"), 1);
  assert.throws(() => normalPValue(2, "unspecified"), RangeError);
});

test("a test decision and true state determine all four outcomes", () => {
  assert.deepEqual(testDecision(0.05, 0.05, true), { rejects: true, outcome: "Type I error" });
  assert.deepEqual(testDecision(0.06, 0.05, true), { rejects: false, outcome: "Correct non-rejection" });
  assert.deepEqual(testDecision(0.04, 0.05, false), { rejects: true, outcome: "Correct rejection" });
  assert.deepEqual(testDecision(0.06, 0.05, false), { rejects: false, outcome: "Type II error" });
  assert.throws(() => testDecision(-0.01, 0.05, true), RangeError);
});

test("error rates refer to the null and a specified alternative", () => {
  const test = rightTestErrors(1, 0.4, 0.05);
  close(test.critical, 1.64485362695147);
  assert.equal(test.beta.toFixed(5), "0.19624");
  close(test.beta + test.power, 1);
  close(rightTestErrors(0, 0.4, 0.05).power, 0.05);
  assert.ok(rightTestErrors(1, 0.4, 0.01).beta > test.beta);
  assert.ok(rightTestErrors(1, 0.4, 0.10).beta < test.beta);
});

for (const [index, correct, wrong, invalid] of [
  [0, "greater", "less", "none"], [1, "2", "0.8", "two"], [2, "4.55%", "2.275%", "4.55 pp"],
  [3, "under-null", "truth", "none"], [4, "type-two", "type-one", "none"], [5, "5", "95", "5%"],
]) {
  test("grades hypothesis exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
