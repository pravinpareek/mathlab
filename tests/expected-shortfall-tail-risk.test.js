import test from "node:test";
import assert from "node:assert/strict";
import { lossTail } from "../assets/js/expected-shortfall.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/expected-shortfall-tail-risk.js";

test("weighted tails cut only the required boundary mass and normalize it", () => {
  const model = [{ value: 0, weight: 75 }, { value: 5, weight: 20 }, { value: 25, weight: 5 }];
  const result = lossTail(model, 0.1);
  assert.equal(result.valueAtRisk, 5);
  assert.equal(result.expectedShortfall, 15);
  assert.deepEqual(result.pieces.map(row => row.included), [0, 5, 5]);
  const rescaled = model.map(row => ({ ...row, weight: row.weight * 10 }));
  assert.equal(lossTail(rescaled, 0.1).expectedShortfall, 15);
  const partial = lossTail([0, 1, 2, 3, 4, 4, 5, 9, 12, 20].map(value => ({ value, weight: 1 })), 0.15);
  assert.equal(partial.valueAtRisk, 12);
  assert.equal(partial.expectedShortfall, 26 / 1.5);
});

test("severe losses can change ES without changing VaR, including at a discrete cutoff", () => {
  const model = rare => [{ value: 0, weight: 90 }, { value: 4, weight: 5 }, { value: 8, weight: 4 }, { value: rare, weight: 1 }];
  assert.equal(lossTail(model(20), 0.05).valueAtRisk, 4);
  assert.equal(lossTail(model(20), 0.05).expectedShortfall, 10.4);
  assert.equal(lossTail(model(80), 0.05).valueAtRisk, 4);
  assert.equal(lossTail(model(80), 0.05).expectedShortfall, 22.4);
  assert.equal(lossTail([{ value: -2, weight: 1 }, { value: 0, weight: 0 }], 0.05).expectedShortfall, -2);
  assert.throws(() => lossTail([{ value: 0, weight: 0 }], 0.05), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0,"3","10","three"],
  [1,"6.5","10","six and a half"],
  [2,"15","25","fifteen"],
  [3,"higher","same","unknown"],
  [4,"unseen","impossible","unknown"],
  [5,"slice","all","unknown"],
]) {
  test("grades expected shortfall exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
