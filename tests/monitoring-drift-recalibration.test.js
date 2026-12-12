import test from "node:test";
import assert from "node:assert/strict";
import { monitoringRecords, monitorSnapshot, calibrateLocation } from "../assets/js/forecast-monitoring.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/monitoring-drift-recalibration.js";

test("monitoring scores only issued forecasts with released outcomes and checks minimum sample size", () => {
  const data = monitoringRecords(1, 2);
  const snapshot = monitorSnapshot(data, 17);
  assert.deepEqual(snapshot.recent.map(row => row.day), [10, 11, 12, 13, 14, 15]);
  assert.equal(snapshot.metrics.mae, 37 / 6);
  assert.deepEqual(snapshot.pending.map(row => row.day), [16, 17, 18]);
  assert.equal(monitorSnapshot(data, 3).metrics, null);
  const delayed = monitorSnapshot(monitoringRecords(1, 4), 17);
  assert.deepEqual(delayed.recent.map(row => row.day), [8, 9, 10, 11, 12, 13]);
});

test("frozen recalibration never uses later outcomes and improvement depends on the future shift", () => {
  const history = monitoringRecords(1, 2);
  const past = calibrateLocation(history, 20, 13);
  assert.equal(calibrateLocation(history, 15, 13).offset, null);
  assert.deepEqual(past.available.map(row => row.day), [13, 14, 15, 16, 17, 18]);
  assert.equal(past.offset, 73 / 6);
  const test = shift => {
    const records = monitoringRecords(1, 2, shift);
    assert.equal(calibrateLocation(records, 20, 13).offset, past.offset);
    return records.filter(row => row.day >= 21).map(row => row.actual - row.point);
  };
  const mae = values => values.reduce((sum, value) => sum + Math.abs(value), 0) / values.length;
  assert.ok(mae(test(12).map(value => value - past.offset)) < mae(test(12)));
  assert.ok(mae(test(0).map(value => value - past.offset)) > mae(test(0)));
});

for (const [index, correct, wrong, invalid] of [
  [0,"17","20","seventeen"],
  [1,"pending","zero","unknown"],
  [2,"2","3","two"],
  [3,"34","26","thirty four"],
  [4,"over","under","unknown"],
  [5,"stratify","pool","unknown"],
]) {
  test("grades forecast monitoring exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
