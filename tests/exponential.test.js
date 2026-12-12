import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/exponential-growth-decay.js";
import { exponentialValue, growthFactor, intervalValue } from "../assets/js/exponential.js";
import { gradeExercise } from "../assets/js/grading.js";

function assertNear(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `Expected ${expected}, got ${actual}`);
}

test("a signed rate becomes the multiplier for the amount that remains", () => {
  assert.equal(growthFactor(0.2), 1.2);
  assert.equal(growthFactor(-0.2), 0.8);
  assert.equal(growthFactor(0), 1);
  assertNear(growthFactor(-0.18), 0.82);
});

test("compounding agrees with a matched fixed change on the first step and then diverges", () => {
  const compound = (rate, periods) => exponentialValue(100, growthFactor(rate), periods);
  assert.equal(compound(0.2, 0), 100);
  assert.equal(compound(0.2, 1), 120);
  assertNear(compound(0.2, 5), 248.832);
  assert.equal(compound(-0.1, 1), 90);
  assertNear(compound(-0.1, 5), 59.049);
  assert.equal(compound(0, 10), 100);
  assert.equal(exponentialValue(0, 2, 10), 0);
  assert.equal(exponentialValue(0, 2, 1024), 0);
});

test("half-lives and doubling times use elapsed time divided by interval length", () => {
  assert.deepEqual([0, 4, 8, 12].map(hours => intervalValue(100, 0.5, hours, 4)), [100, 50, 25, 12.5]);
  assert.deepEqual([0, 4, 8, 12].map(hours => intervalValue(100, 2, hours, 4)), [100, 200, 400, 800]);
  assertNear(intervalValue(100, 0.5, 6, 4), 35.35533905932738);
  assertNear(intervalValue(100, 2, 6, 4), 282.842712474619);
  assertNear(intervalValue(100, 0.5, 360, 240), intervalValue(100, 0.5, 6, 4));

  for (const factor of [0.5, 2]) {
    const half = intervalValue(1, factor, 2, 4);
    assertNear(half * half, factor);
    assertNear(intervalValue(100, factor, 7, 4) / intervalValue(100, factor, 3, 4), factor);
  }
});

test("examples and the first whole period below the threshold match independent totals", () => {
  assert.equal(exponentialValue(16, 0.75, 3), 6.75);
  assert.equal(intervalValue(800, 0.5, 18, 6), 100);
  const monthly = Math.sqrt(1250 / 800);
  assert.equal(exponentialValue(800, monthly, 3), 1562.5);
  assertNear(exponentialValue(1000, 1.1, 2), 1210);
  const amounts = [1, 2, 3, 4].map(n => exponentialValue(200, 0.8, n));
  [160, 128, 102.4, 81.92].forEach((expected, i) => assertNear(amounts[i], expected));
  assert.equal(amounts.findIndex(total => total < 100) + 1, 4);
});

test("exponential model helpers reject invalid rates, factors, times, and quantities", () => {
  for (const rate of [-1, -1.1, NaN, Infinity]) assert.throws(() => growthFactor(rate), RangeError);
  for (const inputs of [[-1, 2, 1], [100, -0.5, 1], [100, 0, 2], [100, 2, -1], [100, 2, Infinity]]) {
    assert.throws(() => exponentialValue(...inputs), RangeError);
  }
  for (const duration of [0, -1, NaN, Infinity]) {
    assert.throws(() => intervalValue(100, 0.5, 6, duration), RangeError);
  }
});

const cases = [
  ["factor-from-loss", ["0.82", "41/50"], ["0.18", "1.18"], ["82%", "41/0"]],
  ["compound-three", ["532.4", "532.4 accounts"], ["520", "484", "532"], ["532.4 USD", ""]],
  ["identify-pattern", ["same-ratio"], ["same-difference", "half"], ["90%", ""]],
  ["three-half-lives", ["80", "80 units"], ["320", "160"], ["80 hours", "80%"]],
  ["fractional-double", ["282.84", "282.84 units"], ["200", "300"], ["282.84 hours", "200 sqrt(2)"]],
  ["first-below-target", ["4", "4 periods", "4 period"], ["3", "2.5"], ["4 hours", ""]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the exponential lesson’s ${id} exercise and explain common errors`, () => {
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

test("the fractional doubling exercise requires rounding to the requested hundredth", () => {
  const exercise = lesson.exercises.find(item => item.id === "fractional-double");
  assert.equal(gradeExercise(exercise, "282.84").status, "correct");
  assert.equal(gradeExercise(exercise, "282.85").status, "incorrect");
});
