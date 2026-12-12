import test from "node:test";
import assert from "node:assert/strict";
import { combinedRate, effectiveAnnualRate, equivalentConstantRate, equivalentPeriodRate } from "../assets/js/compounding.js";
import { lesson } from "../assets/js/content/compounding-effective-rates.js";
import { gradeExercise } from "../assets/js/grading.js";

function assertNear(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${expected}, got ${actual}`);
}

test("a nominal annual quote compounds its periodic rate once per posting", () => {
  for (const [postings, expected] of [[1, 0.12], [2, 0.1236], [4, 0.12550881], [12, 0.12682503013196972]]) {
    assertNear(effectiveAnnualRate(0.12, postings), expected);
  }
  assertNear(effectiveAnnualRate(-0.12, 4), -0.11470719);
  assertNear(effectiveAnnualRate(0, 12), 0);
  assertNear(effectiveAnnualRate(1e-15, 12), 1e-15, 1e-29);
});

test("equivalent rates give the same annual result when compounded over equal intervals", () => {
  assertNear(equivalentPeriodRate(0.21, 2), 0.10);
  assertNear(equivalentPeriodRate(-0.36, 2), -0.20);
  assertNear(equivalentPeriodRate(0, 12), 0);
  for (const periodic of [-0.10, -0.005, 0.01, 0.05]) {
    const annual = effectiveAnnualRate(12 * periodic, 12);
    assertNear(equivalentPeriodRate(annual, 12), periodic);
  }
});

test("successive growth rates multiply factors, and reordering preserves the final result", () => {
  assertNear(combinedRate([0.5, -0.5]), -0.25);
  assertNear(combinedRate([-0.5, 0.5]), -0.25);
  assertNear(combinedRate([0.2, -0.2]), -0.04);
  assertNear(combinedRate([0.25, -0.2]), 0);
  assertNear(combinedRate([0.10, -0.05, 0.02]), 0.0659);
  assert.equal(combinedRate([]), 0);
});

test("the equivalent constant rate reproduces the total for gains, losses and unchanged values", () => {
  for (const [rates, expected] of [[[0.5, -0.5], -0.1339745962155614], [[0.44, 0], 0.2],
    [[-0.2, -0.2], -0.2], [[0, 0], 0]]) {
    const equivalent = equivalentConstantRate(rates);
    assertNear(equivalent, expected);
    assertNear((1 + equivalent) ** rates.length, 1 + combinedRate(rates));
  }
});

test("worked examples compare equivalent horizons and round only the result", () => {
  assertNear(400 * (1 + combinedRate([-0.25, -0.20])), 240);
  assertNear(equivalentConstantRate([-0.25, -0.20]), -0.2254033307585166);
  assertNear(1000 * (1 + combinedRate([0.01, 0.01, 0.01, 0.01])), 1040.60401);
  assertNear(combinedRate([0.04, 0.04]) - 0.08, 0.0016);
  assertNear(combinedRate([0.049, 0.049]), 0.100401);
  assert.equal((1000 * (1 + effectiveAnnualRate(0.12, 12))).toFixed(2), "1126.83");
  assert.equal((1000 * (1 + effectiveAnnualRate(0.12, 4))).toFixed(2), "1125.51");
});

test("rate conversion rejects invalid frequencies and nonpositive growth factors", () => {
  for (const periods of [0, -2, 1.5, Infinity]) {
    assert.throws(() => effectiveAnnualRate(0.12, periods), RangeError);
    assert.throws(() => equivalentPeriodRate(0.21, periods), RangeError);
  }
  assert.throws(() => effectiveAnnualRate(-4, 4), RangeError);
  assert.throws(() => effectiveAnnualRate(NaN, 12), RangeError);
  assert.throws(() => equivalentPeriodRate(-1, 2), RangeError);
  assert.throws(() => combinedRate([0.1, -1]), RangeError);
  assert.throws(() => equivalentConstantRate([]), RangeError);
});

const cases = [
  ["periodic-from-nominal", ["4.5", "4.5%"], ["18", "1.5"], ["4.5 pp", ""]],
  ["effective-annual-monthly", ["12.68", "12.68%"], ["12", "1", "112.68"], ["12.68 USD", ""]],
  ["effective-to-periodic", ["10", "10%"], ["10.5", "21"], ["10 pp", ""]],
  ["gain-then-loss", ["-4", "−4%"], ["0", "4", "96"], ["-4 USD", ""]],
  ["equivalent-two-periods", ["20", "20%"], ["22", "44"], ["20 periods", ""]],
  ["compare-six-month-rates", ["b-higher"], ["a-higher", "same"], ["B", ""]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the compounding lesson’s ${id} exercise and explain common errors`, () => {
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

test("the effective annual exercise grades to the requested hundredth of a percent", () => {
  const exercise = lesson.exercises.find(item => item.id === "effective-annual-monthly");
  assert.equal(gradeExercise(exercise, "12.67").status, "incorrect");
  assert.equal(gradeExercise(exercise, "12.69").status, "incorrect");
});
