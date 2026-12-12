import test from "node:test";
import assert from "node:assert/strict";
import { eventMass } from "../assets/js/probability.js";
import { partitionWeights, pathScale } from "../assets/js/probability-tree.js";
import { lesson } from "../assets/js/content/total-probability-trees.js";
import { gradeExercise } from "../assets/js/grading.js";

const totalEventRate = branches =>
  partitionWeights(branches).reduce((total, branch) => total + branch.eventWeight, 0) / pathScale;

test("partition leaves conserve each branch mass and the whole tree mass", () => {
  for (let priority = 0; priority <= 100; priority++) {
    const branches = [{ share: 100 - priority, eventRate: 10 }, { share: priority, eventRate: 40 }];
    const leaves = partitionWeights(branches);
    let total = 0;
    leaves.forEach(({ eventWeight, complementWeight }, i) => {
      assert.equal(eventWeight + complementWeight, branches[i].share * 100);
      total += eventWeight + complementWeight;
    });
    assert.equal(total, pathScale);
    const delay = totalEventRate(branches);
    assert.ok(delay >= 0.10 && delay <= 0.40);
  }
  assert.equal(totalEventRate([{ share: 75, eventRate: 10 }, { share: 25, eventRate: 40 }]), 0.175);
  assert.equal(totalEventRate([{ share: 100, eventRate: 85 }, { share: 0, eventRate: 97 }]), 0.85);
});

test("probability trees require complete shares and valid rates", () => {
  assert.throws(() => partitionWeights([]), RangeError);
  assert.throws(() => partitionWeights([{ share: 40, eventRate: 20 }]), RangeError);
  assert.throws(() => partitionWeights([{ share: 100, eventRate: -1 }]), RangeError);
  assert.throws(() => partitionWeights([{ share: 100, eventRate: 101 }]), RangeError);
});

test("retry events total terminal leaves, including different outcomes with equal masses", () => {
  const [direct, retry] = partitionWeights([{ share: 70, eventRate: 100 }, { share: 30, eventRate: 50 }]);
  const terminal = [
    { value: "direct", weight: direct.eventWeight },
    { value: "rescued", weight: retry.eventWeight },
    { value: "failed", weight: retry.complementWeight },
  ];
  assert.equal(eventMass(terminal, leaf => leaf !== "failed").probability, 0.85);
  assert.equal(eventMass(terminal, leaf => leaf !== "direct").probability, 0.30);
  assert.equal(eventMass(terminal, leaf => leaf === "failed").probability, 0.15);
  assert.equal(eventMass(terminal, leaf => leaf === "rescued").probability, 0.15);
  assert.equal(eventMass(terminal, () => true).totalWeight, pathScale);
});

test("worked applications and assessment results match the scenario and edge rates", () => {
  assert.equal(totalEventRate([{ share: 60, eventRate: 10 }, { share: 40, eventRate: 35 }]), 0.20);
  assert.equal(totalEventRate([{ share: 70, eventRate: 100 }, { share: 30, eventRate: 50 }]), 0.85);
  assert.equal(totalEventRate([{ share: 50, eventRate: 5 }, { share: 30, eventRate: 10 }, { share: 20, eventRate: 20 }]), 0.095);
  assert.equal(totalEventRate([{ share: 25, eventRate: 12 }, { share: 50, eventRate: 4 }, { share: 25, eventRate: 8 }]), 0.07);
  const delay = [{ share: 40, eventRate: 30 }, { share: 60, eventRate: 10 }];
  assert.equal(partitionWeights(delay)[0].eventWeight / pathScale, 0.12);
  assert.equal(totalEventRate(delay), 0.18);
  assert.equal(totalEventRate([{ share: 80, eventRate: 100 }, { share: 20, eventRate: 25 }]), 0.85);
  assert.equal(totalEventRate([{ share: 50, eventRate: 4 }, { share: 30, eventRate: 10 }, { share: 20, eventRate: 30 }]), 0.11);
});

for (const [index, correct, wrong, invalid] of [
  [0, "tier", "overlap", "other"], [1, "12%", "30%", "12 pp"], [2, "18%", "20%", "18 pp"],
  [3, "85%", "80%", "eighty"], [4, "11%", "44%", "eleven"], [5, "joint-sum", "last-rates", "other"],
]) {
  test("grades total probability exercise " + (index + 1), () => {
    const exercise = lesson.exercises[index];
    assert.equal(gradeExercise(exercise, correct).status, "correct");
    const result = gradeExercise(exercise, wrong);
    assert.equal(result.status, "incorrect");
    assert.ok(result.feedback);
    assert.equal(gradeExercise(exercise, invalid).status, "invalid");
  });
}
