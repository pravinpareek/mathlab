import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/estimation-sanity.js";
import { batchTimeBounds, capacityCheck, multiplyBounds } from "../assets/js/estimation.js";
import { gradeExercise } from "../assets/js/grading.js";

test("nonnegative products reproduce the token, storage and demand ranges", () => {
  assert.deepEqual(multiplyBounds([20_000, 20_000], [400, 600]), { lower: 8_000_000, upper: 12_000_000 });
  assert.deepEqual(multiplyBounds([12, 12], [500, 1000]), { lower: 6000, upper: 12_000 });
  assert.deepEqual(multiplyBounds([480, 480], [15, 20]), { lower: 7200, upper: 9600 });
  assert.deepEqual(multiplyBounds([40_000, 50_000], [0.03, 0.04]), { lower: 1200, upper: 2000 });
  assert.deepEqual(multiplyBounds([0, 2], [0, 5]), { lower: 0, upper: 10 });
  assert.throws(() => multiplyBounds([8, 4]), RangeError);
  assert.throws(() => multiplyBounds([-1, 5]), RangeError);
});

test("time bounds include setup, parallel workers, and the busiest worker when counts are uneven", () => {
  assert.deepEqual(batchTimeBounds(120_000, 4, [8, 12], 30), { lower: 270, upper: 390 });
  assert.deepEqual(batchTimeBounds(120_000, 6, [8, 12], 30), { lower: 190, upper: 270 });
  assert.deepEqual(batchTimeBounds(120_000, 2, [8, 12], 30), { lower: 510, upper: 750 });
  assert.deepEqual(batchTimeBounds(90_000, 3, [7, 11], 20), { lower: 230, upper: 350 });
  assert.deepEqual(batchTimeBounds(10, 3, [100, 200], 2), { lower: 2.4, upper: 2.8 });
  assert.throws(() => batchTimeBounds(10, 0, [8, 12], 30), RangeError);
});

test("pilot capacity and time agree at the deadline threshold", () => {
  const pilot = capacityCheck(120_000, 400, 360, 30);
  assert.equal(pilot.capacity, 132_000);
  assert.equal(pilot.finishTime, 330);
  assert.ok(Math.abs(pilot.requiredRate - 363.6363636363636) < 1e-9);
  assert.equal(capacityCheck(120_000, 300, 360, 30).finishTime, 430);
  assert.equal(capacityCheck(120_000, 300, 360, 30).capacity, 99_000);
  assert.equal(capacityCheck(120_000, 375, 360, 30).finishTime, 350);
  assert.ok(capacityCheck(120_000, 350, 360, 30).finishTime > 360);
  assert.equal(capacityCheck(99_000, 300, 360, 30).finishTime, 360);
  assert.equal(capacityCheck(99_000, 300, 360, 30).requiredRate, 300);
  assert.throws(() => capacityCheck(1000, 0, 60, 30), RangeError);
  assert.throws(() => capacityCheck(1000, 100, 30, 30), RangeError);
});

test("reverse checks reproduce the implied sizes, rates, and budget limits", () => {
  assert.equal(2_000_000 / 20_000, 100);
  assert.equal(720 * 10 ** 9 / (12 * 10 ** 6), 60_000);
  assert.equal(1500 / 40_000, 0.0375);
  assert.equal(1500 / 50_000, 0.03);
  assert.equal((650 - 100) / 0.02, 27_500);
  assert.equal(100 + 0.02 * 20_000, 500);
  assert.equal(100 + 0.02 * 30_000, 700);
});

const cases = [
  ["range", ["conditional"], ["midpoint", "probability"], ["", "270–390"]],
  ["upper", ["350", "350 s"], ["330 s", "230"], ["350 ms", "350.0.0"]],
  ["slow-rate", ["300", "300 s"], ["200", "240 s"], ["300 items/s", ""]],
  ["required-rate", ["300", "300 items/s"], ["275", "330"], ["300 s", "300 items"]],
  ["implied-size", ["60000", "60,000 B/item", "60,000 bytes/item"], ["60", "720,000,000,000"], ["60,00", "60000 GB"]],
  ["reconcile", ["scope"], ["average", "report"], ["", "sample"]],
];

for (const [id, correct, wrong, invalid] of cases) {
  test(`grade the Lesson 5 ${id} exercise and explain common errors`, () => {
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
