import test from "node:test";
import assert from "node:assert/strict";
import { eliminateSystem, rationalText } from "../assets/js/linear-systems.js";
import { lesson } from "../assets/js/content/linear-systems-elimination.js";
import { gradeExercise } from "../assets/js/grading.js";

test("elimination records legal operation snapshots and returns exact fractions", () => {
  const matrix = [[0, 1], [2, 1]];
  const result = eliminateSystem(matrix, [2, 8]);
  assert.equal(result.kind, "unique");
  assert.deepEqual(result.solution.map(rationalText), ["3", "2"]);
  assert.match(result.steps[1].operation, /Swap Row 1 and row 2/);
  assert.deepEqual(result.steps[0].rows.map(row => row.map(rationalText)), [["0", "1", "2"], ["2", "1", "8"]]);
  assert.deepEqual(result.steps.at(-1).rows.map(row => row.map(rationalText)), [["1", "0", "3"], ["0", "1", "2"]]);
  assert.deepEqual(matrix, [[0, 1], [2, 1]]);
  assert.deepEqual(eliminateSystem([[2, 1], [1, -1]], [4, 1]).solution.map(rationalText), ["5/3", "2/3"]);
});

test("free columns and contradictions are distinct even for rectangular systems", () => {
  const matrix = [[1, 1], [2, 2]];
  assert.equal(eliminateSystem(matrix, [4, 6]).kind, "none");
  const family = eliminateSystem(matrix, [4, 8]);
  assert.equal(family.kind, "infinite");
  assert.deepEqual(family.free, [1]);
  const skipped = eliminateSystem([[0, 1, 2], [0, 0, 0]], [10, 0]);
  assert.deepEqual(skipped.pivots, [1]);
  assert.deepEqual(skipped.free, [0, 2]);
  assert.equal(eliminateSystem([[1], [2]], [4, 9]).kind, "none");
  assert.equal(eliminateSystem([[1], [2]], [4, 8]).kind, "unique");
  assert.throws(() => eliminateSystem([[1.5]], [1]), RangeError);
  assert.throws(() => eliminateSystem([[1]], [1, 2]), RangeError);
});

test("reduction reproduces the lesson's worked checks", () => {
  assert.deepEqual(eliminateSystem([[1, 1], [1, -1]], [4, 2]).solution.map(rationalText), ["3", "1"]);
  assert.deepEqual(eliminateSystem([[1, 1], [3, 1]], [5, 11]).solution.map(rationalText), ["3", "2"]);
  assert.deepEqual(eliminateSystem([[1, 1], [2, 4]], [10, 26]).solution.map(rationalText), ["7", "3"]);
  assert.equal(eliminateSystem([[1, 1], [2, 2]], [100, 210]).kind, "none");
});

for (const [index, correct, wrong, invalid] of [
  [0, "-2", "2", "-2%"], [1, "swap", "divide", "unknown"], [2, "3", "6", "three"],
  [3, "none", "unique", "unknown"], [4, "6", "2", "six"], [5, "infinite", "one", "unknown"],
]) {
  test("grades elimination exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
