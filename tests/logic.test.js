import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/logic-quantifiers.js";
import { gradeExercise } from "../assets/js/grading.js";
import { implies, quantify } from "../assets/js/logic.js";

test("implication fails on one truth-table row and agrees with its contrapositive", () => {
  const truthTable = [
    [true, true, true],
    [true, false, false],
    [false, true, true],
    [false, false, true],
  ];
  for (const [p, q, expected] of truthTable) {
    assert.equal(implies(p, q), expected);
    assert.equal(implies(!q, !p), expected);
    assert.equal(!implies(p, q), p && !q);
  }
  assert.notEqual(implies(false, true), implies(true, false));
  assert.equal(truthTable.filter(([p, q]) => p || q).length, 3);
});

test("quantification returns the first witness and counterexample within the domain", () => {
  const jobs = [{ receipt: true }, { receipt: false }, { receipt: false }];
  const hasReceipt = job => job.receipt;
  assert.deepEqual(quantify(jobs, hasReceipt), {
    all: false, some: true, witnessIndex: 0, counterexampleIndex: 1,
  });
  assert.deepEqual(quantify(jobs.slice(0, 1), hasReceipt), {
    all: true, some: true, witnessIndex: 0, counterexampleIndex: -1,
  });
  assert.deepEqual(quantify(jobs.slice(1), hasReceipt), {
    all: false, some: false, witnessIndex: -1, counterexampleIndex: 0,
  });
  assert.deepEqual(quantify([], hasReceipt), {
    all: true, some: false, witnessIndex: -1, counterexampleIndex: -1,
  });
});

test("negating either quantifier switches the quantifier and negates the predicate on every lab state", () => {
  const jobs = [0, 1, 2, 3];
  for (let scopeMask = 0; scopeMask < 16; scopeMask++) {
    const domain = jobs.filter(job => scopeMask & (1 << job));
    for (let receiptMask = 0; receiptMask < 16; receiptMask++) {
      const hasReceipt = job => Boolean(receiptMask & (1 << job));
      const facts = quantify(domain, hasReceipt);
      const negated = quantify(domain, job => !hasReceipt(job));
      assert.equal(facts.all, domain.every(hasReceipt));
      assert.equal(facts.some, domain.some(hasReceipt));
      assert.equal(!facts.all, negated.some);
      assert.equal(!facts.some, negated.all);
    }
  }
});

test("filtering to completed jobs agrees with checking an implication over all jobs", () => {
  const jobs = [
    { id: "J1", complete: true, receipt: true },
    { id: "J2", complete: false, receipt: true },
    { id: "J3", complete: true, receipt: false },
  ];
  const domain = jobs.filter(job => job.complete);
  const facts = quantify(domain, job => job.receipt);
  assert.equal(domain[facts.counterexampleIndex].id, "J3");
  assert.equal(domain[facts.witnessIndex].id, "J1");
  assert.equal(facts.all, quantify(jobs, job => implies(job.complete, job.receipt)).all);
  const converse = quantify(jobs, job => implies(job.receipt, job.complete));
  assert.equal(jobs[converse.counterexampleIndex].id, "J2");
});

test("threshold equality and quantifier order match the worked cases", () => {
  const scores = [96, 92, 88, 90];
  const result = quantify(scores, score => score >= 90);
  assert.equal(scores[result.counterexampleIndex], 88);
  assert.equal(quantify([200], time => time <= 200).all, true);

  const invoices = ["I1", "I2"];
  const payments = new Map([["P1", "I1"], ["P2", "I2"]]);
  const paymentIds = [...payments.keys()];
  const matches = (invoice, payment) => payments.get(payment) === invoice;
  assert.equal(quantify(invoices, invoice => quantify(paymentIds, payment => matches(invoice, payment)).some).all, true);
  assert.equal(quantify(paymentIds, payment => quantify(invoices, invoice => matches(invoice, payment)).all).some, false);
});

const cases = [
  ["inclusive-or-rows", ["3", "3.0"], ["1", "2"], ["3%", ""]],
  ["implication-failure", ["complete-missing"], ["incomplete-present", "incomplete-missing"], ["false", ""]],
  ["negate-every", ["some-missing"], ["none-present", "some-incomplete"], ["some", ""]],
  ["negate-some", ["all-at-most"], ["some-at-most", "all-below"], ["200", ""]],
  ["empty-scope", ["true-false"], ["false-false", "true-true"], ["true", ""]],
  ["quantifier-order", ["first-only"], ["both", "second-only"], ["1", ""]],
];

for (const [id, correct, incorrect, invalid] of cases) {
  test(`grade the logic lesson’s ${id} exercise and explain common errors`, () => {
    const exercise = lesson.exercises.find(item => item.id === id);
    for (const value of correct) assert.equal(gradeExercise(exercise, value).status, "correct", value);
    for (const value of incorrect) {
      const result = gradeExercise(exercise, value);
      assert.equal(result.status, "incorrect", value);
      assert.ok(result.feedback, `Expected targeted feedback for ${value}`);
    }
    for (const value of invalid) assert.equal(gradeExercise(exercise, value).status, "invalid", value);
  });
}
