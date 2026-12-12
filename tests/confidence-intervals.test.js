import test from "node:test";
import assert from "node:assert/strict";
import { meanConfidenceInterval, normalCriticalValue, simulateMeanIntervals } from "../assets/js/confidence-intervals.js";
import { seededRandom } from "../assets/js/simulation-random.js";
import { lesson } from "../assets/js/content/confidence-coverage.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (a, b, tolerance = 1e-8) => assert.ok(Math.abs(a - b) < tolerance, a + " differs from " + b);

test("the two-sided critical values match independent normal reference values", () => {
  close(normalCriticalValue(0.8), 1.2815515655446004);
  close(normalCriticalValue(0.9), 1.6448536269514722);
  close(normalCriticalValue(0.95), 1.9599639845400536);
  close(normalCriticalValue(0.99), 2.5758293035489);
  assert.throws(() => normalCriticalValue(1), RangeError);
  assert.throws(() => meanConfidenceInterval(100, 0, 16, 0.95), RangeError);
});

test("interval estimates center on the mean and change size with n and confidence", () => {
  const first = meanConfidenceInterval(104, 12, 36, 0.95);
  const larger = meanConfidenceInterval(104, 12, 144, 0.95);
  assert.equal(first.standardError, 2);
  close(first.lower, 100.0800720309);
  close(first.upper, 107.9199279691);
  close((first.lower + first.upper) / 2, 104);
  close(larger.margin, first.margin / 2);
  assert.ok(meanConfidenceInterval(104, 12, 36, 0.99).margin > first.margin);
});

const setting = { populationMean: 100, populationSD: 10, bias: 0, n: 25, level: 0.95, repetitions: 1000 };

test("simulated coverage counts correct endpoints and distinguishes sampling bias", () => {
  const unbiased = simulateMeanIntervals(setting, seededRandom(542));
  const biased = simulateMeanIntervals({ ...setting, bias: 4 }, seededRandom(542));
  close(unbiased.expectedCoverage, 0.95);
  close(biased.expectedCoverage, 0.484, 0.0001);
  assert.equal(unbiased.covered, unbiased.intervals.filter(({ lower, upper }) => lower <= 100 && 100 <= upper).length);
  assert.equal(biased.covered, biased.intervals.filter(({ lower, upper }) => lower <= 100 && 100 <= upper).length);
  assert.ok(unbiased.covered / 1000 > 0.9);
  assert.ok(biased.covered / 1000 < 0.55);
  assert.deepEqual(unbiased.intervals.slice(0, 50), simulateMeanIntervals({ ...setting, repetitions: 50 }, seededRandom(542)).intervals);
});

test("the applications match the sample spreads and interval endpoints", () => {
  const audit = meanConfidenceInterval(40, 12, 36, 0.95);
  assert.equal(audit.standardError, 2);
  assert.equal(audit.lower.toFixed(2), "36.08");
  assert.equal(audit.upper.toFixed(2), "43.92");
  const benchmark = meanConfidenceInterval(50, 8, 64, 0.95);
  assert.equal(benchmark.standardError, 1);
  assert.equal(benchmark.upper.toFixed(2), "51.96");
  assert.equal(meanConfidenceInterval(14, 6, 36, 0.90).upper.toFixed(2), "15.64");
  assert.equal(meanConfidenceInterval(2, 10, 100, 0.95).lower.toFixed(2), "0.04");
});

for (const [index, correct, wrong, invalid] of [
  [0, "3.92", "2", "3.92%"], [1, "100.08", "107.92", "100.08%"], [2, "3.92", "1.96", "three"],
  [3, "5%", "10%", "5 pp"], [4, "repeated", "exact-count", "none"], [5, "miss", "nominal", "unknown"],
]) {
  test("grades confidence interval exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
