import test from "node:test";
import assert from "node:assert/strict";
import { meanErrorBound, mixedResponseRate, runningProportions, surveySample, varianceOfMean } from "../assets/js/sampling-models.js";
import { seededRandom } from "../assets/js/simulation-random.js";
import { lesson } from "../assets/js/content/sampling-law-large-numbers.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12);

test("running estimates use a prefix of the same reproducible sequence", () => {
  const short = runningProportions(25, 0.6, seededRandom(281));
  const long = runningProportions(1000, 0.6, seededRandom(281));
  assert.deepEqual(short, long.slice(0, 25));
  assert.notDeepEqual(short, runningProportions(25, 0.6, seededRandom(282)));
  const supplied = [0.2, 0.8, 0.3, 0.4];
  assert.deepEqual(runningProportions(4, 0.6, () => supplied.shift()), [1, 1 / 2, 2 / 3, 3 / 4]);
});

test("the Chebyshev bound shrinks with n and stays at most one", () => {
  close(varianceOfMean(0.24, 100), 0.0024);
  close(meanErrorBound(0.24, 100, 0.10), 0.24);
  close(meanErrorBound(0.24, 1000, 0.10), 0.024);
  close(meanErrorBound(0.25, 1000, 0.10), 0.025);
  assert.equal(meanErrorBound(0.24, 1, 0.10), 1);
  assert.throws(() => varianceOfMean(0.25, 0), RangeError);
  assert.throws(() => meanErrorBound(0.25, 100, 0), RangeError);
});

test("recruitment weights set the expectation for every sample size", () => {
  close(mixedResponseRate(0.5, 0.8, 0.4), 0.6);
  close(mixedResponseRate(0.9, 0.8, 0.4), 0.76);
  close(mixedResponseRate(0.25, 0.8, 0.4), 0.5);
  for (const n of [25, 1000]) {
    const selected = surveySample(n, 0.9, 0.8, 0.4, seededRandom(973));
    close(selected.expectation, 0.76);
    assert.equal(selected.observedRate, selected.yes / n);
  }
  const picks = [0.1, 0.7, 0.95, 0.6];
  const { countA, yes } = surveySample(2, 0.9, 0.8, 0.4, () => picks.shift());
  assert.equal(countA, 1);
  assert.equal(yes, 1);
});

test("worked examples use the population weights and the right tolerance", () => {
  close(mixedResponseRate(0.7, 0.05, 0.2), 0.095);
  close(mixedResponseRate(0.9, 0.05, 0.2), 0.065);
  close(mixedResponseRate(0.7, 0.8, 0.6), 0.74);
  close(meanErrorBound(400, 400, 5), 0.04);
});

for (const [index, correct, wrong, invalid] of [
  [0, "74%", "37%", "74 pp"], [1, "2.5%", "25%", "2.5 pp"], [2, "76%", "60%", "76 pp"],
  [3, "16 pp", "-16 pp", "16%"], [4, "no", "yes", "unknown"], [5, "frame", "more", "none"],
]) {
  test("grades sampling exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
