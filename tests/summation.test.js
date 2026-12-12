import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/summation-indexing.js";
import { gradeExercise } from "../assets/js/grading.js";
import { inclusiveIndices, reindexSum, sumIndexed } from "../assets/js/summation.js";

test("inclusive indices include both endpoints, negative labels, a singleton, and an empty range", () => {
  assert.deepEqual([...inclusiveIndices(-2, 3)], [-2, -1, 0, 1, 2, 3]);
  assert.deepEqual([...inclusiveIndices(5, 5)], [5]);
  assert.deepEqual([...inclusiveIndices(6, 5)], []);
  const largest = Number.MAX_SAFE_INTEGER;
  assert.deepEqual([...inclusiveIndices(largest - 1, largest)], [largest - 1, largest]);
});

test("the inclusive sum maps day labels to list positions and exposes an off-by-one stop", () => {
  const counts = [4, 7, 3, 8, 2, 6, 5, 9];
  const dayCount = day => counts[day - 1];
  assert.deepEqual([...inclusiveIndices(2, 5)].map(dayCount), [7, 3, 8, 2]);
  assert.equal(sumIndexed(2, 5, dayCount), 20);
  assert.equal(sumIndexed(2, 4, dayCount), 18);
  assert.equal(sumIndexed(5, 5, dayCount), 2);
  assert.equal(sumIndexed(6, 5, () => { throw Error("An empty sum should never evaluate the term."); }), 0);
});

test("reindexing preserves individual terms and totals for all lab shifts", () => {
  const term = i => 2 * i + 1;
  for (let shift = -3; shift <= 7; shift++) {
    const { lower, upper, term: shifted } = reindexSum(3, 6, shift, term);
    assert.equal(lower, 3 - shift);
    assert.equal(upper, 6 - shift);
    assert.deepEqual([...inclusiveIndices(lower, upper)].map(shifted), [7, 9, 11, 13]);
    assert.equal(sumIndexed(lower, upper, shifted), 40);
  }
  const shifted = reindexSum(3, 6, 3, term);
  assert.equal(sumIndexed(shifted.lower, shifted.upper, term), 16);
  const empty = reindexSum(6, 5, -1, term);
  assert.equal(sumIndexed(empty.lower, empty.upper, empty.term), 0);
});

test("split sums and per-term constants account for every included index", () => {
  const term = i => i ** 2;
  assert.equal(sumIndexed(-2, 3, term), 19);
  assert.equal(sumIndexed(-2, 0, term) + sumIndexed(1, 3, term), 19);
  assert.equal(sumIndexed(2, 5, i => 3 * term(i) + 2), 3 * sumIndexed(2, 5, term) + 8);
  assert.equal(sumIndexed(4, 3, i => 3 * term(i) + 2), 0);
});

test("the worked examples match the displayed totals", () => {
  const weights = [2, 1, 1];
  const losses = [0.2, 0.5, 0.9];
  assert.equal(sumIndexed(0, 2, i => weights[i] * losses[i]) / 4, 0.45);
  const latencies = [35, 42, 38, 55, 40];
  assert.equal(sumIndexed(2, 4, i => latencies[i - 1]), 135);
  const usage = [4, 0, 6, 5];
  assert.equal(sumIndexed(0, 3, i => 2 * usage[i] + 3), 42);
  const changes = [40, -25, -60, 15];
  assert.equal(250 + sumIndexed(0, 3, i => changes[i]), 220);
});

test("bounds and offsets must be safe integers", () => {
  assert.throws(() => [...inclusiveIndices(1.5, 8)], RangeError);
  assert.throws(() => sumIndexed(1, Infinity, x => x), RangeError);
  assert.throws(() => reindexSum(3, 6, NaN, x => x), RangeError);
  assert.throws(() => reindexSum(3, 6, -Number.MAX_SAFE_INTEGER, x => x), RangeError);
});

const cases = [
  ["count-inclusive-indices", ["6", "6.0"], ["5", "3"], ["6%", ""]],
  ["expand-sum", ["24", "24.0"], ["15", "28"], ["3+5+7+9", ""]],
  ["python-loop-stop", ["three-eight"], ["three-seven", "two-seven"], ["8", ""]],
  ["preserve-reindexed-terms", ["shift-both"], ["shift-bounds", "shift-summand"], ["(j+4)^2", ""]],
  ["constant-per-term", ["38", "38.0"], ["32", "36"], ["38%", ""]],
  ["empty-sum", ["0", "0.0"], ["5", "9"], ["empty", ""]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the summation lesson’s ${id} exercise and explain common errors`, () => {
    const exercise = lesson.exercises.find(item => item.id === id);
    for (const value of correct) assert.equal(gradeExercise(exercise, value).status, "correct", value);
    for (const value of incorrect) {
      const result = gradeExercise(exercise, value);
      assert.equal(result.status, "incorrect", value);
      assert.ok(result.feedback, `Expected targeted feedback for ${value}`);
    }
    for (const value of invalid) assert.equal(gradeExercise(exercise, value).status, "invalid", value);
  });
}
