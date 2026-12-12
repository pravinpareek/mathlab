import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/units-dimensions.js";
import { gradeExercise } from "../assets/js/grading.js";
import { convertUnits, transferSeconds } from "../assets/js/units.js";

test("unit factors reproduce the latency, area, rate, and fee examples", () => {
  assert.equal(convertUnits(0.35, 1000) + 150, 500);
  assert.equal(convertUnits(0.22, 1000) + 180, 400);
  assert.equal(convertUnits(0.04, 1000, 2), 40_000);
  assert.equal(convertUnits(2, 1000, 3), 2_000_000_000);
  assert.equal(convertUnits(900, 1 / 60), 15);
  assert.equal(convertUnits(450, 1 / 60), 7.5);
  assert.equal(450 * (2 * 60), 54_000);
  assert.equal(7.5 * (2 * 60 * 60), 54_000);
  assert.ok(Math.abs(convertUnits(240_000, 0.015 / 1000) - 3.60) < 1e-12);
});

test("transfer estimates agree across data units and scale inversely with throughput", () => {
  assert.equal(transferSeconds(2.4, 800), 24);
  assert.equal(transferSeconds(2.4, 400), 48);
  assert.equal(transferSeconds(2.4, 1600), 12);
  assert.equal(transferSeconds(2.4, 800), 2400 / 100);
  assert.equal(transferSeconds(1.5, 600), 20);
  assert.equal(transferSeconds(1.5, 600), 1500 / 75);
  assert.equal(transferSeconds(0, 800), 0);
  for (const invalid of [[-1, 800], [1, 0], [1, -1], [NaN, 1], [1, Infinity]]) {
    assert.throws(() => transferSeconds(...invalid), RangeError);
  }
});

const cases = [
  ["compatible", ["duration"], ["mixed", "rate"], ["", "seconds"]],
  ["latency", ["500", "500 ms", " 500.00ms "], ["150.35", "0.5"], ["0.5 s", "500 MB", ""]],
  ["throughput", ["15", "15 requests/s"], ["900", "54,000"], ["15 requests/min", "15 s"]],
  ["download", ["24", "24 s"], ["3", "0.024"], ["24 Mb", "24 ms", "24 s s"]],
  ["area", ["40000", "40,000 m²", "40000 m^2"], ["40"], ["40,00 m²", "40,000 m", "0.04 km²"]],
  ["fee", ["1.2", "1.20 USD", "$1.20"], ["1200", "0.015"], ["1.20 EUR", "1.2.0", "$1,20"]],
];

for (const [id, correct, wrong, invalid] of cases) {
  test(`grade the Lesson 2 ${id} exercise and distinguish wrong units`, () => {
    const exercise = lesson.exercises.find(item => item.id === id);
    for (const representation of correct) assert.equal(gradeExercise(exercise, representation).status, "correct", representation);
    for (const representation of wrong) {
      const result = gradeExercise(exercise, representation);
      assert.equal(result.status, "incorrect", representation);
      assert.ok(result.feedback, `Expected specific feedback for ${representation}`);
    }
    for (const representation of invalid) assert.equal(gradeExercise(exercise, representation).status, "invalid", representation);
  });
}
