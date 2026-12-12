import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/sets-subsets.js";
import { gradeExercise } from "../assets/js/grading.js";
import { difference, intersection, isSubset, overlapBounds, setRegionCounts, union } from "../assets/js/sets.js";

test("set operations select the right records despite duplicated input and retain their direction", () => {
  const universe = new Set([101, 102, 103, 104, 105, 106, 107, 108]);
  const a = new Set([101, 102, 103, 104, 104]);
  const b = new Set([106, 105, 104, 103]);
  const either = union(a, b);
  assert.deepEqual(either, new Set([101, 102, 103, 104, 105, 106]));
  assert.deepEqual(intersection(a, b), new Set([103, 104]));
  assert.deepEqual(difference(a, b), new Set([101, 102]));
  assert.deepEqual(difference(b, a), new Set([105, 106]));
  assert.deepEqual(difference(universe, either), new Set([107, 108]));
  assert.deepEqual(difference(universe, a), new Set([105, 106, 107, 108]));
  assert.deepEqual(difference(either, intersection(a, b)), union(difference(a, b), difference(b, a)));
  assert.equal(either.size, a.size + b.size - intersection(a, b).size);
  assert.deepEqual(a, new Set([101, 102, 103, 104]));
  assert.deepEqual(b, new Set([103, 104, 105, 106]));
});

test("containment checks require every member, including the empty set and equality cases", () => {
  const a = new Set([2, 4, 6]);
  const equal = new Set([6, 2, 4]);
  assert.ok(isSubset(new Set(), a));
  assert.ok(isSubset(new Set(), new Set()));
  assert.ok(isSubset(new Set([4]), a));
  assert.ok(isSubset(a, equal) && isSubset(equal, a));
  assert.equal(isSubset(a, new Set([4])), false);
  assert.equal(isSubset(new Set([4, 8]), a), false);
});

test("the four regions partition the universe and the boundaries identify feasible overlaps", () => {
  assert.deepEqual(overlapBounds(12, 7, 6), { min: 1, max: 6 });
  assert.deepEqual(setRegionCounts(12, 7, 6, 3), { onlyA: 4, both: 3, onlyB: 3, neither: 2, either: 10 });
  assert.equal(setRegionCounts(12, 7, 6, 1).neither, 0);
  assert.equal(setRegionCounts(12, 7, 6, 6).onlyB, 0);
  assert.deepEqual(overlapBounds(12, 12, 6), { min: 6, max: 6 });
  assert.deepEqual(overlapBounds(12, 5, 4), { min: 0, max: 4 });
  assert.deepEqual(setRegionCounts(12, 4, 4, 4), { onlyA: 0, both: 4, onlyB: 0, neither: 8, either: 4 });
  assert.deepEqual(setRegionCounts(12, 0, 0, 0), { onlyA: 0, both: 0, onlyB: 0, neither: 12, either: 0 });
});

test("every lab slider state admits exactly the overlap values with nonnegative regions", () => {
  const universe = 12;
  for (let a = 0; a <= universe; a++) {
    for (let b = 0; b <= universe; b++) {
      const { min, max } = overlapBounds(universe, a, b);
      for (let both = 0; both <= universe; both++) {
        const valid = a - both >= 0 && b - both >= 0 && universe - (a + b - both) >= 0;
        assert.equal(both >= min && both <= max, valid);
        if (!valid) {
          assert.throws(() => setRegionCounts(universe, a, b, both), RangeError);
          continue;
        }
        const regions = setRegionCounts(universe, a, b, both);
        assert.equal(regions.onlyA + regions.both + regions.onlyB + regions.neither, universe);
        assert.equal(regions.either + regions.neither, universe);
      }
    }
  }
});

test("worked examples give the cited unions, differences and counts", () => {
  const a = new Set(["a", "b", "c", "d"]);
  const b = new Set(["d", "e", "f"]);
  assert.deepEqual(intersection(a, b), new Set(["d"]));
  assert.deepEqual(difference(b, a), new Set(["e", "f"]));
  assert.equal(union(a, b).size, 6);
  assert.deepEqual(setRegionCounts(120, 60, 45, 15), { onlyA: 45, both: 15, onlyB: 30, neither: 30, either: 90 });
  assert.deepEqual(setRegionCounts(120, 70, 50, 20), { onlyA: 50, both: 20, onlyB: 30, neither: 20, either: 100 });
  const approved = new Set(["F1", "F2", "F4"]);
  const paid = new Set(["F2", "F3"]);
  assert.deepEqual(intersection(approved, paid), new Set(["F2"]));
  assert.deepEqual(difference(approved, paid), new Set(["F1", "F4"]));
  assert.deepEqual(difference(paid, approved), new Set(["F3"]));
});

test("count validators reject infeasible groups and preserve exact safe-integer counts", () => {
  for (const args of [[12, 13, 0], [12, 0.5, 0], [12, -1, 0], [Infinity, 7, 6]]) {
    assert.throws(() => overlapBounds(...args), RangeError);
  }
  assert.throws(() => setRegionCounts(12, 7, 6, 1.5), RangeError);
  const large = Number.MAX_SAFE_INTEGER;
  assert.deepEqual(overlapBounds(large, large - 1, large - 1), { min: large - 2, max: large - 1 });
  assert.equal(setRegionCounts(large, large - 1, large - 1, large - 2).either, large);
});

const cases = [
  ["membership-vs-subset", ["proper"], ["element-subset", "singleton-member"], ["4", ""]],
  ["shared-records", ["2", "2.0"], ["4", "6"], ["{b, c}", ""]],
  ["difference-vs-complement", ["directed"], ["reversed", "same-base"], ["a", ""]],
  ["union-count", ["65", "65 records"], ["83", "47"], ["65%", ""]],
  ["count-neither", ["50", "50 records"], ["25", "100"], ["50 visits", ""]],
  ["minimum-overlap", ["15", "15 records"], ["0", "30"], ["15%", ""]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the sets lesson’s ${id} exercise and explain common errors`, () => {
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
