import test from "node:test";
import assert from "node:assert/strict";
import { checkNetworkGradient, exampleNetwork, networkBackward, networkForward } from "../assets/js/small-network.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/small-network.js";

test("forward values and both backward paths reproduce the worked network", () => {
  const values = networkForward(exampleNetwork, 2, 0.5);
  assert.deepEqual(values, { za: 1, zb: 1, ha: 1, hb: 1, prediction: 1.5, error: 1, loss: 0.5 });
  const gradient = networkBackward(exampleNetwork, 2, values);
  assert.deepEqual(gradient, {
    prediction: 1, ha: 2, hb: -1, za: 2, zb: -1, input: 1.5, wa: 4, ba: 2, wb: -2, bb: -1, va: 1, vb: 1, c: 1,
  });
  const upper = networkForward(exampleNetwork, 2 + 1e-4, 0.5).loss;
  const lower = networkForward(exampleNetwork, 2 - 1e-4, 0.5).loss;
  assert.ok(Math.abs((upper - lower) / 2e-4 - gradient.input) < 1e-9);
  assert.ok(Math.abs(networkForward({ ...exampleNetwork, wa: 0.6 }, 2, 0.5).loss - 0.18) < 1e-12);
});

test("parameter finite differences agree away from the kink and expose it at the center", () => {
  for (const key of Object.keys(exampleNetwork)) {
    const { analytic, numeric, crossesKink } = checkNetworkGradient(exampleNetwork, 2, 0.5, key, 0.01);
    assert.ok(Math.abs(analytic - numeric) < 1e-12, key);
    assert.equal(crossesKink, false);
  }
  const kink = checkNetworkGradient({ ...exampleNetwork, wa: 0.5 }, 2, 0.5, "wa", 0.01);
  assert.equal(kink.analytic, 0);
  assert.ok(Math.abs(kink.numeric + 1.96) < 1e-12);
  assert.equal(kink.crossesKink, true);
  const inactive = checkNetworkGradient({ ...exampleNetwork, wa: 0.25 }, 2, 0.5, "wa", 0.01);
  assert.equal(inactive.analytic, 0);
  assert.equal(inactive.numeric, 0);
});

for (const [index, correct, wrong, invalid] of [
  [0,"2","4","two"],
  [1,"-6","-1","minus six"],
  [2,"4","8","four"],
  [3,"add","product","wrong"],
  [4,"zero","one","wrong"],
  [5,"smooth","bug","wrong"],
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
