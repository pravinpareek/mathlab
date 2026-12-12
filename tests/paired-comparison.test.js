import test from "node:test";
import assert from "node:assert/strict";
import { bootstrapCustomerCosts, bootstrapPairedCosts, customerDifferences, routingLossPairs } from "../assets/js/paired-comparison.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/paired-comparison.js";

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-10);
test("paired and independent resampling agree in point estimate but preserve different variation", () => {
  const paired = bootstrapPairedCosts(routingLossPairs);
  const split = bootstrapPairedCosts(routingLossPairs, { mode: "independent" });
  close(paired.estimate, 1 / 6);
  close(paired.lower, -11 / 12);
  close(paired.upper, 13 / 12);
  assert.equal(split.estimate, paired.estimate);
  assert.ok(split.upper - split.lower > paired.upper - paired.lower);
  const constant = bootstrapPairedCosts([[10, 9], [20, 19], [30, 29]]);
  assert.deepEqual([constant.lower, constant.upper], [1, 1]);
});

test("customer bootstrap preserves clustered differences and widens this example", () => {
  const clusters = bootstrapCustomerCosts(customerDifferences);
  const tickets = bootstrapCustomerCosts(customerDifferences, { mode: "ticket" });
  assert.equal(clusters.estimate, 0.75);
  close(clusters.lower, -0.5);
  close(clusters.upper, 2);
  close(tickets.lower, 1 / 12);
  close(tickets.upper, 17 / 12);
  assert.ok(tickets.upper - tickets.lower < clusters.upper - clusters.lower);
});

for (const [index, correct, wrong, invalid] of [
  [0, "1", "3", "one"],
  [1, "3", "1", "three"],
  [2, "0.05", "0.1", "5%"],
  [3, "pair", "split", "wrong"],
  [4, "customer", "ticket", "wrong"],
  [5, "uncertain", "equal", "wrong"],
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
