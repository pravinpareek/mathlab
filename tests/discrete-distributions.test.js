import test from "node:test";
import assert from "node:assert/strict";
import { compareToThreshold, countHeads, groupDistribution, twoCoinOutcomes } from "../assets/js/discrete-distributions.js";
import { eventMass } from "../assets/js/probability.js";
import { lesson } from "../assets/js/content/random-variables-distributions.js";
import { gradeExercise } from "../assets/js/grading.js";

test("mapping the coin outcomes preserves total mass for every slider value", () => {
  for (let rate = 0; rate <= 100; rate++) {
    const outcomes = twoCoinOutcomes(rate);
    const count = groupDistribution(outcomes, countHeads);
    const indicator = groupDistribution(outcomes, pair => Number(countHeads(pair) > 0));
    assert.deepEqual(count.map(group => group.weight), [(100 - rate) ** 2, 2 * rate * (100 - rate), rate ** 2]);
    assert.deepEqual(indicator.map(group => group.weight), [count[0].weight, count[1].weight + count[2].weight]);
    assert.equal(eventMass(count, () => true).totalWeight, 10000);
  }
  assert.equal(eventMass(groupDistribution(twoCoinOutcomes(75), countHeads), x => x === 1).probability, 3 / 8);
});

test("the boundary mass accounts for the difference between strict and inclusive tails", () => {
  const tickets = [44, 26, 14, 10, 6].map((weight, value) => ({ value, weight }));
  const mass = (mode, threshold) => eventMass(tickets, compareToThreshold(mode, threshold));
  assert.equal(mass("ge", 2).probability, 0.3);
  assert.equal(mass("gt", 2).probability, 0.16);
  assert.equal(mass("le", 2).probability, 0.84);
  assert.equal(mass("lt", 2).probability, 0.7);
  for (let threshold = -1; threshold <= 5; threshold++) {
    assert.equal(mass("gt", threshold).selectedWeight + mass("le", threshold).selectedWeight, 100);
    assert.equal(mass("ge", threshold).selectedWeight + mass("lt", threshold).selectedWeight, 100);
    assert.equal(mass("ge", threshold).selectedWeight - mass("gt", threshold).selectedWeight, tickets[threshold]?.weight ?? 0);
  }
});

test("a distribution rejects invalid measures and values", () => {
  assert.throws(() => groupDistribution([], countHeads), RangeError);
  assert.throws(() => groupDistribution([{ value: "HT", weight: 0 }], countHeads), RangeError);
  assert.throws(() => groupDistribution([{ value: "HT", weight: 1 }], () => Infinity), RangeError);
  assert.throws(() => twoCoinOutcomes(101), RangeError);
  assert.throws(() => compareToThreshold("unknown", 2), RangeError);
});

test("threshold and grouping examples use their stated outcome and probability masses", () => {
  const mass = (weights, mode, boundary) => eventMass(weights.map((weight, value) => ({ value, weight })), compareToThreshold(mode, boundary)).probability;
  const audit = [{ value: "supported", weight: 55 }, { value: "weak", weight: 30 }, { value: "unsupported", weight: 15 }];
  assert.deepEqual(groupDistribution(audit, label => Number(label !== "supported")).map(group => group.weight), [55, 45]);
  assert.equal(mass([60, 30, 10], "gt", 1), 0.10);
  assert.equal(mass([60, 30, 10], "ge", 1), 0.40);
  assert.equal(mass([20, 35, 30, 15], "gt", 2), 0.15);
  const payoffs = [{ value: -200, weight: 10 }, { value: 0, weight: 30 }, { value: 100, weight: 60 }];
  assert.equal(eventMass(payoffs, compareToThreshold("lt", 0)).probability, 0.10);
  assert.equal(eventMass(payoffs, compareToThreshold("le", 0)).probability, 0.40);
  assert.equal(mass([10, 25, 40, 25], "le", 2), 0.75);
});

for (const [index, correct, wrong, invalid] of [
  [0, "one", "zero", "heads"], [1, "5/8", "1/2", "0.625"], [2, "10%", "90%", "10 pp"],
  [3, "16%", "30%", "16 pp"], [4, "75%", "35%", "75 pp"], [5, "27%", "9%", "27 pp"],
]) {
  test("grades distribution exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
