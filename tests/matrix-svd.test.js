import test from "node:test";
import assert from "node:assert/strict";
import { applyMatrix } from "../assets/js/matrix-maps.js";
import { pca2, svd2 } from "../assets/js/matrix-svd.js";
import { dotProduct } from "../assets/js/vector-alignment.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/singular-value-decomposition-pca.js";

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, String(actual));

test("SVD inputs and outputs are orthonormal and their stretches reconstruct each image", () => {
  for (const matrix of [[[1, 1], [0, 1]], [[2, 1], [0, 0]], [[2, 0], [0, -1]], [[1, 0], [0, 1]], [[0, 0], [0, 0]]]) {
    const { u, v, singularValues } = svd2(matrix);
    for (const axes of [u, v]) {
      near(dotProduct(axes[0], axes[1]), 0);
      for (const axis of axes) near(dotProduct(axis, axis), 1);
    }
    for (const [i, axis] of v.entries()) {
      applyMatrix(matrix, axis).forEach((value, j) => near(value, singularValues[i] * u[i][j]));
    }
    assert.ok(singularValues[0] >= singularValues[1] && singularValues[1] >= 0);
  }
  assert.deepEqual(svd2([[2, 0], [0, -1]]).singularValues, [2, 1]);
  assert.equal(svd2([[2, 1], [0, 0]]).singularValues[1], 0);
});

test("centered PCA recovers means and matches discarded variance to reconstruction loss", () => {
  const cloud = [[-2, -2], [2, 2], [-1, 1], [1, -1]];
  const shifted = cloud.map(([x, y]) => [x + 3, y]);
  const first = pca2(cloud, 1);
  const shiftedFit = pca2(shifted, 1);
  near(first.explained, 0.8);
  near(first.variances[0], 16 / 3);
  near(first.sse, 4);
  near(first.sse, (cloud.length - 1) * first.variances[1]);
  assert.deepEqual(shiftedFit.means, [3, 0]);
  near(shiftedFit.sse, 4);
  near(shiftedFit.explained, 0.8);
  near(pca2(cloud, 0).sse, 20);
  near(pca2(cloud, 2).sse, 0);
  near(pca2([[-1, 0], [1, 0], [0, 1], [0, -1]], 1).explained, 0.5);
  assert.equal(pca2([[1, 2], [1, 2]], 1).explained, null);
  assert.throws(() => pca2([[1, 2], [2, 3]], 3), RangeError);
});

for (const [index, correct, wrong, invalid] of [[0,"3","9","three"],[1,"columns","rows","unknown"],[2,"0.8","0.25","80%"],[3,"image","input","unknown"],[4,"4","2","four"],[5,"variance","mean","unknown"]]) {
  test("grades SVD and PCA exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
