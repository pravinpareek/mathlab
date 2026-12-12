import test from "node:test";
import assert from "node:assert/strict";
import { fitNormalHistogram, normalCdf, normalInterval, normalSurvival, standardize, standardNormalDensity } from "../assets/js/normal-distribution.js";
import { lesson } from "../assets/js/content/normal-standardization.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, actual + " differs from " + expected);

test("standard normal tails agree with error-function reference values", () => {
  assert.equal(normalSurvival(0), 0.5);
  assert.equal(normalCdf(0), 0.5);
  close(standardNormalDensity(0), 0.3989422804014327);
  for (const [z, tail] of [[0.2, 0.42074029056089696], [1, 0.15865525393145707], [1.5, 0.06680720126885809], [2, 0.02275013194817922]]) {
    close(normalSurvival(z), tail);
    close(normalCdf(-z), tail);
    close(normalCdf(z) + normalSurvival(z), 1);
  }
  close(normalSurvival(8) / 6.22096057427182e-16, 1, 1e-7);
  assert.equal(normalSurvival(Infinity), 0);
  assert.equal(normalCdf(-Infinity), 0);
  assert.equal(normalCdf(Infinity), 1);
});

test("standardizing and taking differences computes the stated intervals", () => {
  assert.equal(standardize(130, 100, 15), 2);
  assert.equal(standardize(130, 100, 25), 1.2);
  assert.equal(standardize(85, 100, 15), -1);
  assert.equal(standardize(62, 50, 8), 1.5);
  close(normalInterval(-1, 1), 0.6826894921370859);
  close(normalInterval(-2, 2), 0.9544997361036416);
  assert.equal(normalInterval(2, 2), 0);
  assert.ok(normalInterval(9, 10) > 0);
  assert.throws(() => standardize(100, 100, 0), RangeError);
  assert.throws(() => normalInterval(3, 1), RangeError);
  assert.throws(() => normalSurvival(NaN), RangeError);
});

test("a fitted histogram compares the same tail, including bin edges", () => {
  const bins = weights => weights.map((weight, i) => ({ value: 60 + 10 * i, weight }));
  const symmetric = fitNormalHistogram(bins([1, 4, 10, 20, 30, 20, 10, 4, 1]), 10, 125);
  assert.equal(symmetric.mean, 100);
  assert.equal(symmetric.standardDeviation, Math.sqrt(224));
  assert.equal(symmetric.observedTail, 0.05);
  close(symmetric.fittedTail, 0.047421828996807205);
  assert.deepEqual(symmetric.rows.filter(row => row.included).map(row => row.lower), [125, 135]);
  const skewed = fitNormalHistogram(bins([5, 22, 35, 17, 10, 5, 3, 2, 1]), 10, 125);
  assert.equal(skewed.observedTail, 0.03);
  close(skewed.fittedTail, 0.005907550520430247);
  const clustered = fitNormalHistogram(bins([2, 13, 28, 7, 0, 7, 28, 13, 2]), 10, 105);
  assert.equal(clustered.observedTail, 0.5);
  close(clustered.fittedTail, 0.41450669389550765);
  assert.throws(() => fitNormalHistogram(bins([1, 2, 3]), 10, 70), RangeError);
});

test("the worked scenarios match the stated raw and standardized boundaries", () => {
  close(normalSurvival(standardize(80, 70, 5)), 0.02275013194817922);
  close(normalSurvival(standardize(120, 100, 10)), 0.02275013194817922);
  close(normalInterval(standardize(-20, 0, 20), standardize(20, 0, 20)), 0.6826894921370859);
  close(normalCdf(standardize(-3, 0, 2)), 0.06680720126885809);
});

for (const [index, correct, wrong, invalid] of [
  [0, "−1", "1", "one"], [1, "2.28%", "97.72%", "2.28 pp"], [2, "68.27%", "31.73%", "68.27 pp"],
  [3, "62", "12", "sixty-two"], [4, "zero", "peak", "none"], [5, "check-tail", "fix-z", "none"],
]) {
  test("grades normal-model exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}

test("rounding the two-standard-deviation right tail down is outside the requested precision", () => {
  assert.equal(gradeExercise(lesson.exercises[1], "2.27%").status, "incorrect");
});
