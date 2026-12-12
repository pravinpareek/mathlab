import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/composition-inverses.js";
import { integerSquareInputs, traceAffine, undoAffine } from "../assets/js/composition.js";
import { gradeExercise } from "../assets/js/grading.js";

const discount = { fixed: 0, rate: 0.75 };
const fee = { fixed: 20, rate: 1 };

test("a composition passes each intermediate output to the next stage", () => {
  assert.deepEqual(traceAffine(100, [discount, fee]), [100, 75, 95]);
  assert.deepEqual(traceAffine(100, [fee, discount]), [100, 120, 90]);
  assert.deepEqual(traceAffine(100, [discount, { ...fee, fixed: 30 }]), [100, 75, 105]);
  assert.deepEqual(traceAffine(100, [{ ...fee, fixed: 30 }, discount]), [100, 130, 97.5]);

  const twentyPercent = { fixed: 0, rate: 0.8 };
  const handling = { fixed: 15, rate: 1 };
  assert.equal(traceAffine(200, [twentyPercent, handling]).at(-1), 175);
  assert.equal(traceAffine(200, [handling, twentyPercent]).at(-1), 172);
  assert.equal(traceAffine(100, [{ fixed: 0, rate: 0.5 }, { fixed: 12, rate: 1 }]).at(-1), 62);
});

test("undo reverses the stages and both round trips recover their starting values", () => {
  assert.deepEqual(undoAffine(95, [discount, fee]), { values: [95, 75, 100], blocked: false });
  assert.deepEqual(undoAffine(90, [fee, discount]), { values: [90, 120, 100], blocked: false });
  for (const stages of [[discount, fee], [fee, discount]]) {
    for (const input of [0, 10, 100, 200]) {
      const output = traceAffine(input, stages).at(-1);
      assert.equal(undoAffine(output, stages).values.at(-1), input);
    }
    for (const output of [20, 50, 95, 140]) {
      const input = undoAffine(output, stages).values.at(-1);
      assert.equal(traceAffine(input, stages).at(-1), output);
    }
  }
  assert.deepEqual(undoAffine(62, [{ fixed: 0, rate: 0.5 }, { fixed: 12, rate: 1 }]).values, [62, 50, 100]);
});

test("a zero multiplier stops recovery and can erase distinct inputs", () => {
  const fullDiscount = { fixed: 0, rate: 0 };
  assert.equal(traceAffine(20, [fullDiscount, fee]).at(-1), 20);
  assert.equal(traceAffine(100, [fullDiscount, fee]).at(-1), 20);
  assert.deepEqual(undoAffine(20, [fullDiscount, fee]), { values: [20, 0], blocked: true });
  assert.deepEqual(undoAffine(0, [fee, fullDiscount]), { values: [0], blocked: true });
});

test("square preimages depend on the allowed branch and can be absent", () => {
  assert.deepEqual(integerSquareInputs(9, -5, 5), [-3, 3]);
  assert.deepEqual(integerSquareInputs(9, 0, 5), [3]);
  assert.deepEqual(integerSquareInputs(9, -5, 0), [-3]);
  assert.deepEqual(integerSquareInputs(0, -5, 5), [0]);
  assert.deepEqual(integerSquareInputs(25, 0, 5), [5]);
  for (const output of [-1, 10, 36, 9.5, NaN]) assert.deepEqual(integerSquareInputs(output, -5, 5), []);
});

const cases = [
  ["order", ["27", "27.0"], ["17", "12"], ["", "27 USD"]],
  ["intermediate", ["from-three"], ["from-zero", "below-three"], ["3", ""]],
  ["restore", ["80", "$80", "80 USD"], ["83", "64"], ["80 EUR", "80%"]],
  ["inverse-rule", ["undo"], ["same-order", "reciprocal"], ["y/3", ""]],
  ["collision", ["two-sources"], ["negative-input", "zero-only"], ["4", ""]],
  ["restricted", ["-4", "−4", "-4.0"], ["4", "-16"], ["±4", "-4 USD"]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the composition lesson’s ${id} exercise and explain common errors`, () => {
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
