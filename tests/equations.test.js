import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/symbols-equations.js";
import { applyEquationStep, compareCost, solveLinear } from "../assets/js/equations.js";
import { gradeExercise } from "../assets/js/grading.js";

test("both orders of reversible moves preserve the original solution", () => {
  const initial = { rate: 12, fixed: 48, target: 144 };
  const subtracted = applyEquationStep(initial, "subtract", 48);
  const divided = applyEquationStep(initial, "divide", 12);
  assert.deepEqual(subtracted, { rate: 12, fixed: 0, target: 96 });
  assert.deepEqual(divided, { rate: 1, fixed: 4, target: 12 });
  const isolated = { rate: 1, fixed: 0, target: 8 };
  assert.deepEqual(applyEquationStep(subtracted, "divide", 12), isolated);
  assert.deepEqual(applyEquationStep(divided, "subtract", 4), isolated);
  for (const state of [initial, subtracted, divided, isolated]) {
    assert.deepEqual(solveLinear(state.rate, state.fixed, state.target), { kind: "one", value: 8 });
  }
});

test("one-sided changes can break the original equality and division by zero is rejected", () => {
  const initial = { rate: 12, fixed: 48, target: 144 };
  const leftOnly = applyEquationStep(initial, "subtract", 48, false);
  assert.deepEqual(leftOnly, { rate: 12, fixed: 0, target: 144 });
  assert.equal(compareCost(leftOnly.rate, leftOnly.fixed, 8, leftOnly.target).difference, -48);
  const dividedLeft = applyEquationStep(initial, "divide", 12, false);
  assert.deepEqual(dividedLeft, { rate: 1, fixed: 4, target: 144 });
  assert.throws(() => applyEquationStep(initial, "divide", 0), RangeError);
  assert.throws(() => applyEquationStep(initial, "subtract", NaN), RangeError);
});

test("substitution checks positive, negative, and zero differences", () => {
  assert.deepEqual(compareCost(9, 24, 5, 87), { total: 69, difference: -18 });
  assert.deepEqual(compareCost(9, 24, 7, 87), { total: 87, difference: 0 });
  assert.deepEqual(compareCost(9, 24, 7, 86), { total: 87, difference: 1 });
  assert.deepEqual(compareCost(9, 24, 6, 86), { total: 78, difference: -8 });
  assert.deepEqual(compareCost(9, 24, 14, 144), { total: 150, difference: 6 });
  assert.equal(solveLinear(9, 24, 86).value, 62 / 9);
});

test("linear models reproduce the worked examples and handle a zero or negative coefficient", () => {
  assert.deepEqual(solveLinear(0.05, 15, 40), { kind: "one", value: 500 });
  assert.deepEqual(compareCost(0.05, 15, 500, 40), { total: 40, difference: 0 });
  const crossover = solveLinear(8 - 4, 20, 44).value;
  assert.equal(crossover, 6);
  assert.equal(compareCost(8, 20, crossover, 68).difference, 0);
  assert.equal(compareCost(4, 44, crossover, 68).difference, 0);
  assert.equal(solveLinear(5, 12, 44).value, 6.4);
  assert.equal(compareCost(5, 12, 6, 44).total, 42);
  assert.equal(compareCost(5, 12, 7, 44).total, 47);
  assert.deepEqual(solveLinear(-4, 44, 20), { kind: "one", value: 6 });
  assert.deepEqual(solveLinear(0, 10, 14), { kind: "none" });
  assert.deepEqual(solveLinear(0, 10, 10), { kind: "all" });
  assert.throws(() => solveLinear(Infinity, 10, 10), RangeError);
});

const cases = [
  ["translate", ["correct-model"], ["wrong-rate", "all-variable"], ["", "18+7x=74"]],
  ["isolate", ["8", "8 seats", " +8.00 "], ["56", "7 seats"], ["8 USD", "x = 8"]],
  ["two-plans", ["5", "5 units"], ["20 units", "4"], ["5 USD", "5.0.0"]],
  ["residual", ["-18", "−18 USD", "$-18"], ["69 USD", "18"], ["18%", "−18 EUR"]],
  ["whole-number", ["no-count"], ["round-down", "fractional"], ["4", ""]],
  ["same-rate", ["never"], ["all", "four"], ["0", ""]],
];

for (const [id, correct, wrong, invalid] of cases) {
  test(`grade the equation lesson’s ${id} exercise and explain common errors`, () => {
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
