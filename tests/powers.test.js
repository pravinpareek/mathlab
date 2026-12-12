import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/powers-magnitude.js";
import { gradeExercise } from "../assets/js/grading.js";
import { scalingComparison, scientificParts, scientificValue } from "../assets/js/powers.js";

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) <= 4 * Number.EPSILON * Math.abs(expected));

test("scientific notation normalizes across decade boundaries", () => {
  assert.deepEqual(scientificParts(0.000072), { coefficient: 7.2, exponent: -5 });
  assert.deepEqual(scientificParts(12, 5), { coefficient: 1.2, exponent: 6 });
  assert.deepEqual(scientificParts(9.999999999999998), { coefficient: 9.999999999999998, exponent: 0 });
  assert.deepEqual(scientificParts(10), { coefficient: 1, exponent: 1 });
  assert.equal(scientificValue(1, 0), 1);
  assert.equal(scientificValue(1, -3), 0.001);
  near(scientificValue(4.2, 3) / scientificValue(4.2, -3), 1_000_000);
  assert.equal(scientificValue(13.5, 9), 13_500_000_000);
  assert.equal(scientificValue(5, -324), Number.MIN_VALUE);
  assert.throws(() => scientificParts(0), RangeError);
  assert.throws(() => scientificParts(Infinity), RangeError);
  assert.throws(() => scientificValue(1, 309), RangeError);
  assert.throws(() => scientificValue(1, -324), RangeError);
});

test("unit arithmetic reproduces storage, time and cost estimates", () => {
  const weights = scientificValue(3, 8) * 2;
  assert.equal(weights, 600_000_000);
  assert.equal(weights / 1e6, 600);
  assert.equal(scientificValue(1.2, 9) * 2 / 1e9, 2.4);

  near(1000 ** 2 * 1e-5, 10);
  near(10_000 ** 2 * 1e-5, 1000);
  assert.equal(16 * 60 + 40, 1000);
  assert.equal(scientificValue(1.8, 6) * 30 * 250 / 1e9, 13.5);
  assert.equal(scientificValue(6, 8) / 1e6 * 2.5, 1500);
  assert.equal(scientificValue(6, 9) / 1e6 * 2.5, 15_000);
});

test("the workload model applies independent linear and quadratic factors", () => {
  assert.deepEqual(scalingComparison(1, 2), {
    linear: { factor: 1, time: 2 }, quadratic: { factor: 1, time: 2 },
  });
  assert.deepEqual(scalingComparison(10, 2), {
    linear: { factor: 10, time: 20 }, quadratic: { factor: 100, time: 200 },
  });
  assert.equal(scalingComparison(100, 2).quadratic.time, 20_000);
  assert.equal(scalingComparison(10, 8).quadratic.time, 800);
  assert.equal(scalingComparison(0.5, 8).quadratic.time, 2);
  assert.throws(() => scalingComparison(0, 2), RangeError);
  assert.throws(() => scalingComparison(10, -1), RangeError);
});

const cases = [
  ["reciprocal", ["reciprocal"], ["negative", "three"], ["", "0.001"]],
  ["normalize", ["7.2e-5", "7.20E−05", "7.2 × 10^-5", "7.2 × 10⁻⁵"], ["72e-6", "7.2e-4", "7.2e5"], ["0.000072", "7.2e-5.5", "7.2e9007199254740993", "7.2 × 2^-5"]],
  ["product", ["1.2e6", "1.20 x 10^+6", "1.2*10^6", "1.2×10⁶"], ["12e5", "1.2e5", "1.2e7"], ["1200000", "1.2e", "1.2×10⁺⁻⁶"]],
  ["ratio", ["2000", "2,000×"], ["1000", "2", "3"], ["2,00×", "2000 ms"]],
  ["decade", ["adjacent"], ["tenfold", "same"], ["", "factor"]],
  ["pairwise", ["800", "800 ms"], ["80 ms", "100"], ["0.8 s", "800%"]],
];

for (const [id, correct, wrong, invalid] of cases) {
  test(`grade the Lesson 4 ${id} exercise with targeted feedback`, () => {
    const exercise = lesson.exercises.find(item => item.id === id);
    for (const value of correct) assert.equal(gradeExercise(exercise, value).status, "correct", value);
    for (const value of wrong) {
      const result = gradeExercise(exercise, value);
      assert.equal(result.status, "incorrect", value);
      assert.ok(result.feedback, `Expected targeted feedback for ${value}`);
    }
    for (const value of invalid) assert.equal(gradeExercise(exercise, value).status, "invalid", value);
  });
}
