import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/logarithms-log-scales.js";
import { gradeExercise } from "../assets/js/grading.js";
import { logDistance, logarithm } from "../assets/js/logarithms.js";

function assertNear(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-10, `Expected ${expected}, got ${actual}`);
}

test("a logarithm recovers positive, negative, zero and fractional exponents", () => {
  for (const base of [0.5, 2, 3, 10, Math.E]) {
    for (const power of [-3, -0.5, 0, 0.5, 2.25, 3]) {
      assertNear(logarithm(base ** power, base), power);
    }
  }
  assertNear(logarithm(0.125, 2), -3);
  assertNear(logarithm(0.125, 0.5), 3);
  assertNear(logarithm(3, 2), 1.584962500721156);
});

test("real logarithms require positive finite inputs and a valid base", () => {
  for (const value of [0, -1, NaN, Infinity]) assert.throws(() => logarithm(value, 10), RangeError);
  for (const base of [0, 1, -2, NaN, Infinity]) assert.throws(() => logarithm(8, base), RangeError);
});

test("log distances preserve equal ratios, their direction, and consistent unit conversions", () => {
  assert.equal(logDistance(10, 100, 10), 1);
  assert.equal(logDistance(100, 1000, 10), 1);
  assert.equal(logDistance(10_000, 1000, 10), -1);
  assert.equal(logDistance(10, 10, 10), 0);
  assertNear(logDistance(0.8, 0.4, 10), -0.3010299956639812);
  assertNear(logDistance(0.4, 0.2, 10), -0.3010299956639812);
  assertNear(logDistance(0.2, 20, 10), logDistance(0.0002, 0.02, 10));
  assertNear(logDistance(800, 200, 10), -0.6020599913279624);
});

test("logged points in a geometric series have a constant slope, including decay below one", () => {
  for (const factor of [0.1, 0.5, 1, 2, 10]) {
    const positions = [0, 1, 2, 3, 4].map(n => logarithm(100 * factor ** n, 10));
    for (let n = 1; n < positions.length; n++) {
      assertNear(positions[n] - positions[n - 1], logarithm(factor, 10));
    }
  }
  assertNear(10 ** (2 / 4), Math.sqrt(10));
});

test("a log midpoint shares the ratio and a crossing time reproduces the target", () => {
  const midpoint = Math.sqrt(10 * 100);
  assertNear(logDistance(10, midpoint, 10), logDistance(midpoint, 100, 10));
  for (const [start, target, factor, time] of [[80, 320, 3, 1.261859507142915],
    [100, 500, 2, 2.321928094887362], [100, 250, 2, 1.321928094887362],
    [1000, 1500, 1.08, 5.268446244002589], [1000, 250, 0.5, 2]]) {
    const actual = logDistance(start, target, factor);
    assertNear(actual, time);
    assertNear(start * factor ** actual, target);
  }
  assert.equal((1000 * 1.08 ** 5).toFixed(2), "1469.33");
  assert.equal((1000 * 1.08 ** 6).toFixed(2), "1586.87");
});

const cases = [
  ["negative-exponent", ["-3", "−3.0"], ["3", "0.125"], ["-3 periods", "-3%"]],
  ["log-domain", ["one-tenth"], ["negative-tenth", "zero"], ["0.1", ""]],
  ["signed-log-distance", ["-0.60", "−0.6 base-10 steps"], ["0.6", "-600", "0.25"], ["-0.6%", ""]],
  ["log-midpoint", ["31.62", "31.620"], ["55", "1.5"], ["31.62 steps", ""]],
  ["slope-to-factor", ["root-ten"], ["half", "ten"], ["3.16", ""]],
  ["time-to-quadruple", ["1.26", "1.26 periods"], ["4", "2"], ["1.26 hours", ""]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the logarithms lesson’s ${id} exercise and explain common errors`, () => {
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

test("rounded logarithm answers are checked to the requested hundredth", () => {
  for (const [id, incorrect] of [["signed-log-distance", "-0.61"], ["log-midpoint", "31.63"], ["time-to-quadruple", "1.27"]]) {
    const exercise = lesson.exercises.find(item => item.id === id);
    assert.equal(gradeExercise(exercise, incorrect).status, "incorrect");
  }
});
