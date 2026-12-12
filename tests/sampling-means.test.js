import test from "node:test";
import assert from "node:assert/strict";
import { sampleSizeForStandardError, standardizedCountBins, standardErrorOfMean } from "../assets/js/sampling-means.js";
import { normalSurvival } from "../assets/js/normal-distribution.js";
import { lesson } from "../assets/js/content/central-limit-standard-error.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (a, b, tolerance = 1e-10) => assert.ok(Math.abs(a - b) < tolerance, a + " differs from " + b);

test("standard error uses square-root scaling and handles zero spread", () => {
  assert.equal(standardErrorOfMean(24, 16), 6);
  assert.equal(standardErrorOfMean(24, 64), 3);
  assert.equal(standardErrorOfMean(3, 64), 0.375);
  assert.equal(standardErrorOfMean(3, 256), 0.1875);
  assert.equal(standardErrorOfMean(0, 16), 0);
  assert.throws(() => standardErrorOfMean(-1, 16), RangeError);
  assert.throws(() => standardErrorOfMean(3, 0), RangeError);
});

test("sample-size planning rounds up to the smallest valid positive count", () => {
  for (const [sd, target, n] of [[24, 3, 64], [14, 3, 22], [16, 1, 256], [0, 2, 1], [2, 3, 1]]) {
    assert.equal(sampleSizeForStandardError(sd, target), n);
    assert.ok(standardErrorOfMean(sd, n) <= target);
    if (n > 1) assert.ok(standardErrorOfMean(sd, n - 1) > target);
  }
  assert.throws(() => sampleSizeForStandardError(16, 0), RangeError);
});

test("exact sampling bins cover all counts and approach the standard-normal bins", () => {
  const first = standardizedCountBins(1, 0.1);
  close(first[3].exact, 0.9);
  close(first[6].exact, 0.1);
  const discrepancies = rows => rows.reduce((sum, { exact, normal }) => sum + Math.abs(exact - normal), 0);
  for (const n of [1, 4, 16, 64, 256]) {
    const rows = standardizedCountBins(n, 0.1);
    close(rows.reduce((sum, row) => sum + row.exact, 0), 1);
    close(rows.reduce((sum, row) => sum + row.normal, 0), 1);
  }
  assert.ok(discrepancies(standardizedCountBins(256, 0.1)) < discrepancies(first));
  assert.throws(() => standardizedCountBins(1, 0), RangeError);
});

test("worked examples use the spread of the mean in the normal cutoff", () => {
  assert.equal(standardErrorOfMean(12, 36), 2);
  assert.equal(standardErrorOfMean(30, 100), 3);
  assert.equal(standardErrorOfMean(120, 144), 10);
  close(normalSurvival(6 / standardErrorOfMean(30, 100)), 0.022750131948, 1e-8);
  close(normalSurvival(3 / standardErrorOfMean(16, 64)), 0.066807201269, 1e-8);
});

for (const [index, correct, wrong, invalid] of [
  [0, "80", "8000", "eighty"], [1, "3", "0.3", "3%"], [2, "22", "21", "twenty-two"],
  [3, "2", "0.2", "2%"], [4, "averages", "raw", "none"], [5, "6.68%", "93.32%", "6.68 pp"],
]) {
  test("grades sampling distribution exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
