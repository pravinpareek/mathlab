import test from "node:test";
import assert from "node:assert/strict";
import { poolCounts, weightedMean } from "../assets/js/aggregation.js";
import { lesson } from "../assets/js/content/weighted-averages-aggregation.js";
import { gradeExercise } from "../assets/js/grading.js";

test("pooling counts agrees with the denominator-weighted rate", () => {
  const groups = [{ successes: 80, exposures: 100 }, { successes: 180, exposures: 300 }];
  const result = poolCounts(groups);
  assert.deepEqual(result, { successes: 260, exposures: 400, rate: 0.65 });
  const values = groups.map(group => ({ value: group.successes / group.exposures, weight: group.exposures }));
  assert.equal(weightedMean(values), 0.65);
  assert.equal(weightedMean(values.map(group => ({ ...group, weight: 1 }))), 0.7);
  assert.equal(weightedMean(values.map(group => ({ ...group, weight: group.weight * 4 }))), 0.65);
});

test("merging disjoint groups in stages produces the same pool", () => {
  const groups = [{ successes: 12, exposures: 20 }, { successes: 18, exposures: 60 }, { successes: 10, exposures: 20 }];
  const combined = poolCounts(groups);
  assert.deepEqual(combined, { successes: 40, exposures: 100, rate: 0.4 });
  assert.deepEqual(poolCounts([poolCounts(groups.slice(0, 2)), groups[2]]), combined);
});

test("zero exposures and zero weights handle empty groups without inventing a rate", () => {
  const empty = { successes: 0, exposures: 0 };
  assert.deepEqual(poolCounts([empty, empty]), { ...empty, rate: null });
  assert.deepEqual(poolCounts([]), { ...empty, rate: null });
  assert.deepEqual(poolCounts([empty, { successes: 12, exposures: 20 }]), { successes: 12, exposures: 20, rate: 0.6 });
  assert.equal(poolCounts([{ successes: 0, exposures: 20 }]).rate, 0);
  assert.equal(weightedMean([{ value: 80, weight: 0 }]), null);
  assert.equal(weightedMean([{ value: 80, weight: 0 }, { value: 60, weight: 10 }]), 60);
});

test("worked examples weight the underlying unit for accuracy, latency, and price", () => {
  const result = poolCounts([{ successes: 45, exposures: 50 }, { successes: 30, exposures: 100 }]);
  assert.equal(result.rate, 0.5);
  assert.equal(weightedMean([{ value: 0.9, weight: 1 }, { value: 0.3, weight: 1 }]), 0.6);
  assert.equal(weightedMean([{ value: 100, weight: 900 }, { value: 400, weight: 100 }]), 130);
  assert.equal(weightedMean([{ value: 20, weight: 40 }, { value: 30, weight: 60 }]), 26);
});

test("different traffic mixes reverse the ranking, and using a common mix restores the within-group order", () => {
  const observedA = poolCounts([{ successes: 18, exposures: 20 }, { successes: 32, exposures: 80 }]);
  const observedB = poolCounts([{ successes: 64, exposures: 80 }, { successes: 6, exposures: 20 }]);
  assert.equal(observedA.rate, 0.5);
  assert.equal(observedB.rate, 0.7);
  const common = (returning, fresh, returningWeight) => weightedMean([
    { value: returning, weight: returningWeight }, { value: fresh, weight: 100 - returningWeight },
  ]);
  for (const [weight, a, b] of [[0, 40, 30], [50, 65, 55], [70, 75, 65], [100, 90, 80]]) {
    assert.equal(common(90, 40, weight), a);
    assert.equal(common(80, 30, weight), b);
  }
  assert.equal(common(90, 40, 50), common(80, 30, 70));
  assert.equal(common(85, 45, 60) - common(80, 35, 60), 7);
});

test("aggregation rejects invalid group counts and weights", () => {
  for (const group of [
    { successes: -1, exposures: 10 }, { successes: 11, exposures: 10 },
    { successes: 1, exposures: 2.5 }, { successes: NaN, exposures: 1 },
  ]) assert.throws(() => poolCounts([group]), RangeError);
  const large = { successes: 0, exposures: Number.MAX_SAFE_INTEGER };
  assert.throws(() => poolCounts([large, large]), RangeError);
  assert.throws(() => weightedMean([{ value: 5, weight: -1 }]), RangeError);
  assert.throws(() => weightedMean([{ value: Infinity, weight: 1 }]), RangeError);
  assert.throws(() => weightedMean([{ value: 1e308, weight: 10 }]), RangeError);
});

const cases = [
  ["pool-two-groups", ["37.5", "37.5%"], ["45", "30", "0.375"], ["37.5 pp", ""]],
  ["weighted-latency", ["80", "80 ms"], ["125", "170"], ["80%", "80 seconds"]],
  ["empty-denominator", ["undefined"], ["zero", "half"], ["0%", ""]],
  ["recover-traffic-share", ["75", "75%"], ["25", "65"], ["75 visits", ""]],
  ["spot-the-reversal", ["pooled-reversal"], ["a-always", "unweighted"], ["B", ""]],
  ["common-mix-gap", ["7", "7 pp", "7 percentage points"], ["5", "7.5", "10"], ["7%", ""]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the aggregation lesson’s ${id} exercise and explain common errors`, () => {
    const exercise = lesson.exercises.find(item => item.id === id);
    for (const value of correct) assert.equal(gradeExercise(exercise, value).status, "correct", value);
    for (const value of incorrect) {
      const result = gradeExercise(exercise, value);
      assert.equal(result.status, "incorrect", value);
      assert.ok(result.feedback, `Expected targeted feedback for ${value}`);
    }
    for (const value of invalid) assert.equal(gradeExercise(exercise, value).status, "invalid", value);
  });
}
