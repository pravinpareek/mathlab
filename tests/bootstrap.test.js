import test from "node:test";
import assert from "node:assert/strict";
import { bootstrapPercentileInterval, bootstrapReplicates, meanOf, resampleWithReplacement } from "../assets/js/bootstrap.js";
import { sampleQuantile } from "../assets/js/sample-summaries.js";
import { seededRandom } from "../assets/js/simulation-random.js";
import { lesson } from "../assets/js/content/bootstrap-intervals.js";
import { gradeExercise } from "../assets/js/grading.js";

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-10);

test("resampling repeats units, preserves groups and never changes the observed sample", () => {
  const original = [{ name: "A", rows: [1, 2] }, { name: "B", rows: [3, 4] }, { name: "C", rows: [5, 6] }];
  const picks = [0, 0.2, 0.99];
  const sample = resampleWithReplacement(original, () => picks.shift());
  assert.deepEqual(sample, [original[0], original[0], original[2]]);
  assert.equal(sample[0], sample[1]);
  assert.equal(sample[2].rows.length, 2);
  assert.deepEqual(original.map(unit => unit.name), ["A", "B", "C"]);
  assert.throws(() => resampleWithReplacement([], () => 0), RangeError);
  assert.throws(() => resampleWithReplacement(original, () => 1), RangeError);
});

test("the same resamples can be reused for different statistics and larger repetition counts", () => {
  const values = [40, 50, 50, 60, 60, 70, 80, 150];
  const means = bootstrapReplicates(values, meanOf, 100, seededRandom(196));
  const more = bootstrapReplicates(values, meanOf, 2000, seededRandom(196));
  const medians = bootstrapReplicates(values, data => sampleQuantile(data, 0.5), 100, seededRandom(196));
  assert.deepEqual(means.firstSample, medians.firstSample);
  assert.deepEqual(means.estimates, more.estimates.slice(0, 100));
  close(means.estimates[0], meanOf(means.firstSample));
  assert.equal(medians.estimates[0], sampleQuantile(means.firstSample, 0.5));
});

test("percentile intervals use both interpolated tails and collapse for a constant sample", () => {
  const values = [6, 4, 7, 5, 8];
  const sample = bootstrapPercentileInterval(values, 0.8);
  close(sample.lower, 4.4);
  close(sample.upper, 7.6);
  assert.deepEqual(values, [6, 4, 7, 5, 8]);
  const collapse = bootstrapReplicates([12, 12, 12], meanOf, 60, seededRandom(1));
  close(bootstrapPercentileInterval(collapse.estimates, 0.95).lower, 12);
  close(bootstrapPercentileInterval(collapse.estimates, 0.95).upper, 12);
  assert.throws(() => bootstrapPercentileInterval([1, 2], 1), RangeError);
});

test("group resampling captures greater variability in the illustrative repeated-measurement sample", () => {
  const groups = [[40, 42, 38, 40], [58, 60, 62, 60], [78, 80, 82, 80], [98, 100, 102, 100]];
  const rows = groups.flat();
  const users = groups.map(meanOf);
  close(meanOf(rows), meanOf(users));
  const requestInterval = bootstrapPercentileInterval(bootstrapReplicates(rows, meanOf, 2000, seededRandom(315)).estimates, 0.95);
  const userInterval = bootstrapPercentileInterval(bootstrapReplicates(users, meanOf, 2000, seededRandom(315)).estimates, 0.95);
  assert.ok(userInterval.lower < requestInterval.lower);
  assert.ok(userInterval.upper > requestInterval.upper);
  close(meanOf([2, 2, -1]), 1);
  close(meanOf([-10, -10, 20, 30]), 7.5);
  assert.equal(sampleQuantile([1, 1, 2, 4], 0.5), 1.5);
});

for (const [index, correct, wrong, invalid] of [
  [0, "with-replacement", "without-replacement", "none"], [1, "6", "7", "six"],
  [2, "7.6", "7.2", "7.6%"], [3, "2.5%", "5%", "2.5 pp"],
  [4, "users", "requests", "none"], [5, "collapse", "increase", "unknown"],
]) {
  test("grades bootstrap exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
