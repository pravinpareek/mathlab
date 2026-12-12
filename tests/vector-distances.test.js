import test from "node:test";
import assert from "node:assert/strict";
import { scaledDifference, vectorDistance, vectorNorm } from "../assets/js/vector-distances.js";
import { lesson } from "../assets/js/content/norms-distances.js";
import { gradeExercise } from "../assets/js/grading.js";

test("norms measure signed displacements, independently of where the move starts", () => {
  assert.equal(vectorNorm([-3, 4], "l1"), 7);
  assert.equal(vectorNorm([-3, 4]), 5);
  assert.equal(vectorDistance([-1, -1], [2, 3]), 5);
  assert.equal(vectorDistance([2, 3], [-1, -1], "l1"), 7);
  assert.equal(vectorDistance([101, 102], [107, 110]), 10);
  assert.equal(vectorDistance([2, 3], [2, 3]), 0);
  assert.equal(vectorNorm([0, -5, 0], "l1"), vectorNorm([0, -5, 0]));
  assert.equal(vectorNorm([2, 3, 6]), 7);
});

test("changing the shared references or the metric can reverse the nearest neighbor", () => {
  const target = [100, 2];
  const a = [130, 2.1];
  const b = [105, 4];
  assert.ok(vectorDistance(a, target, "l2", [20, 1]) < vectorDistance(b, target, "l2", [20, 1]));
  assert.ok(vectorDistance(a, target, "l2", [5, 1]) > vectorDistance(b, target, "l2", [5, 1]));
  assert.ok(vectorNorm([3, 0], "l1") < vectorNorm([2, 2], "l1"));
  assert.ok(vectorNorm([3, 0]) > vectorNorm([2, 2]));
  assert.equal(vectorNorm(scaledDifference([-4, 600], [0, 0], [8, 300]), "l1"), 2.5);
  assert.equal(vectorNorm([2, -1]), vectorNorm([1, 2]));
});

test("coordinate conversion preserves scaled distance and invalid specifications are rejected", () => {
  assert.deepEqual(scaledDifference([30, 2], [0, 0], [20, 1]), [1.5, 2]);
  assert.deepEqual(scaledDifference([0.03, 2], [0, 0], [0.02, 1]), [1.5, 2]);
  assert.throws(() => scaledDifference([1, 2], [0, 0], [0, 1]), RangeError);
  assert.throws(() => scaledDifference([1, 2], [0, 0], [2]), RangeError);
  assert.throws(() => vectorNorm([Infinity]), RangeError);
  assert.throws(() => vectorDistance([1], [0, 0]), RangeError);
  assert.throws(() => vectorNorm([1, 2], "l3"), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0, "7", "1", "seven"], [1, "10", "14", "10%"], [2, "axis", "diagonal", "unknown"],
  [3, "1.5", "600", "1.5%"], [4, "convert", "keep", "unknown"], [5, "b", "a", "unknown"],
]) {
  test("grades distance exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
