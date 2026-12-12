import test from "node:test";
import assert from "node:assert/strict";
import { approximateBinaryExperiment, compareGain, rolloutDecision } from "../assets/js/experiment-interpretation.js";
import { lesson } from "../assets/js/content/experiment-interpretation.js";
import { gradeExercise } from "../assets/js/grading.js";

const summarize = (a, b, size) => approximateBinaryExperiment({ successes: a, size }, { successes: b, size });
const close = (a, b, tolerance = 1e-8) => assert.ok(Math.abs(a - b) < tolerance);

test("the same estimate can have different uncertainty at different sizes", () => {
  const pilot = summarize(100, 120, 1000);
  const full = summarize(1000, 1200, 10000);
  close(pilot.difference, 0.02);
  close(full.difference, pilot.difference);
  close(full.relativeLift, 0.20);
  close(pilot.standardError / full.standardError, Math.sqrt(10));
  assert.ok(pilot.interval.lower < 0 && pilot.p > 0.05);
  assert.ok(full.interval.lower > 0.01 && full.p < 0.05);
  assert.deepEqual([full.interval.lower, full.interval.upper].map(value => (value * 100).toFixed(2)), ["1.13", "2.87"]);
});

test("an interval above zero can be entirely below the practical threshold", () => {
  const preciseSmall = summarize(10000, 10300, 100000);
  assert.ok(preciseSmall.interval.lower > 0);
  assert.ok(preciseSmall.p < 0.05);
  assert.equal(compareGain(preciseSmall.interval, 0.01), "below");
  assert.equal(compareGain(preciseSmall.interval, 0.005), "overlaps");
  assert.equal(compareGain({ lower: 0.01, upper: 0.02 }, 0.01), "above");
  assert.equal(compareGain({ lower: 0, upper: 0.01 }, 0.01), "overlaps");
  assert.equal(compareGain(summarize(0, 0, 100).interval, 0.01), "unavailable");
});

test("the rollout rule distinguishes a clear, unresolved, and breached guardrail", () => {
  const primary = summarize(1000, 1200, 10000).interval;
  const uncertain = summarize(100, 125, 10000).interval;
  const clear = summarize(100, 105, 10000).interval;
  const breached = summarize(100, 200, 10000).interval;
  assert.equal(rolloutDecision(primary, 0.01, uncertain, 0.004), "hold");
  assert.equal(rolloutDecision(primary, 0.01, clear, 0.004), "rollout");
  assert.equal(rolloutDecision(primary, 0.01, breached, 0.004), "stop");
  assert.equal(rolloutDecision(primary, 0.01, { lower: 0, upper: 0.004 }, 0.004), "rollout");
  assert.equal(rolloutDecision(primary, 0.01, null, 0.004), "hold");
  assert.deepEqual([uncertain.lower, uncertain.upper].map(value => (value * 100).toFixed(2)), ["-0.04", "0.54"]);
});

for (const [index, correct, wrong, invalid] of [
  [0, "2 pp", "20 pp", "2%"], [1, "20%", "2%", "20 pp"], [2, "1.1 pp", "2.9 pp", "1.1%"],
  [3, "small", "rollout", "unknown"], [4, "hold", "stop", "none"], [5, "imprecise", "equivalent", "none"],
]) {
  test("grades experiment interpretation exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
