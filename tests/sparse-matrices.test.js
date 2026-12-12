import test from "node:test";
import assert from "node:assert/strict";
import { applyCSR, storageBytes, toCSR } from "../assets/js/sparse-matrices.js";
import { scaledDifference, vectorNorm } from "../assets/js/vector-distances.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/sparse-matrices-feature-scales.js";

test("CSR represents empty rows and uses matching stored vector coordinates", () => {
  const model = toCSR([[0, 5, 0], [0, 0, 0], [-2, 0, 4]]);
  assert.deepEqual(model, { width: 3, values: [5, -2, 4], columns: [1, 0, 2], offsets: [0, 1, 1, 3] });
  assert.deepEqual(applyCSR(model, [2, 3, 5]), [15, 0, 16]);
  assert.deepEqual(applyCSR(toCSR([[0, 0], [0, 0]]), [1, 1]), [0, 0]);
  assert.throws(() => applyCSR(model, [1, 2]), RangeError);
});

test("payload break-even and scaled distance comparisons match the examples", () => {
  assert.deepEqual(storageBytes(4, 5, 7), { dense: 80, csr: 76 });
  assert.deepEqual(storageBytes(4, 5, 8), { dense: 80, csr: 84 });
  assert.deepEqual(storageBytes(1000, 5000, 25000), { dense: 20000000, csr: 204004 });
  assert.throws(() => storageBytes(2, 2, 5), RangeError);
  const a = scaledDifference([120, 2], [100, 2], [10, 1]);
  const b = scaledDifference([110, 5], [100, 2], [10, 1]);
  assert.ok(vectorNorm(a) < vectorNorm(b));
  assert.ok(vectorNorm(a) > vectorNorm(scaledDifference([110, 5], [100, 2], [10, 2])));
  assert.ok(Math.abs(scaledDifference([0.12, 2], [0.1, 2], [0.01, 1])[0] - a[0]) < 1e-12);
});

for (const [index, correct, wrong, invalid] of [
  [0,"5","4","five"],
  [1,"none","three","unknown"],
  [2,"44","40","44%"],
  [3,"scale","center","unknown"],
  [4,"2","20","2%"],
  [5,"both","old","unknown"],
]) {
  test("grades sparse matrix exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
