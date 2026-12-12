import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/inequalities-ranges.js";
import { gradeExercise } from "../assets/js/grading.js";
import {
  inRange, integerBounds, intersectRanges, minimumMarginPrice, scaledRelation, solveLinearInequality,
} from "../assets/js/inequalities.js";

const interval = (lower, upper, includeLower, includeUpper) => ({ lower, upper, includeLower, includeUpper });

test("multiplying by a negative reverses order and keeps endpoint strictness", () => {
  for (const [before, after] of [["<", ">"], ["≤", "≥"], [">", "<"], ["≥", "≤"]]) {
    assert.equal(scaledRelation(before, -2), after);
    assert.equal(scaledRelation(before, 2), before);
  }
  assert.throws(() => scaledRelation("≤", 0), RangeError);
  assert.throws(() => scaledRelation("?", 2), RangeError);
});

test("linear inequalities keep exactly the values that satisfy the original rule", () => {
  const negative = solveLinearInequality(-2, 14, "≤", 6);
  assert.deepEqual(negative, interval(4, Infinity, true, false));
  const positive = solveLinearInequality(9, 45, "<", 180);
  assert.deepEqual(positive, interval(-Infinity, 15, false, false));
  for (const x of [0, 3, 4, 5, 14, 15, 16]) {
    assert.equal(inRange(negative, x), 14 - 2 * x <= 6);
    assert.equal(inRange(positive, x), 45 + 9 * x < 180);
  }
  assert.deepEqual(solveLinearInequality(-15, 90, "≤", 45), interval(3, Infinity, true, false));
  assert.deepEqual(solveLinearInequality(0, 5, "≤", 5), interval(-Infinity, Infinity, false, false));
  assert.equal(solveLinearInequality(0, 5, "<", 5), null);
});

test("intersection preserves strict endpoints, singletons, and empty ranges", () => {
  assert.deepEqual(intersectRanges(interval(24, 32, true, true), interval(27, 35, false, true)),
    interval(27, 32, false, true));
  const floor = solveLinearInequality(1, 0, "≥", 24);
  assert.deepEqual(intersectRanges(floor, solveLinearInequality(1, 0, "<", 30)), interval(24, 30, true, false));
  assert.deepEqual(intersectRanges(floor, solveLinearInequality(1, 0, "≤", 24)), interval(24, 24, true, true));
  assert.equal(intersectRanges(floor, solveLinearInequality(1, 0, "<", 24)), null);
  assert.equal(intersectRanges(floor, solveLinearInequality(1, 0, "≤", 23)), null);
  assert.equal(intersectRanges(null, floor), null);
});

test("discrete choices respect open limits whether endpoints are whole numbers or fractional", () => {
  assert.deepEqual(integerBounds(interval(24, 30, true, false)), { lower: 24, upper: 29 });
  assert.deepEqual(integerBounds(interval(24, 30.25, false, false)), { lower: 25, upper: 30 });
  assert.deepEqual(integerBounds(interval(-2, 1, false, false)), { lower: -1, upper: 0 });
  assert.deepEqual(integerBounds(interval(24, 24, true, true)), { lower: 24, upper: 24 });
  assert.equal(integerBounds(interval(22.5, 23, true, false)), null);
  assert.equal(integerBounds(null), null);
});

test("margin prices use selling price as the denominator and round up to the next cent", () => {
  assert.equal(minimumMarginPrice(18, 25), 24);
  assert.equal(minimumMarginPrice(18, 20), 22.5);
  assert.equal(Math.ceil(minimumMarginPrice(1700, 30)), 2429);
  assert.equal(Math.ceil(minimumMarginPrice(1900, 30)), 2715);
  assert.ok(0.70 * 27.14 < 19);
  assert.ok(0.70 * 27.15 >= 19);
  assert.throws(() => minimumMarginPrice(18, 100), RangeError);
  assert.throws(() => minimumMarginPrice(0, 25), RangeError);
});

test("worked examples agree with independent checks at and around their boundaries", () => {
  const summaries = solveLinearInequality(0.08, 15, "≤", 25);
  assert.equal(summaries.upper, 125);
  assert.equal(inRange(summaries, 125), true);
  assert.equal(inRange(summaries, 130), false);
  assert.equal(15 + 0.08 * 125, 25);

  const latency = intersectRanges(solveLinearInequality(-30, 240, "≤", 120), interval(0, 6, true, true));
  assert.deepEqual(integerBounds(latency), { lower: 4, upper: 6 });
  assert.equal(240 - 30 * 4, 120);

  const minimumOrder = solveLinearInequality(1, 0, "≥", 25);
  assert.deepEqual(integerBounds(intersectRanges(minimumOrder, solveLinearInequality(3, 100, "≤", 175))),
    { lower: 25, upper: 25 });
  assert.equal(intersectRanges(minimumOrder, solveLinearInequality(3, 100, "<", 175)), null);
});

const cases = [
  ["translate", ["strict"], ["closed", "floor"], ["", "45+9n<180"]],
  ["reverse", ["at-least"], ["at-most", "greater"], ["4", ""]],
  ["whole-count", ["6", "6 items"], ["7 items", "56"], ["6 USD", "6.0.0"]],
  ["cent-price", ["27.15", "$27.15", "27.15 USD"], ["27.14", "24.7"], ["27.15 EUR", "27,15"]],
  ["overlap", ["intersection"], ["closed", "union"], ["", "(27, 32]"]],
  ["empty", ["none"], ["singleton", "left"], ["", "24"]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the inequalities lesson’s ${id} exercise and explain common errors`, () => {
    const exercise = lesson.exercises.find(item => item.id === id);
    for (const value of correct) assert.equal(gradeExercise(exercise, value).status, "correct", value);
    for (const value of incorrect) {
      const result = gradeExercise(exercise, value);
      assert.equal(result.status, "incorrect", value);
      assert.ok(result.feedback, `Expected specific feedback for ${value}`);
    }
    for (const value of invalid) assert.equal(gradeExercise(exercise, value).status, "invalid", value);
  });
}
