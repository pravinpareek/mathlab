import test from "node:test";
import assert from "node:assert/strict";
import { addVectors, featureCoordinates, subtractVectors } from "../assets/js/vector-coordinates.js";
import { lesson } from "../assets/js/content/vectors-coordinates-units.js";
import { gradeExercise } from "../assets/js/grading.js";

test("a displacement is independent of the tail and recovers the tip by addition", () => {
  const shift = subtractVectors([2, -1], [-1, 1]);
  assert.deepEqual(shift, [3, -2]);
  assert.deepEqual(addVectors([1, 2], shift), [4, 0]);
  assert.deepEqual(subtractVectors([4, 0], [1, 2]), shift);
  assert.deepEqual(subtractVectors([3, -2], [3, -2]), [0, 0]);
  assert.deepEqual(subtractVectors([-1, 3], [3, -2]), [-4, 5]);
  assert.throws(() => addVectors([2], [3, 1]), RangeError);
  assert.throws(() => subtractVectors([NaN, 1], [0, 0]), RangeError);
});

test("feature coordinates follow the chosen schema without changing the measurements", () => {
  const request = { time: 0.15, size: 1800, retries: 2 };
  const raw = [{ key: "time", factor: 1 }, { key: "size", factor: 1 }, { key: "retries", factor: 1 }];
  const aligned = [{ key: "time", factor: 1000 }, { key: "size", factor: 0.001 }, { key: "retries", factor: 1 }];
  assert.deepEqual(featureCoordinates(request, raw), [0.15, 1800, 2]);
  assert.deepEqual(featureCoordinates(request, aligned), [150, 1.8, 2]);
  assert.deepEqual(featureCoordinates(request, [aligned[1], aligned[0], aligned[2]]), [1.8, 150, 2]);
  assert.deepEqual(request, { time: 0.15, size: 1800, retries: 2 });
  assert.throws(() => featureCoordinates(request, [{ key: "unknown", factor: 1 }]), RangeError);
});

test("worked examples match the intended coordinate directions and units", () => {
  assert.deepEqual(subtractVectors([-1, 4], [2, 1]), [-3, 3]);
  assert.deepEqual(subtractVectors([80, 55, 25], [90, 50, 20]), [-10, 5, 5]);
  assert.deepEqual(featureCoordinates({ ms: 750, kb: 2500, count: 2 }, [
    { key: "ms", factor: 0.001 }, { key: "kb", factor: 0.001 }, { key: "count", factor: 1 },
  ]), [0.75, 2.5, 2]);
});

for (const [index, correct, wrong, invalid] of [
  [0, "−4", "4", "left"], [1, "two-minus-two", "four-minus-three", "unknown"], [2, "1800", "1.8", "1800%"],
  [3, "reordered", "original", "none"], [4, "4", "2", "four"], [5, "-3", "3", "-3%"],
]) {
  test("grades vector coordinate exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
