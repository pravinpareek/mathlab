import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/linear-piecewise.js";
import { affineValue } from "../assets/js/functions.js";
import { gradeExercise } from "../assets/js/grading.js";
import { exampleTier, graduatedPrice, volumePrice } from "../assets/js/piecewise.js";

test("graduated pricing keeps the first tier and both expressions meet at the breakpoint", () => {
  for (const [usage, price] of [[0, 25], [9, 70], [10, 75], [10.5, 76], [11, 77], [14, 83]]) {
    assert.equal(graduatedPrice(usage, exampleTier), price);
  }
  assert.equal(graduatedPrice(11, exampleTier) - graduatedPrice(9, exampleTier), 7);
});

test("the all-units rule includes the breakpoint in the first tier and then reprices every unit", () => {
  for (const [usage, price] of [[0, 25], [9.5, 72.5], [10, 75], [10.5, 46], [11, 47]]) {
    assert.equal(volumePrice(usage, exampleTier), price);
  }
  for (const usage of [10, 11, 20]) {
    const singleRate = { ...exampleTier, nextRate: 5 };
    assert.equal(volumePrice(usage, singleRate), 25 + 5 * usage);
    assert.equal(graduatedPrice(usage, singleRate), 25 + 5 * usage);
  }
});

test("the flat and graduated plans trade places at the crossover, which moves with the breakpoint", () => {
  for (const [breakpoint, crossover, cost] of [[10, 20, 95], [12, 23, 107], [15, 27.5, 125]]) {
    const plan = { ...exampleTier, breakpoint };
    const flat = usage => affineValue(15, 4, usage);
    assert.ok(crossover > breakpoint);
    assert.equal(flat(crossover), cost);
    assert.equal(graduatedPrice(crossover, plan), cost);
    assert.ok(flat(crossover - 0.5) < graduatedPrice(crossover - 0.5, plan));
    assert.ok(flat(crossover + 0.5) > graduatedPrice(crossover + 0.5, plan));
  }
});

test("the graduated model supports capped throughput, fractional rates, and rising commissions", () => {
  const throughput = { fixed: 0, breakpoint: 4, firstRate: 50, nextRate: 0 };
  assert.deepEqual([3, 4, 5].map(count => graduatedPrice(count, throughput)), [150, 200, 200]);
  const storage = { fixed: 10, breakpoint: 50, firstRate: 0.4, nextRate: 0.2 };
  assert.deepEqual([50, 80].map(usage => graduatedPrice(usage, storage)), [30, 36]);
  assert.equal(graduatedPrice(80, storage) / 80, 0.45);
  const commission = { fixed: 0, breakpoint: 20, firstRate: 2, nextRate: 5 };
  assert.deepEqual([20, 24].map(count => graduatedPrice(count, commission)), [40, 60]);
});

test("tier rules reject invalid usage and rates", () => {
  for (const price of [graduatedPrice, volumePrice]) {
    for (const usage of [-1, NaN, Infinity]) assert.throws(() => price(usage, exampleTier), RangeError);
    assert.throws(() => price(10, { ...exampleTier, breakpoint: -1 }), RangeError);
    assert.throws(() => price(10, { ...exampleTier, nextRate: Infinity }), RangeError);
  }
});

const cases = [
  ["constant-rate", ["9", "$9", "9 USD"], ["39", "3"], ["9%", "9 EUR"]],
  ["graduated-total", ["83", "$83.00", "83 USD"], ["53", "58"], ["83 GB", ""]],
  ["cross-boundary", ["seven"], ["four", "ten"], ["7", ""]],
  ["crossover", ["20", "20 units", "20 unit"], ["10", "15", "-10"], ["20 USD", "$20"]],
  ["all-units", ["47", "$47.00", "47 USD"], ["77", "45"], ["47 EUR", ""]],
  ["graph-boundary", ["filled-fifty"], ["filled-fifty-eight", "both-filled"], ["50", ""]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test("grade the piecewise lesson’s " + id + " exercise and explain common errors", () => {
    const exercise = lesson.exercises.find(item => item.id === id);
    for (const value of correct) assert.equal(gradeExercise(exercise, value).status, "correct", value);
    for (const value of incorrect) {
      const result = gradeExercise(exercise, value);
      assert.equal(result.status, "incorrect", value);
      assert.ok(result.feedback, "Expected targeted feedback for " + value);
    }
    for (const value of invalid) assert.equal(gradeExercise(exercise, value).status, "invalid", value);
  });
}
