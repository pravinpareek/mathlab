import test from "node:test";
import assert from "node:assert/strict";
import { historicalExamples, matchedBaselineRows, rollingBaselineRows } from "../assets/js/rolling-backtests.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/rolling-origin-backtesting.js";

test("rolling training windows use original feature snapshots and labels released at the fitting cutoff", () => {
  const records = Array.from({ length: 16 }, (_, i) => ({ day: i + 1, released: i + 2, value: i + 1 }));
  const { selected, examples } = historicalExamples(records, 8, 2);
  assert.deepEqual(selected.map(row => row.issue), [2, 3, 4, 5]);
  assert.deepEqual(examples.filter(row => !row.ready).map(row => row.issue), [6, 7]);
  assert.deepEqual(selected.at(-1), { issue: 5, featureDay: 4, target: 7, labelReady: 8, ready: true });
  assert.deepEqual(historicalExamples(records, 8, 2, 2).selected.map(row => row.issue), [4, 5]);
  const delayed = records.map(row => ({ ...row, released: row.released + 1 }));
  assert.deepEqual(historicalExamples(delayed, 6, 3).selected, []);
});

test("matched backtests omit missing targets and never treat zero error as missing", () => {
  const records = [2, 4, 6, 4, 8, 8, 9, 4].map((value, i) => ({ day: i + 1, released: i + 2, value }));
  const rows = rollingBaselineRows(records, [2, 3, 5, 7, 8], 1, 4);
  assert.deepEqual(rows.map(row => row.origin), [2, 3, 5, 7]);
  assert.equal(rows[0].seasonal, null);
  assert.deepEqual(matchedBaselineRows(rows), [
    { origin: 5, target: 6, actual: 8, last: 4, seasonal: 4 },
    { origin: 7, target: 8, actual: 4, last: -4, seasonal: 0 },
  ]);
  const changed = records.map(row => row.day > 5 ? { ...row, value: row.value + 10 } : row);
  assert.equal(rollingBaselineRows(changed, [5], 1, 4)[0].seasonal, 14);
});

for (const [index, correct, wrong, invalid] of [
  [0,"15","17","fifteen"],
  [1,"late","early","unknown"],
  [2,"75%","25%","75pp"],
  [3,"3","5","three"],
  [4,"global","local","unknown"],
  [5,"depend","independent","unknown"],
]) {
  test("grades rolling-origin backtesting exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
