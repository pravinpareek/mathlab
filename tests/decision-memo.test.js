import test from "node:test";
import assert from "node:assert/strict";
import { assessMemoGate, decisionEvidence, replayMemoMonitor } from "../assets/js/decision-memo.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/decision-memo.js";

test("a recommendation checks practical evidence and stressed workload independently", () => {
  assert.ok(Math.abs(decisionEvidence.large.lower - 0.2962528998751593) < 1e-12);
  const report = assessMemoGate("large", .15, 60);
  assert.deepEqual([report.evidencePass, report.capacityPass, report.recommendation], [true, false, "pilot"]);
  assert.equal(assessMemoGate("large", .15, 80).recommendation, "stage");
  assert.equal(assessMemoGate("large", .30, 80).recommendation, "pilot");
  assert.equal(assessMemoGate("small", .15, 80).recommendation, "pilot");
  assert.equal(assessMemoGate("large", .15, 35).recommendation, "hold");
});

test("alerts use known workload immediately and wait for the necessary outcome cohorts", () => {
  const dayFour = replayMemoMonitor(4, 2, 60);
  assert.deepEqual([dayFour.overloadDay, dayFour.evidenceAlertDay, dayFour.pending, dayFour.pause], [4, null, 2, true]);
  assert.equal(replayMemoMonitor(6, 2, 65).evidenceAlertDay, 6);
  assert.equal(replayMemoMonitor(6, 3, 65).pause, false);
  assert.equal(replayMemoMonitor(7, 3, 65).evidenceAlertDay, 7);
});

for (const [index, correct, wrong, invalid] of [
  [0, "0.13", "0.43", "13%"],
  [1, "20", "140", "twenty"],
  [2, "6", "4", "six"],
  [3, "pilot", "full", "wrong"],
  [4, "clear", "guarantee", "wrong"],
  [5, "specific", "watch", "wrong"],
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
