import test from "node:test";
import assert from "node:assert/strict";
import { curvatureExamples, quadraticForm } from "../assets/js/local-curvature.js";
import { gradeExercise } from "../assets/js/grading.js";
import { lesson } from "../assets/js/content/hessians-local-curvature.js";

test("mixed curvature can be hidden on both axes", () => {
  const h = curvatureExamples.cross.hessian;
  const c = Math.SQRT1_2;
  assert.equal(quadraticForm(h, [1, 0]), 0);
  assert.equal(quadraticForm(h, [0, 1]), 0);
  assert.ok(Math.abs(quadraticForm(h, [c, c]) - 2) < 1e-12);
  assert.ok(Math.abs(quadraticForm(h, [-c, c]) + 2) < 1e-12);
  assert.equal(quadraticForm(curvatureExamples.bowl.hessian, [0, 1]), 4);
});

test("identical semidefinite Hessians have different higher-order slice signs", () => {
  const { flatBowl, flatSaddle } = curvatureExamples;
  assert.deepEqual(flatBowl.hessian, flatSaddle.hessian);
  assert.equal(quadraticForm(flatBowl.hessian, [0, 1]), 0);
  assert.equal(flatBowl.value(0, 0.5), 0.0625);
  assert.equal(flatSaddle.value(0, 0.5), -0.0625);
  assert.equal(flatSaddle.value(0.5, 0), 0.25);
});

for (const [index, correct, wrong, invalid] of [
  [0,"1","2","one"],
  [1,"saddle","min","unknown"],
  [2,"2","4","2%"],
  [3,"unknown","minimum","invalid"],
  [4,"4","1","4%"],
  [5,"min","global","unknown"],
]) {
  test("grades curvature exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
