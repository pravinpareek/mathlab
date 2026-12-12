import test from "node:test";
import assert from "node:assert/strict";
import { binaryEntropy, entropyBits, informationBits, splitBounds, splitEntropy } from "../assets/js/information-gain.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/information-gain.js";

test("surprisal and entropy handle rare and certain outcomes", () => {
  assert.equal(informationBits(1 / 8), 3);
  assert.equal(informationBits(0), Infinity);
  assert.equal(binaryEntropy(0), 0);
  assert.equal(binaryEntropy(1), 0);
  assert.equal(binaryEntropy(0.5), 1);
  assert.equal(binaryEntropy(0.25), binaryEntropy(0.75));
  assert.equal(entropyBits([0, 0.25, 0.25, 0.25, 0.25]), 2);
});

test("split gain weights the children and preserves the parent counts", () => {
  const split = splitEntropy(8, 8, 4, 4);
  assert.equal(split.left, 0);
  assert.equal(split.rightPositive, 4);
  assert.ok(Math.abs(split.remaining - 0.6887218755408672) < 1e-12);
  assert.ok(Math.abs(split.gain - 0.3112781244591328) < 1e-12);
  assert.equal(splitEntropy(8, 8, 8, 4).gain, 0);
  assert.equal(splitEntropy(8, 8, 8, 8).gain, 1);
  assert.deepEqual(splitBounds(8, 8, 15), [7, 8]);
  assert.throws(() => splitEntropy(8, 8, 15, 4), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0,"3","8","three"],
  [1,"1","2","one"],
  [2,"0.4","0.6","40%"],
  [3,"zero","infinite","wrong"],
  [4,"zero","positive","wrong"],
  [5,"validation","purity","wrong"],
]) {
  test("grades " + lesson.id + " exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
