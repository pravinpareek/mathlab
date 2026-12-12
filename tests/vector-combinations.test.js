import test from "node:test";
import assert from "node:assert/strict";
import { linearCombination, scaleVector } from "../assets/js/vector-combinations.js";
import { addVectors, subtractVectors } from "../assets/js/vector-coordinates.js";
import { lesson } from "../assets/js/content/vector-addition-combinations.js";
import { gradeExercise } from "../assets/js/grading.js";

test("ordering the moves differently preserves the same net displacement", () => {
  const u = [2, 1];
  const v = [-1, 2];
  const sum = addVectors(u, v);
  assert.deepEqual(sum, [1, 3]);
  assert.deepEqual(addVectors(v, u), sum);
  assert.deepEqual(subtractVectors(sum, u), v);
  assert.deepEqual(addVectors(u, scaleVector(u, -1)), [0, 0]);
});

test("scaling preserves the correct signs and a blend follows its displacement", () => {
  const u = [2, 0];
  const v = [0, 3];
  assert.deepEqual(scaleVector([3, -4], -2), [-6, 8]);
  assert.deepEqual(scaleVector([3, -4], 0), [0, 0]);
  assert.deepEqual(linearCombination(u, 0, v, 1), v);
  assert.deepEqual(linearCombination(u, 1, v, 0), u);
  assert.deepEqual(linearCombination(u, 0.25, v, 0.75), [0.5, 2.25]);
  assert.deepEqual(linearCombination(u, 1.25, v, -0.25), addVectors(u, scaleVector(subtractVectors(v, u), -0.25)));
  assert.deepEqual(linearCombination(u, -1, v, 0.5), [-2, 1.5]);
  assert.throws(() => scaleVector(u, NaN), RangeError);
});

test("example combinations keep the intended coordinate order", () => {
  assert.deepEqual(linearCombination([2, 0], 0.25, [0, 4], 0.75), [0.5, 3]);
  assert.deepEqual(addVectors([4, -1], [-3, 2]), [1, 1]);
  assert.deepEqual(linearCombination([3, 100], 0.5, [5, 60], 0.5), [4, 80]);
  assert.deepEqual(linearCombination([100, 30], 2, [40, 50], -1), [160, 10]);
});

for (const [index, correct, wrong, invalid] of [
  [0, "1", "7", "one"], [1, "opposite", "swap", "unknown"], [2, "8", "-8", "8%"],
  [3, "0.7", "0.3", "70%"], [4, "signed", "unsigned", "none"], [5, "blend", "extension", "none"],
]) {
  test("grades vector combination exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
