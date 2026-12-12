import test from "node:test";
import assert from "node:assert/strict";
import { averageRegretCurves, simulateBandit } from "../assets/js/bandit-policies.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/bandit-policies.js";

const means = [0.35, 0.65, 0.45];
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10);

test("bandit policies initialize each arm and replay stable paired reward streams", () => {
  const histories = ["greedy", "epsilon", "ucb"].map(policy => simulateBandit(means, 60, policy, 7));
  for (const history of histories) {
    assert.deepEqual(history.slice(0, 3).map(row => row.arm), [0, 1, 2]);
    assert.deepEqual(history.slice(0, 3), histories[0].slice(0, 3));
    assert.ok(history.every((row, i) => row.counts.reduce((sum, count) => sum + count, 0) === i + 1));
  }
  assert.deepEqual(simulateBandit(means, 5, "ucb", 7), histories[2].slice(0, 5));
  assert.deepEqual(simulateBandit(means, 60, "epsilon", 7, 0), histories[0]);
  const last = histories.map(history => history.at(-1));
  assert.deepEqual(last.map(row => row.counts), [[3, 3, 54], [4, 17, 39], [14, 18, 28]]);
  assert.deepEqual(last.map(row => row.rewardTotal), [24, 24, 25]);
  last.forEach(row => near(row.regret, row.counts[0] * 0.3 + row.counts[2] * 0.2));
});

test("averaged regret includes its origin, is monotone, and vanishes for tied means", () => {
  const curves = averageRegretCurves(means, 100, 812, 40, 0.1);
  curves.forEach(curve => {
    assert.equal(curve[0], 0);
    assert.equal(curve.length, 101);
    assert.ok(curve.every((value, i) => !i || value >= curve[i - 1]));
  });
  near(curves[0][100], 13.17);
  near(curves[1][100], 9.5575);
  near(curves[2][100], 11.12);
  assert.deepEqual(averageRegretCurves([0.5, 0.5, 0.5], 5, 7, 3, 1), Array.from({ length: 3 }, () => Array(6).fill(0)));
});

test("UCB and uniform exploration use observed rewards while deterministic limits are exact", () => {
  const ucb = simulateBandit([0, 1], 8, "ucb", 2);
  assert.equal(ucb[2].arm, 1);
  assert.equal(ucb[2].reason, "Highest UCB1 index");
  assert.ok(ucb.every(row => row.reward === row.arm));
  const random = simulateBandit([0, 1], 8, "epsilon", 2, 1);
  assert.ok(random.slice(2).every(row => row.reason === "Explore uniformly"));
  assert.throws(() => simulateBandit(means, 10, "greedy", 2, 1.1), RangeError);
});

for (const [index, correct, wrong, invalid] of [
  [0, "0.6", "0.375", "60%"],
  [1, "0.85", "0.8", "85%"],
  [2, "0.6", "0.2", "60%"],
  [3, "chosen", "all", "wrong"],
  [4, "few", "many", "wrong"],
  [5, "vary", "same", "wrong"],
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
