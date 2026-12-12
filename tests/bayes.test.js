import test from "node:test";
import assert from "node:assert/strict";
import { alertModel } from "../assets/js/bayes.js";
import { lesson } from "../assets/js/content/bayes-base-rates.js";
import { gradeExercise } from "../assets/js/grading.js";

test("the base case preserves exact counts and the denominator for each observation", () => {
  const model = alertModel(10, 90, 5);
  assert.deepEqual(model.counts, {
    total: 100000, countA: 1000, countB: 5850, both: 900,
    onlyA: 100, onlyB: 4950, neither: 94050,
  });
  assert.equal(model.aGivenB, 2 / 13);
  assert.equal(model.aGivenNotB, 2 / 1883);
});

test("the evidence updates the two queues in the correct direction", () => {
  const sparse = alertModel(10, 90, 5);
  const common = alertModel(100, 90, 5);
  assert.ok(sparse.aGivenB < common.aGivenB);
  assert.equal(common.aGivenB, 2 / 3);
  assert.equal(common.aGivenNotB, 2 / 173);
  for (const prior of [10, 100]) {
    const neutral = alertModel(prior, 20, 20);
    assert.equal(neutral.aGivenB, prior / 1000);
    assert.equal(neutral.aGivenNotB, prior / 1000);
    const reversed = alertModel(prior, 10, 90);
    assert.ok(reversed.aGivenB < prior / 1000);
    assert.ok(reversed.aGivenNotB > prior / 1000);
  }
});

test("zero evidence is undefined and zero prior can have a zero posterior", () => {
  assert.equal(alertModel(10, 0, 0).aGivenB, null);
  assert.equal(alertModel(10, 100, 100).aGivenNotB, null);
  assert.equal(alertModel(0, 90, 5).aGivenB, 0);
  assert.equal(alertModel(1000, 90, 5).aGivenB, 1);
  assert.equal(alertModel(1000, 90, 5).aGivenNotB, 1);
  assert.throws(() => alertModel(1001, 90, 5), RangeError);
  assert.throws(() => alertModel(10, 90, 5.5), RangeError);
});

test("the worked examples and grading cases agree with the natural frequencies", () => {
  assert.equal(alertModel(30, 80, 4).aGivenB, 60 / 157);
  assert.equal(alertModel(10, 99, 1).aGivenB, 1 / 2);
  assert.equal(alertModel(100, 70, 20).aGivenB, 7 / 25);
  assert.equal(alertModel(200, 75, 25).aGivenB, 3 / 7);
  assert.equal(alertModel(20, 90, 5).counts.onlyB / 10, 490);
  assert.equal(alertModel(20, 90, 5).aGivenB, 18 / 67);
  assert.equal(alertModel(100, 80, 10).aGivenNotB, 2 / 83);
  assert.equal(alertModel(150, 30, 30).aGivenB, 0.15);
});

for (const [index, correct, wrong, invalid] of [
  [0, "490", "500", "490 cases"], [1, "180/670", "9/10", "26.9%"],
  [2, "900/1350", "2/13", "0.667"], [3, "20/830", "1/5", "2.4%"],
  [4, "15%", "30%", "15 pp"], [5, "undefined", "prior", "none"],
]) {
  test("grades Bayes exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
