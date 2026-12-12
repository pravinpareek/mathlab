import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/functions-graphs.js";
import { affineValue, priceAt, priceDomains, slopeBetween } from "../assets/js/functions.js";
import { gradeExercise } from "../assets/js/grading.js";

test("whole seats quote only allowed integer inputs, including the two boundaries", () => {
  const quote = seats => priceAt(seats, 20, 5, priceDomains.seats);
  assert.equal(quote(0), 20);
  assert.equal(quote(6), 50);
  assert.equal(quote(8), 60);
  assert.equal(quote(10), 70);
  for (const invalid of [-1, 6.5, 11, 12, NaN, Infinity]) assert.equal(quote(invalid), null);
  assert.deepEqual(Array.from({ length: 11 }, (_, seats) => quote(seats)),
    [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70]);
});

test("fractional hours and the open pilot endpoint change the attainable prices", () => {
  const hours = input => priceAt(input, 20, 5, priceDomains.hours);
  const pilot = input => priceAt(input, 20, 5, priceDomains.pilot);
  assert.equal(hours(0), 20);
  assert.equal(hours(6.5), 52.5);
  assert.equal(hours(8.25), 61.25);
  assert.equal(hours(10), 70);
  assert.equal(hours(12), null);
  assert.equal(pilot(0), null);
  assert.equal(pilot(0.5), 22.5);
  assert.equal(pilot(8), 60);
  assert.equal(pilot(8.5), null);
  assert.equal(affineValue(20, 5, 12), 80);
});

test("the fixed fee shifts the graph and the slope measures the change per unit", () => {
  for (const x of [0, 6, 8, 10]) {
    assert.equal(affineValue(25, 5, x) - affineValue(20, 5, x), 5);
    assert.equal(affineValue(20, 7, x) - affineValue(20, 5, x), 2 * x);
  }
  assert.equal(slopeBetween({ x: 6, y: 50 }, { x: 8, y: 60 }), 5);
  assert.equal(slopeBetween({ x: 5, y: 55 }, { x: 2, y: 34 }), 7);
  assert.equal(slopeBetween({ x: 1, y: 4 }, { x: 2, y: 4 }), 0);
  assert.throws(() => slopeBetween({ x: 2, y: 4 }, { x: 2, y: 8 }), RangeError);
});

test("worked latency and savings models reproduce the plotted points", () => {
  const testedBatches = { ...priceDomains.seats, lower: 1, upper: 8, unit: "jobs" };
  assert.equal(priceAt(4, 40, 3, testedBatches), 52);
  assert.equal(priceAt(0, 40, 3, testedBatches), null);
  const months = { ...priceDomains.seats, upper: 6, unit: "months" };
  assert.equal(priceAt(0, 100, 30, months), 100);
  assert.equal(priceAt(6, 100, 30, months), 280);
  assert.equal(priceAt(3.5, 100, 30, months), null);
});

const cases = [
  ["point", ["price"], ["swapped", "rate"], ["50", ""]],
  ["evaluate", ["46", "$46", "46 USD"], ["28", "25 USD"], ["46 EUR", "46.0.0"]],
  ["domain", ["ten"], ["fractional", "above"], ["", "10"]],
  ["slope", ["7", "7 USD/seat", "7 dollars/seat"], ["21", "3"], ["7 USD", "7 seats"]],
  ["function-rule", ["unique"], ["duplicate-left", "duplicate-right"], ["", "(1, 4)"]],
  ["range", ["costs"], ["domain", "closed"], ["20", ""]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the functions lesson’s ${id} exercise and explain common errors`, () => {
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
