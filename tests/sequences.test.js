import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/sequences-geometric-sums.js";
import { gradeExercise } from "../assets/js/grading.js";
import { arithmeticTerm, geometricLimit, geometricRemainder, geometricSum, geometricTerm } from "../assets/js/sequences.js";

function assertNear(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-10 * Math.max(1, Math.abs(expected)), `Expected ${expected}, got ${actual}`);
}

test("the first term has index one and geometric terms can stay constant or change sign", () => {
  assert.deepEqual([1, 2, 3, 6].map(n => arithmeticTerm(8, 4, n)), [8, 12, 16, 28]);
  assert.deepEqual([1, 2, 3, 6].map(n => geometricTerm(8, 1.5, n)), [8, 12, 18, 60.75]);
  assert.deepEqual([1, 2, 3, 4].map(n => geometricTerm(1, -0.5, n)), [1, -0.5, 0.25, -0.125]);
  assert.equal(geometricTerm(8, 0, 1), 8);
  assert.equal(geometricTerm(8, 0, 2), 0);
  assert.equal(geometricTerm(9, 1, 6), 9);
});

test("finite geometric sums agree with repeated addition including zero, one and negative ratios", () => {
  for (const ratio of [-1.25, -1, -0.5, 0, 0.5, 0.75, 1, 1.25, 3]) {
    let term = 4;
    let total = 0;
    assert.equal(geometricSum(4, ratio, 0), 0);
    for (let n = 1; n <= 12; n++) {
      total += term;
      assertNear(geometricSum(4, ratio, n), total);
      term *= ratio;
    }
  }
  assert.equal(geometricSum(9, 1, 6), 54);
  assert.equal(geometricSum(1, -1, 12), 0);
});

test("sums retain precision when the ratio is very close to either boundary", () => {
  for (const ratio of [1 + Number.EPSILON, 1 - Number.EPSILON, -1 + Number.EPSILON, -1 - Number.EPSILON]) {
    const paired = ratio < 0 ? 1 + ratio : 1;
    const count = ratio < 0 ? 5000 : 10000;
    const step = ratio < 0 ? ratio * ratio : ratio;
    let power = 1;
    let expected = 0;
    for (let i = 0; i < count; i++) {
      expected += paired * power;
      power *= step;
    }
    const actual = geometricSum(1, ratio, 10000);
    assert.ok(Math.abs(actual / expected - 1) < 1e-10);
  }
});

test("geometric limits and signed tails distinguish convergence from divergence", () => {
  assert.equal(geometricLimit(1, 0.5), 2);
  assert.equal(geometricRemainder(1, 0.5, 4), 0.125);
  assert.equal(geometricRemainder(1, 0.5, 8), 0.0078125);
  assertNear(geometricSum(1, -0.5, 3), 0.75);
  assertNear(geometricSum(1, -0.5, 4), 0.625);
  assertNear(geometricLimit(1, -0.5), 2 / 3);
  assertNear(geometricRemainder(1, -0.5, 3), -1 / 12);
  assertNear(geometricRemainder(1, -0.5, 4), 1 / 24);
  assert.equal(geometricRemainder(8, 0, 0), 8);
  assert.equal(geometricRemainder(8, 0, 1), 0);
  for (const ratio of [-1.25, -1, 1, 1.25]) {
    assert.equal(geometricLimit(1, ratio), null);
    assert.equal(geometricRemainder(1, ratio, 5), null);
    assert.equal(geometricLimit(0, ratio), 0);
  }
});

test("the worked examples give the cited schedule, wait, cohort, and discounted totals", () => {
  assertNear(geometricSum(0.08, 0.5, 4), 0.15);
  assertNear(geometricRemainder(0.08, 0.5, 4), 0.01);
  assertNear(geometricSum(1, 2, 4), 15);
  assertNear(geometricSum(1, 2, 5), 31);
  assertNear(geometricSum(1000, 0.8, 4), 2952);
  assertNear(geometricLimit(1000, 0.8), 5000);
  assert.equal(geometricSum(100 / 1.10, 1 / 1.10, 3).toFixed(2), "248.69");
});

test("series helpers reject fractional or negative counts and non-finite inputs", () => {
  for (const count of [-1, 1.5, Infinity]) {
    assert.throws(() => geometricSum(1, 0.5, count), RangeError);
    assert.throws(() => geometricRemainder(1, 0.5, count), RangeError);
  }
  assert.throws(() => arithmeticTerm(8, 4, 0), RangeError);
  assert.throws(() => geometricTerm(8, 2, 0), RangeError);
  assert.throws(() => geometricLimit(8, NaN), RangeError);
});

const cases = [
  ["arithmetic-index", ["19", "19.0"], ["22", "15"], ["19%", ""]],
  ["geometric-last-term", ["48", "48.0"], ["96", "93"], ["3×2^4", "48 units"]],
  ["geometric-four-term-total", ["160", "160.0"], ["108", "484"], ["160 terms", ""]],
  ["ratio-one-total", ["54", "54.0"], ["9", "0"], ["54%", ""]],
  ["remaining-tail", ["1", "1.0"], ["15", "16"], ["1 term", ""]],
  ["alternating-limits", ["only-half"], ["both", "neither"], ["2/3", ""]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the sequences lesson’s ${id} exercise and explain common errors`, () => {
    const exercise = lesson.exercises.find(item => item.id === id);
    for (const value of correct) assert.equal(gradeExercise(exercise, value).status, "correct", value);
    for (const value of incorrect) {
      const result = gradeExercise(exercise, value);
      assert.equal(result.status, "incorrect", value);
      assert.ok(result.feedback, `Expected targeted feedback for ${value}`);
    }
    for (const value of invalid) assert.equal(gradeExercise(exercise, value).status, "invalid", value);
  });
}
