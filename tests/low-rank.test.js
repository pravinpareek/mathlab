import test from "node:test";
import assert from "node:assert/strict";
import { reconstructFromAxes, singularEnergy } from "../assets/js/low-rank.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/low-rank-approximation.js";

const axes = [[.5, .5, .5, .5], [.5, .5, -.5, -.5], [.5, -.5, .5, -.5], [.5, -.5, -.5, .5]];
const spectrum = [8, 4, 2, 1];

test("truncation reproduces the predicted tail loss at every rank", () => {
  const original = reconstructFromAxes(axes, spectrum, axes, 4);
  assert.deepEqual(original[0], [3.75, 2.25, 1.25, 0.75]);
  for (const [rank, lost] of [85, 21, 5, 1, 0].entries()) {
    const rebuilt = reconstructFromAxes(axes, spectrum, axes, rank);
    const error = rebuilt.flat().reduce((sum, value, i) => sum + (original.flat()[i] - value) ** 2, 0);
    assert.equal(error, lost);
    assert.deepEqual(singularEnergy(spectrum, rank), { kept: 85 - lost, lost, fraction: (85 - lost) / 85 });
  }
});

test("zero spectra and invalid ranks have explicit outcomes", () => {
  assert.equal(singularEnergy([0], 0).fraction, null);
  assert.throws(() => singularEnergy([1, 2], 1), RangeError);
  assert.throws(() => singularEnergy([2], 2), RangeError);
  assert.throws(() => reconstructFromAxes([[1]], [1, 0], [[1]], 1), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0,"13","5","13%"],
  [1,"multiples","one","unknown"],
  [2,"3","9","three"],
  [3,"two","one","unknown"],
  [4,"62","60","62%"],
  [5,"overall","rare","unknown"],
]) {
  test("grades low-rank exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
