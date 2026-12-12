import test from "node:test";
import assert from "node:assert/strict";
import { asOfHistory, compareTimingFeatures, dailyRecords, timingValues } from "../assets/js/forecast-timing.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/time-series-horizons-leakage.js";

test("the as-of snapshot includes a report at the cutoff and excludes past events published late", () => {
  const series = dailyRecords([10, 20, 30], 1);
  assert.deepEqual(asOfHistory(series, 3), [
    { day: 1, released: 2, value: 10 }, { day: 2, released: 3, value: 20 },
  ]);
  assert.deepEqual(asOfHistory(series, 1), []);
  assert.deepEqual(asOfHistory([{ day: 1, released: 4, value: 8 }, { day: 3, released: 3, value: 9 }], 3), [{ day: 3, released: 3, value: 9 }]);
});

test("an as-of feature stays fixed when future values change and hindsight features do not", () => {
  const [row] = compareTimingFeatures(timingValues, 1, 2, [5]);
  assert.deepEqual(row, { origin: 5, target: 7, actual: 18, trailing: 38 / 3, centered: 16, trailingDays: [2, 3, 4], centeredDays: [6, 7, 8], centeredReady: 9 });
  const changed = timingValues.map((value, index) => index > 3 ? value + 100 : value);
  const [leaked] = compareTimingFeatures(changed, 1, 2, [5]);
  assert.equal(leaked.trailing, row.trailing);
  assert.equal(leaked.centered, row.centered + 100);
  assert.throws(() => compareTimingFeatures(timingValues, 1, 2, [3]), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0,"15","14","fifteen"],
  [1,"7","9","seven"],
  [2,"six","seven","unknown"],
  [3,"9","12","nine"],
  [4,"calendar","realized","unknown"],
  [5,"leaked","fine","unknown"],
]) {
  test("grades forecast timing exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
