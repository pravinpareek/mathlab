import test from "node:test";
import assert from "node:assert/strict";
import { fitDiagnostics } from "../assets/js/least-squares.js";
import { qrLeastSquares } from "../assets/js/matrix-qr.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/least-squares-projection.js";

test("least-squares diagnostics identify the unique best prediction", () => {
  const x = [[1, 0], [1, 1], [1, 2]];
  const y = [1, 3, 2];
  assert.deepEqual(fitDiagnostics(x, y, [1.5, 0.5]), { fitted: [1.5, 2, 2.5], residual: [-0.5, 1, -0.5], dotProducts: [0, 0], sse: 1.5 });
  assert.deepEqual(fitDiagnostics(x, y, [0, 1]).dotProducts, [3, 2]);
  assert.equal(fitDiagnostics(x, y, [0, 1]).sse, 5);
  assert.ok(qrLeastSquares(x, y).coefficients.every((value, i) => Math.abs(value - [1.5, 0.5][i]) < 1e-12));
});

test("perpendicularity and prediction uniqueness hold for a redundant constant design", () => {
  const x = [[1, 1], [1, 1]];
  const y = [2, 4];
  const best = fitDiagnostics(x, y, [3, 0]);
  assert.deepEqual(best, fitDiagnostics(x, y, [1, 2]));
  assert.equal(best.sse, 2);
  assert.deepEqual(best.dotProducts, [0, 0]);
  assert.equal(fitDiagnostics(x, y, [2, 0]).sse, 4);
});

for (const [index, correct, wrong, invalid] of [[0,"3","2","three"],[1,"perpendicular","zero","unknown"],[2,"1.5","0","1.5%"],[3,"normal","exact","unknown"],[4,"0","1","zero"],[5,"prediction","coefficients","unknown"]]) {
  test("grades least squares exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
