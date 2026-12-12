import test from "node:test";
import assert from "node:assert/strict";
import { applyMatrix } from "../assets/js/matrix-maps.js";
import { analyzeColumns } from "../assets/js/matrix-rank.js";
import { eliminateSystem, rationalText } from "../assets/js/linear-systems.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/span-independence-rank.js";

test("pivot positions distinguish spanning, independence, and rank", () => {
  assert.deepEqual(analyzeColumns([[1, 0, 1], [0, 1, 1], [1, 1, 2]]), {
    rank: 2, basisColumns: [0, 1], independent: false, spansOutput: false,
  });
  assert.deepEqual(analyzeColumns([[1, 0, 1], [0, 1, 1]]), {
    rank: 2, basisColumns: [0, 1], independent: false, spansOutput: true,
  });
  assert.deepEqual(analyzeColumns([[1, 0], [0, 1], [1, 1]]), {
    rank: 2, basisColumns: [0, 1], independent: true, spansOutput: false,
  });
  assert.deepEqual(analyzeColumns([[1, 0, 0], [0, 1, 0], [1, 1, 1]]), {
    rank: 3, basisColumns: [0, 1, 2], independent: true, spansOutput: true,
  });
  assert.deepEqual(analyzeColumns([[0, 0], [0, 0]]).basisColumns, []);
  assert.deepEqual(analyzeColumns([[1, 2, 0], [0, 0, 1]]).basisColumns, [0, 2]);
});

test("reachable targets can have zero, one, or infinitely many weight choices", () => {
  const collapsed = [[2, -2], [1, -1]];
  assert.equal(analyzeColumns(collapsed).rank, 1);
  assert.equal(eliminateSystem(collapsed, [1, 3]).kind, "none");
  assert.equal(eliminateSystem(collapsed, [4, 2]).kind, "infinite");
  assert.deepEqual(eliminateSystem([[2, 1], [1, 2]], [1, 3]).solution.map(rationalText), ["-1/3", "5/3"]);
  assert.equal(eliminateSystem([[0, 0], [0, 0]], [0, 0]).kind, "infinite");
  assert.equal(eliminateSystem([[0, 0], [0, 0]], [4, 2]).kind, "none");
});

test("redundant columns yield distinct weights for the same output", () => {
  const matrix = [[1, 0, 1], [0, 1, 1]];
  assert.deepEqual(applyMatrix(matrix, [3, 2, 0]), [3, 2]);
  assert.deepEqual(applyMatrix(matrix, [1, 0, 2]), [3, 2]);
  assert.deepEqual(applyMatrix(matrix, [1, 1, -1]), [0, 0]);
});

for (const [index, correct, wrong, invalid] of [
  [0, "1", "2", "one"], [1, "on", "above", "unknown"], [2, "2", "3", "2%"],
  [3, "spanning", "independent", "unknown"], [4, "-1", "1", "-1%"], [5, "independent", "surjective", "unknown"],
]) {
  test("grades column space exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
