import test from "node:test";
import assert from "node:assert/strict";
import { rankVectors, unitVector } from "../assets/js/vector-search.js";
import { cosineSimilarity } from "../assets/js/vector-alignment.js";
import { vectorDistance } from "../assets/js/vector-distances.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/embeddings-vector-search.js";

const docs = [[1, 1], [3, 1], [0, 2], [0, 0]].map((vector, id) => ({ id, vector }));
const ids = ranked => ranked.map(({ id }) => id);

test("raw dot, cosine, and raw distance rank candidates under their own rules", () => {
  assert.deepEqual(ids(rankVectors([1, 1], docs, "dot")), [1, 0, 2, 3]);
  assert.deepEqual(ids(rankVectors([1, 1], docs, "cosine")), [0, 1, 2, 3]);
  assert.deepEqual(ids(rankVectors([1, 1], docs, "distance")), [0, 2, 3, 1]);
  assert.equal(rankVectors([1, 1], docs, "cosine").at(-1).score, null);
  assert.ok(rankVectors([0, 0], docs, "cosine").every(({ score }) => score === null));
  assert.throws(() => rankVectors([1, 1], docs, "not-a-metric"), RangeError);
});

test("normalization gives the cosine-equivalent Euclidean order", () => {
  const q = [1, 1];
  const valid = docs.slice(0, 3);
  const normalized = valid.map(doc => ({ ...doc, vector: unitVector(doc.vector) }));
  assert.deepEqual(ids(rankVectors(unitVector(q), normalized, "distance")), ids(rankVectors(q, valid, "cosine")));
  for (const { vector } of valid) {
    const identity = vectorDistance(unitVector(q), unitVector(vector)) ** 2;
    assert.ok(Math.abs(identity - (2 - 2 * cosineSimilarity(q, vector))) < 1e-12);
  }
  assert.equal(unitVector([0, 0]), null);
});

for (const [index, correct, wrong, invalid] of [
  [0,"4","3","four"],
  [1,"exclude","zero","unknown"],
  [2,"1","0.5","1%"],
  [3,"near","far","unknown"],
  [4,"1","4","one"],
  [5,"direction","truth","unknown"],
]) {
  test("grades vector search exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
