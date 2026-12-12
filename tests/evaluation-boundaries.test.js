import test from "node:test";
import assert from "node:assert/strict";
import { repeatedAccountSplit, splitByDecisionTime } from "../assets/js/evaluation-boundaries.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/evaluation-boundaries.js";

test("a memorizing lookup loses its apparent advantage on unseen accounts", () => {
  for (const [mode, rows, overlap, evaluated, correct] of [
    ["row", 2, 4, 4, 4], ["row", 1, 4, 8, 8], ["group", 2, 0, 6, 3],
  ]) {
    const result = repeatedAccountSplit(mode, rows);
    assert.deepEqual([result.overlap, result.evaluated, result.memorizedCorrect], [overlap, evaluated, correct]);
    assert.equal(result.baselineCorrect, evaluated / 2);
  }
});

test("time splits apply the release cutoff separately at selection and test", () => {
  const split = splitByDecisionTime(2, 1);
  assert.deepEqual(split.rows.filter(row => row.usable && row.block === "train").map(row => row.origin), [1, 2, 3, 4]);
  assert.deepEqual(split.rows.filter(row => row.usable && row.block === "validation").map(row => row.origin), [7, 8, 9]);
  assert.deepEqual([split.excludedTraining, split.excludedValidation, split.test, split.latestTestRelease], [2, 2, 4, 18]);
  assert.equal(splitByDecisionTime(2, 1, 10).validation, 1);
  assert.equal(splitByDecisionTime(4, 3).training, 0);
  assert.equal(splitByDecisionTime(4, 3).validation, 0);
  assert.equal(splitByDecisionTime(1, 0).training, 6);
  assert.throws(() => splitByDecisionTime(2, 0, 7), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0, "2", "4", "two"],
  [1, "15", "17", "15%"],
  [2, "2", "5", "two"],
  [3, "train", "all", "unknown"],
  [4, "group", "random", "unknown"],
  [5, "fresh", "same", "unknown"],
]) {
  test("grades evaluation boundaries exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
