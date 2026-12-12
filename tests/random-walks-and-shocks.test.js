import test from "node:test";
import assert from "node:assert/strict";
import { autoregressiveForecastVariance, pairedShockPaths, randomWalkMoments, simulateForecastSpread } from "../assets/js/random-walks.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/random-walks-and-shocks.js";

test("random-walk variance accumulates with horizon and stable AR variance uses discounted weights", () => {
  assert.deepEqual(randomWalkMoments(10, 1, 2, 9), { mean: 19, variance: 36 });
  assert.deepEqual(randomWalkMoments(10, -1, 2, 9), { mean: 1, variance: 36 });
  assert.equal(autoregressiveForecastVariance(1, 2, 9), 36);
  assert.equal(autoregressiveForecastVariance(0.5, 2, 3), 5.25);
  assert.equal(autoregressiveForecastVariance(-0.5, 2, 3), 5.25);
  assert.equal(autoregressiveForecastVariance(0.5, 2, 0), 0);
});

test("a shared impulse persists in a walk and simulated spread is unchanged by drift", () => {
  assert.deepEqual(pairedShockPaths(-6, 2, 4, 0.5), { walk: [0, 0, -6, -6, -6], reverting: [0, 0, -6, -3, -1.5] });
  const config = { seed: 818, runs: 256, horizon: 9, shockSD: 2, retention: 0.75, drift: 0 };
  const sim = simulateForecastSpread(config);
  const shifted = simulateForecastSpread({ ...config, drift: 1 });
  assert.ok(Math.abs(sim.walk - shifted.walk) < 1e-12);
  assert.equal(sim.reverting, shifted.reverting);
  assert.ok(Math.abs(sim.walk - 6) < 1);
  assert.ok(Math.abs(sim.reverting - Math.sqrt(autoregressiveForecastVariance(0.75, 2, 9))) < 0.5);
  assert.deepEqual(simulateForecastSpread({ ...config, shockSD: 0 }), { walk: 0, reverting: 0 });
});

for (const [index, correct, wrong, invalid] of [
  [0,"18","12","eighteen"],
  [1,"six","grow","unknown"],
  [2,"6","36","six"],
  [3,"2","4","two"],
  [4,"levels-grow","stationary","unknown"],
  [5,"mean","variance","unknown"],
]) {
  test("grades random walks and shocks exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
