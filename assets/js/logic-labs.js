import { implies, quantify } from "./logic.js";

const truth = value => value ? "True" : "False";
const truthRows = [[true, true], [true, false], [false, true], [false, false]];
const expressions = [
  { label: "P → Q · Implication", test: implies, rule: "Only a completed job without a receipt makes P → Q false." },
  { label: "Q → P · Converse", test: (p, q) => implies(q, p), rule: "A receipt on an incomplete job makes the converse false." },
  { label: "¬Q → ¬P · Contrapositive", test: (p, q) => implies(!q, !p), rule: "The contrapositive fails on the same row as P → Q." },
  { label: "¬(P → Q) · Negation", test: (p, q) => !implies(p, q), rule: "The negation is true exactly when the job is complete and the receipt is missing." },
  { label: "P ∧ Q · And", test: (p, q) => p && q, rule: "Both conditions must hold." },
  { label: "P ∨ Q · Inclusive or", test: (p, q) => p || q, rule: "At least one condition must hold. Both may hold." },
];

export function exploreImplication(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Find the row that breaks the rule</h3>
      <p>For “if a job is complete, then it has a receipt”, try complete with no receipt. Then try incomplete with a receipt and switch among the implication, converse, and contrapositive.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="logic-expression">Expression</label>
        <select id="logic-expression" class="lab-select">
          ${expressions.map(({ label }, index) => `<option value="${index}">${label}</option>`).join("")}
        </select>
        <div class="logic-toggles">
          <label><input type="checkbox" id="logic-p" checked> P · Job is complete</label>
          <label><input type="checkbox" id="logic-q"> Q · Receipt is present</label>
        </div>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table" aria-label="Truth table for the chosen expression">
          <thead><tr><th scope="col">P</th><th scope="col">Q</th><th scope="col">Result</th></tr></thead>
          <tbody>
            ${truthRows.map(([p, q]) => `<tr><td>${truth(p)}</td><td>${truth(q)}</td><td data-truth-result></td></tr>`).join("")}
          </tbody>
        </table>
        <figcaption>The highlighted row matches the current checkboxes.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const expression = container.querySelector("#logic-expression");
  const complete = container.querySelector("#logic-p");
  const receipt = container.querySelector("#logic-q");
  const rows = [...container.querySelectorAll(".logic-table tbody tr")];
  const reading = container.querySelector("[data-reading]");

  function update() {
    const { test, rule } = expressions[Number(expression.value)];
    const p = complete.checked;
    const q = receipt.checked;

    truthRows.forEach(([rowP, rowQ], index) => {
      const active = rowP === p && rowQ === q;
      const result = rows[index].querySelector("[data-truth-result]");
      const value = test(rowP, rowQ);
      rows[index].dataset.logicActive = active;
      rows[index].setAttribute("aria-current", String(active));
      result.dataset.truth = value;
      result.textContent = truth(value);
    });

    reading.textContent = `With P ${truth(p).toLowerCase()} and Q ${truth(q).toLowerCase()}, the chosen expression is ${truth(test(p, q)).toLowerCase()}. ${rule}`;
  }

  for (const control of [expression, complete, receipt]) control.addEventListener("change", update);
  update();
}

const jobs = [
  { id: "J1", inScope: true, receipt: true },
  { id: "J2", inScope: true, receipt: true },
  { id: "J3", inScope: true, receipt: false },
  { id: "J4", inScope: false, receipt: false },
];
const claims = {
  all: {
    label: "∀ · Every job has a receipt",
    check: ({ all, counterexampleIndex }) => ({ value: all, evidence: counterexampleIndex,
      reason: all ? "There is no in-scope job missing a receipt." : "This missing receipt is a counterexample." }),
  },
  some: {
    label: "∃ · Some job has a receipt",
    check: ({ some, witnessIndex }) => ({ value: some, evidence: witnessIndex,
      reason: some ? "This receipt is a witness." : "There is no in-scope job with a receipt." }),
  },
  none: {
    label: "¬∃ · No job has a receipt",
    check: ({ some, witnessIndex }) => ({ value: !some, evidence: witnessIndex,
      reason: some ? "This receipt is a counterexample." : "There is no in-scope job with a receipt." }),
  },
  notAll: {
    label: "¬∀ · Not every job has a receipt",
    check: ({ all, counterexampleIndex }) => ({ value: !all, evidence: counterexampleIndex,
      reason: all ? "There is no in-scope job missing a receipt." : "This missing receipt is a witness." }),
  },
};

export function exploreQuantifiers(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Change the scope and test a claim</h3>
      <p>Check “Every job” and “Not every job” with J3 in scope. Remove J3 from the scope without changing its receipt. Then clear the scope and compare “Every job” with “Some job”.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="quantifier-claim">Claim about jobs in scope</label>
        <select id="quantifier-claim" class="lab-select">
          ${Object.entries(claims).map(([id, { label }]) => `<option value="${id}">${label}</option>`).join("")}
        </select>
        <button class="button quiet" type="button" data-clear-scope>Clear scope</button>
        <button class="button quiet" type="button" data-reset-jobs>Reset records</button>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table logic-records" aria-label="Job records and their receipt flags">
          <thead><tr><th scope="col">Job</th><th scope="col">In scope</th><th scope="col">Receipt</th></tr></thead>
          <tbody>
            ${jobs.map(({ id, inScope, receipt }) => `<tr data-job="${id}">
              <th scope="row">${id}</th>
              <td><input type="checkbox" data-scope aria-label="Include job ${id}" ${inScope ? "checked" : ""}></td>
              <td><input type="checkbox" data-receipt aria-label="Receipt for job ${id}" ${receipt ? "checked" : ""}></td>
            </tr>`).join("")}
          </tbody>
        </table>
        <figcaption>A highlighted record supplies a witness or counterexample.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const claim = container.querySelector("#quantifier-claim");
  const reading = container.querySelector("[data-reading]");
  const rows = [...container.querySelectorAll("[data-job]")].map(row => ({
    row,
    scope: row.querySelector("[data-scope]"),
    receipt: row.querySelector("[data-receipt]"),
  }));

  function update() {
    const domain = rows.filter(({ scope }) => scope.checked);
    const result = claims[claim.value].check(quantify(domain, ({ receipt }) => receipt.checked));
    const evidence = domain[result.evidence];
    for (const { row, scope } of rows) {
      row.dataset.inScope = scope.checked;
      row.dataset.logicActive = row === evidence?.row;
    }
    const size = domain.length === 0 ? "The scope is empty."
      : `There ${domain.length === 1 ? "is 1 job" : "are " + domain.length + " jobs"} in scope.`;
    const example = evidence ? ` Job ${evidence.row.dataset.job} ${evidence.receipt.checked ? "has" : "lacks"} a receipt.` : "";
    reading.textContent = `${truth(result.value)}. ${size}${example} ${result.reason}`;
  }

  claim.addEventListener("change", update);
  for (const { scope, receipt } of rows) {
    scope.addEventListener("change", update);
    receipt.addEventListener("change", update);
  }
  container.querySelector("[data-clear-scope]").addEventListener("click", () => {
    for (const { scope } of rows) scope.checked = false;
    update();
  });
  container.querySelector("[data-reset-jobs]").addEventListener("click", () => {
    rows.forEach(({ scope, receipt }, index) => {
      scope.checked = jobs[index].inScope;
      receipt.checked = jobs[index].receipt;
    });
    update();
  });
  update();
}
