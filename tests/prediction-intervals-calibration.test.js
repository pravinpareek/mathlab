import test from "node:test";
import assert from "node:assert/strict";
import { intervalSummary, calibrateSymmetricRadius } from "../assets/js/prediction-intervals.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/prediction-intervals-calibration.js";

test("interval evaluation includes endpoints and separates both tails from width", () => {
  const rows = [
    { actual: 2, lower: 2, upper: 8 }, { actual: 10, lower: 6, upper: 10 },
    { actual: 1, lower: 2, upper: 8 }, { actual: 11, lower: 6, upper: 10 },
  ];
  assert.deepEqual(intervalSummary(rows), { covered: 2, below: 1, above: 1, coverage: 0.5, meanWidth: 5 });
  assert.deepEqual(intervalSummary([{ actual: 1, lower: 1, upper: 1 }]), { covered: 1, below: 0, above: 0, coverage: 1, meanWidth: 0 });
  assert.throws(() => intervalSummary([]), RangeError);
});

test("calibration chooses the first rank with the requested empirical cumulative share", () => {
  assert.deepEqual(calibrateSymmetricRadius([2, -1, -6, 2, -3], 0.8), { ordered: [1, 2, 2, 3, 6], rank: 4, radius: 3 });
  assert.equal(calibrateSymmetricRadius([2, -1, -6, 2, -3], 1).radius, 6);
  const errors = [1, -4, 2, -3, 2, -1, 5, 4, -6, 2];
  const frozen = calibrateSymmetricRadius(errors, 0.8).radius;
  const later = [-3, -2, 6, -8, 5, 0, 8, -10, 2, 4];
  assert.equal(frozen, 4);
  assert.equal(intervalSummary(later.map(actual => ({ actual, lower: -frozen, upper: frozen }))).covered, 5);
});

for (const [index, correct, wrong, invalid] of [
  [0,"yes","no","unknown"],
  [1,"75%","25%","75pp"],
  [2,"5","10","five"],
  [3,"3","4","three"],
  [4,"noise","certain","unknown"],
  [5,"groups","fine","unknown"],
]) {
  test("grades prediction intervals exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
