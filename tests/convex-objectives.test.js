import test from "node:test";
import assert from "node:assert/strict";
import { bowl, chordComparison, downhillNeighbor, twoWells } from "../assets/js/convex-objectives.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/objectives-optima-convexity.js";

test("the chord gap is exactly the predicted quantity for a bowl", () => {
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    assert.equal(chordComparison(bowl, -1, 2, t).gap, t * (1 - t) * 9);
    assert.ok(chordComparison(Math.abs, -1, 2, t).gap >= 0);
  }
  assert.deepEqual(chordComparison(twoWells, -1, 2, 0.5), { x: 0.5, value: 2.25, chord: 0.5, gap: -1.75 });
  assert.throws(() => chordComparison(bowl, -1, 2, 2), RangeError);
});

test("fixed-neighbor search distinguishes the two basins and the convex bowl", () => {
  const search = (fn, start) => Array.from({ length: 12 }).reduce(x => downhillNeighbor(fn, x, 0.25), start);
  assert.equal(search(twoWells, -1.75), -1);
  assert.equal(search(twoWells, 1.25), 2);
  assert.equal(twoWells(-1), 1);
  assert.equal(twoWells(2), 0);
  assert.equal(search(bowl, -1.75), 0);
  assert.equal(search(bowl, 1.25), 0);
});

for (const [index, correct, wrong, invalid] of [
  [0,"5","10","five"],
  [1,"global","unique","unknown"],
  [2,"0","1","0%"],
  [3,"stationary","local","unknown"],
  [4,"1","5","one"],
  [5,"not-convex","insufficient","unknown"],
]) {
  test("grades convexity exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
