import test from "node:test";
import assert from "node:assert/strict";
import { thinQR, qrLeastSquares } from "../assets/js/matrix-qr.js";
import { transposeMatrix, applyMatrix } from "../assets/js/matrix-maps.js";
import { multiplyMatrices } from "../assets/js/matrix-composition.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/orthogonal-bases-qr.js";

const near = (actual, expected) => actual.forEach((x, i) => assert.ok(Math.abs(x - expected[i]) < 1e-12, String(x)));
const design = [[1, 0], [1, 1], [1, 2]];

test("thin QR reconstructs the design and yields orthonormal columns", () => {
  const { q, r } = thinQR(design);
  near(multiplyMatrices(q, r).flat(), design.flat());
  near(multiplyMatrices(transposeMatrix(q), q).flat(), [1, 0, 0, 1]);
  near(r.flat(), [Math.sqrt(3), Math.sqrt(3), 0, Math.sqrt(2)]);
  assert.equal(thinQR([[1, 2], [1, 2], [0, 0]]), null);
  assert.equal(thinQR([[0, 1], [0, 0]]), null);
  assert.equal(thinQR([[1, 2]]), null);
});

test("QR fit yields perpendicular residuals and handles an exact line", () => {
  const fit = qrLeastSquares(design, [1, 1, 4]);
  near(fit.coefficients, [0.5, 1.5]);
  near(fit.fitted, [0.5, 2, 3.5]);
  near(fit.residual, [0.5, -1, 0.5]);
  near(applyMatrix(transposeMatrix(design), fit.residual), [0, 0]);
  near(qrLeastSquares(design, [1, 2.5, 4]).residual, [0, 0, 0]);
});

for (const [index, correct, wrong, invalid] of [[0,"-2","2","-2%"],[1,"residual","projection","unknown"],[2,"0","1","0%"],[3,"dependent","normalize","unknown"],[4,"1.5","3","1.5%"],[5,"projection","coordinates","unknown"]]) {
  test("grades orthogonal basis exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
