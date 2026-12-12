import test from "node:test";
import assert from "node:assert/strict";
import { countSelections, listSelections } from "../assets/js/counting.js";
import { lesson } from "../assets/js/content/counting-without-double-counting.js";
import { gradeExercise } from "../assets/js/grading.js";

const ordered = { ordered: true, replacement: false };
const strings = { ordered: true, replacement: true };
const subsets = { ordered: false, replacement: false };
const multisets = { ordered: false, replacement: true };

test("the formula matches the enumerated distinct outcomes under all lab settings", () => {
  for (const options of [ordered, strings, subsets, multisets]) {
    for (let n = 0; n <= 5; n++) {
      for (let k = 0; k <= 4; k++) {
        const selections = [...listSelections(n, k, options)];
        assert.equal(BigInt(selections.length), countSelections(n, k, options));
        assert.equal(new Set(selections.map(selection => selection.join())).size, selections.length);
        for (const selection of selections) {
          assert.equal(selection.length, k);
          assert.ok(selection.every(item => item >= 0 && item < n));
          if (!options.replacement) assert.equal(new Set(selection).size, k);
          if (!options.ordered) assert.deepEqual(selection, [...selection].sort((a, b) => a - b));
        }
      }
    }
  }
});

test("the formula preserves exact counts and rejects invalid dimensions", () => {
  assert.equal(countSelections(2, 60, strings), 1152921504606846976n);
  assert.equal(countSelections(60, 30, subsets), 118264581564861424n);
  assert.equal(countSelections(0, 0, multisets), 1n);
  assert.equal(countSelections(0, 4, multisets), 0n);
  assert.equal(countSelections(2, 4, ordered), 0n);
  assert.throws(() => countSelections(-1, 2, strings), RangeError);
  assert.throws(() => [...listSelections(2, 1.5, ordered)], RangeError);
});

test("unordered pair paths have different sizes only when replacements permit a repeat", () => {
  function sizes(options) {
    const groups = new Map();
    for (const path of listSelections(3, 2, options)) {
      const key = [...path].sort((a, b) => a - b).join();
      groups.set(key, (groups.get(key) ?? 0) + 1);
    }
    return [...groups.values()];
  }
  assert.deepEqual(sizes(strings), [1, 2, 2, 1, 2, 1]);
  assert.deepEqual(sizes(ordered), [2, 2, 2]);
});

test("the applications and numerical exercises match the selection rules", () => {
  assert.equal(countSelections(10, 3, subsets), 120n);
  assert.equal(countSelections(4, 3, strings), 64n);
  assert.equal(countSelections(6, 2, ordered), 30n);
  assert.equal(countSelections(6, 2, subsets), 15n);
  assert.equal(countSelections(3, 2, subsets) * 7n, countSelections(7, 2, subsets));
  assert.equal(countSelections(6, 3, ordered), 120n);
  assert.equal(countSelections(8, 3, subsets), 56n);
  assert.equal(countSelections(3, 2, multisets), 6n);
  assert.equal(4n * countSelections(4, 2, ordered), 3n * countSelections(4, 2, strings));
});

for (const [index, correct, wrong] of [
  [0, "ordered-distinct", "unordered"], [1, "120", "216"], [2, "56", "336"],
  [3, "64", "24"], [4, "6", "9"], [5, "12/16", "3/5"],
]) {
  test("grades counting exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, "three robots").status, "invalid");
  });
}
