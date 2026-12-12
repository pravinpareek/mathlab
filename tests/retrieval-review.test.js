import test from "node:test";
import assert from "node:assert/strict";
import { auditReview, reviewQueries, searchReview } from "../assets/js/retrieval-review.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/retrieval-system-review.js";

test("review diagnoses ties, a wording mismatch, and an unsupported query", () => {
  const [monthly, refund, receipt, , shipping] = reviewQueries;
  assert.equal(searchReview(monthly, "topic", 1)[0].id, "annual");
  assert.deepEqual(searchReview(monthly, "scope", 2).map(({ id }) => id), ["monthly", "timing"]);
  assert.equal(auditReview(monthly, "scope", 1).recall, 0.5);
  assert.equal(auditReview(monthly, "scope", 1).precision, 1);
  assert.equal(auditReview(refund, "words", 1).results.length, 0);
  assert.equal(auditReview(refund, "topic", 1).results[0].id, "refund");
  assert.equal(auditReview(receipt, "words", 1).results[0].id, "refund");
  assert.equal(auditReview(receipt, "scope", 2).precision, 0.5);
  assert.equal(auditReview(receipt, "scope", 2).recall, 1);
  assert.equal(auditReview(shipping, "topic", 1).recall, null);
  assert.equal(auditReview(shipping, "topic", 1).passes, true);
  assert.throws(() => searchReview(shipping, "topic", 0), RangeError);
});

test("fixed-depth policy counts reproduce the exercise and Python example", () => {
  const policies = ["words", "topic", "scope"];
  const passes = k => policies.map(policy => reviewQueries.filter(query => auditReview(query, policy, k).passes).length);
  assert.deepEqual(passes(1), [2, 3, 4]);
  assert.deepEqual(passes(2), [3, 4, 5]);
  assert.deepEqual(passes(3), [3, 5, 5]);
});

for (const [index, correct, wrong, invalid] of [
  [0,"0.5","0.75","50%"],
  [1,"empty","rank","unknown"],
  [2,"0.5","1","half"],
  [3,"scope","normalize","unknown"],
  [4,"0.8","0.2","80%"],
  [5,"fixed","single","unknown"],
]) {
  test("grades retrieval review exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
