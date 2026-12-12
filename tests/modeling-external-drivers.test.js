import test from "node:test";
import assert from "node:assert/strict";
import { conditionalDriverPath, driverAsOf, driverReplay } from "../assets/js/external-drivers.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/modeling-external-drivers.js";

test("as-of driver selection excludes future issues, includes the cutoff and reports unavailable values", () => {
  const versions = [{ available: 6, value: 14 }, { available: 3, value: 11 }, { available: 4, value: 13 }];
  assert.equal(driverAsOf(versions, 2), null);
  assert.equal(driverAsOf(versions, 3).value, 11);
  assert.equal(driverAsOf(versions, 4).value, 13);
  assert.equal(driverAsOf(versions, 6).value, 14);
  assert.equal(driverAsOf([...versions, { available: 4, value: 12 }], 4).value, 12);
  assert.ok(driverReplay(1).every(row => row.snapshot.available === row.origin));
  assert.ok(driverReplay(2).every(row => row.snapshot.available === row.origin));
  assert.ok(driverReplay(3).every(row => row.forecast === null));
  assert.equal(driverReplay(1)[1].forecast, 66);
  assert.equal(driverReplay(2)[1].forecast, 62);
});

test("conditional scenario forecasts retain, delay, or eliminate driver effects as specified", () => {
  assert.deepEqual(conditionalDriverPath(40, 40, 0.5, 2, [3, 0, 0]), [40, 46, 43, 41.5]);
  assert.deepEqual(conditionalDriverPath(40, 40, 0.5, 2, [3, 3, 3]), [40, 46, 49, 50.5]);
  assert.deepEqual(conditionalDriverPath(40, 40, 0.5, -2, [0, 0, 3, 0]), [40, 40, 40, 34, 37]);
  assert.deepEqual(conditionalDriverPath(46, 40, 0, 2, [3, 0, 0]), [46, 46, 40, 40]);
});

for (const [index, correct, wrong, invalid] of [
  [0,"seven","nine","unknown"],
  [1,"49","46","forty nine"],
  [2,"43","40","forty three"],
  [3,"-2","2","minus two"],
  [4,"issued","actual","unknown"],
  [5,"conditional","guaranteed","unknown"],
]) {
  test("grades modeling with external drivers exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
