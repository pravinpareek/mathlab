import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/fractions-precision.js";
import { gradeExercise } from "../assets/js/grading.js";
import { compareRounding, decimalExpansion, roundDecimal } from "../assets/js/precision.js";

test("long division detects termination, a repeating block, and a clipped prefix", () => {
  const exact = decimalExpansion(3, 8, 12);
  assert.equal(exact.whole, "0");
  assert.deepEqual(exact.steps, [
    { digit: 3, remainder: 6 },
    { digit: 7, remainder: 4 },
    { digit: 5, remainder: 0 },
  ]);
  assert.equal(exact.terminated, true);
  assert.equal(exact.repeat, null);

  const mixed = decimalExpansion(7, 12, 6);
  assert.equal(mixed.terminated, false);
  assert.deepEqual(mixed.repeat, { start: 2, length: 1 });
  assert.equal(mixed.steps.map(step => step.digit).join(""), "583333");

  const fullCycle = decimalExpansion(2, 7, 6);
  assert.deepEqual(fullCycle.repeat, { start: 0, length: 6 });
  assert.equal(fullCycle.steps.map(step => step.digit).join(""), "285714");

  const prefix = decimalExpansion(7, 12, 2);
  assert.equal(prefix.repeat, null);
  assert.equal(prefix.terminated, false);
  assert.equal(prefix.steps.at(-1).remainder, 4);
  assert.deepEqual(decimalExpansion(7, 1, 6), { whole: "7", steps: [], repeat: null, terminated: true });
  assert.throws(() => decimalExpansion(1, 0, 4), RangeError);
  assert.throws(() => decimalExpansion(1, 3, -1), RangeError);
});

test("rounding uses exact decimal ties, including for negatives and carrying", () => {
  assert.equal(roundDecimal("2.675", 2), "2.68");
  assert.equal(roundDecimal("-2.675", 2), "-2.68");
  assert.equal(roundDecimal("1.235", 2), "1.24");
  assert.equal(roundDecimal("1.245", 2), "1.25");
  assert.equal(roundDecimal("1.004", 2), "1.00");
  assert.equal(roundDecimal("1.005", 2), "1.01");
  assert.equal(roundDecimal("9.995", 2), "10.00");
  assert.equal(roundDecimal("-0.0004", 2), "0.00");
  assert.equal(roundDecimal("2.6", 0), "3");
  assert.equal(roundDecimal("2.6", 3), "2.600");
  assert.equal(roundDecimal("0.9149", 3), "0.915");
  assert.equal(roundDecimal("0.9151", 3), "0.915");
  assert.throws(() => roundDecimal(2.675, 2), RangeError);
  assert.throws(() => roundDecimal("2.675", 1.5), RangeError);
});

test("rounding order and signed errors reproduce the lab and worked examples", () => {
  assert.deepEqual(compareRounding("1.004", 3, 2), {
    exact: "3.012", roundedEach: "1.00", earlyTotal: "3.00", lateTotal: "3.01",
    earlyError: "-0.012", lateError: "-0.002", difference: "-0.01",
  });
  const tied = compareRounding("1.005", 3, 2);
  assert.equal(tied.earlyTotal, "3.03");
  assert.equal(tied.lateTotal, "3.02");
  assert.equal(tied.earlyError, "0.015");
  assert.equal(tied.lateError, "0.005");
  assert.equal(compareRounding("-1.005", 3, 2).difference, "-0.01");
  const tasks = compareRounding("2.45", 8, 0);
  assert.equal(tasks.exact, "19.60");
  assert.equal(tasks.earlyTotal, "16");
  assert.equal(tasks.lateTotal, "20");
  assert.equal(compareRounding("0.335", 5, 2).difference, "0.02");
  assert.equal(compareRounding("1.005", 1, 2).difference, "0.00");
  assert.equal(compareRounding("1.004", 3, 3).lateError, "0.000");
  assert.throws(() => compareRounding("1.004", -1, 2), RangeError);
});

const cases = [
  ["terminating", ["twenty"], ["seven", "twelve"], ["", "3/20"]],
  ["fraction", ["3/8", "375/1000", "6 / 16", "−3/-8"], ["3/10", "375/100"], ["0.375", "3/0", "3/8/1", "3.0/8"]],
  ["remainder", ["4", "4.0"], ["8", "10"], ["4/1", "r 4"]],
  ["tie", ["2.68", "2.680"], ["2.67", "2.675"], ["2,68", "2.68 s"]],
  ["bound", ["0.005", ".005 s"], ["0.01", "0.0005"], ["5 ms", "0.005 USD"]],
  ["order", ["0.02", "$0.02", "0.02 USD"], ["0.025", "0"], ["2 cents", "0.02 EUR"]],
];

for (const [id, correct, wrong, invalid] of cases) {
  test(`grade the Lesson 3 ${id} exercise and explain common errors`, () => {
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

test("fraction grading distinguishes adjacent integer numerators beyond binary float precision", () => {
  const exercise = lesson.exercises.find(item => item.id === "fraction");
  assert.equal(gradeExercise(exercise, "9007199254740993/24019198012642648").status, "correct");
  assert.equal(gradeExercise(exercise, "9007199254740992/24019198012642648").status, "incorrect");
});
