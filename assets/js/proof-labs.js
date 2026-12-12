import { checkEvenSumProof, classifyTrial, evenSumSteps, trialClaims } from "./proofs.js";

const sample = Array.from({ length: 24 }, (_, i) => i + 2);
const outcomes = {
  untested: { mark: "·", label: "Untested" },
  outside: { mark: "–", label: "Hypothesis false" },
  passes: { mark: "✓", label: "Both true" },
  counterexample: { mark: "×", label: "Counterexample" },
};

export function searchCounterexamples(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Try cases that could defeat a claim</h3>
      <p>For “odd implies prime”, compare 3, 6, and 9. Then test the full displayed range for “multiple of 4 implies even”. What does that search establish?</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="proof-claim">Claim about integers n ≥ 2</label>
        <select id="proof-claim" class="lab-select">
          ${trialClaims.map(({ label }, index) => `<option value="${index}">${label}</option>`).join("")}
        </select>
        <label for="proof-candidate">Candidate n <span data-proof-candidate aria-hidden="true"></span></label>
        <input type="range" id="proof-candidate" min="2" max="25" step="1" value="3">
        <button class="button quiet" type="button" data-proof-scan>Test 2–25</button>
      </div>
      <figure class="lab-drawing">
        <div class="proof-sample" aria-hidden="true">
          ${sample.map(n => `<div class="proof-case"><span>${n}</span><span data-proof-mark></span></div>`).join("")}
        </div>
        <figcaption class="proof-key">
          ${Object.values(outcomes).map(({ mark, label }) => `<span>${mark} ${label}</span>`).join("")}
        </figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const claimInput = container.querySelector("#proof-claim");
  const candidate = container.querySelector("#proof-candidate");
  const reading = container.querySelector("[data-reading]");
  const cells = [...container.querySelectorAll(".proof-case")];
  const triedByClaim = trialClaims.map(() => new Set());

  function update() {
    const index = Number(claimInput.value);
    const claim = trialClaims[index];
    const n = candidate.valueAsNumber;
    const tried = triedByClaim[index];
    tried.add(n);
    container.querySelector("[data-proof-candidate]").textContent = n;
    const counterexamples = [];
    for (const [i, value] of sample.entries()) {
      const outcome = tried.has(value) ? classifyTrial(claim, value) : "untested";
      cells[i].dataset.outcome = outcome;
      cells[i].dataset.active = value === n;
      cells[i].querySelector("[data-proof-mark]").textContent = outcomes[outcome].mark;
      if (outcome === "counterexample") counterexamples.push(value);
    }

    const status = classifyTrial(claim, n);
    const detail = status === "outside" ? `The hypothesis “${claim.hypothesisText}” is false, so this case cannot refute the claim.`
      : status === "passes" ? `The hypothesis and conclusion both hold. This case agrees with the claim.`
        : `The hypothesis “${claim.hypothesisText}” holds and the conclusion “${claim.conclusionText}” fails.`;
    const summary = counterexamples.length > 0
      ? `Found ${counterexamples.length} ${counterexamples.length === 1 ? "counterexample" : "counterexamples"} (${counterexamples.join(", ")}). One suffices to refute the claim.`
      : `No counterexample among the ${tried.size} tested ${tried.size === 1 ? "value" : "values"}. The claim covers every integer n ≥ 2.`;
    reading.textContent = `For n = ${n}, ${detail.charAt(0).toLowerCase() + detail.slice(1)} ${summary}`;
  }

  claimInput.addEventListener("change", update);
  candidate.addEventListener("input", update);
  container.querySelector("[data-proof-scan]").addEventListener("click", () => {
    const tried = triedByClaim[Number(claimInput.value)];
    for (const n of sample) tried.add(n);
    update();
  });
  update();
}

export function assembleEvenSumProof(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Build a proof that two even integers have an even sum</h3>
      <p>Choose how to represent the two inputs, factor their sum, and justify the conclusion. Try using the same factor for both inputs and see which cases that would leave out.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        ${evenSumSteps.map(({ label, options }, index) => `
          <label for="proof-step-${index}">${label}</label>
          <select id="proof-step-${index}" class="lab-select" data-proof-step>
            <option value="">Choose a step</option>
            ${options.map(({ id, text }) => `<option value="${id}">${text}</option>`).join("")}
          </select>`).join("")}
        <button class="button primary" type="button" data-check-proof>Check proof</button>
      </div>
      <figure class="lab-drawing">
        <ol class="proof-chain" aria-label="Proof outline">
          ${["Assumption", "Rewrite", "Conclusion"].map((label, index) => `
            <li><span>${label}</span><strong data-proof-outline="${index}">Choose a step</strong></li>`).join("")}
        </ol>
        <figcaption>The argument starts with arbitrary even integers a and b.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status">Choose steps, then check that the argument follows from its assumptions.</p>`;

  const controls = [...container.querySelectorAll("[data-proof-step]")];
  const outline = [...container.querySelectorAll("[data-proof-outline]")];
  const reading = container.querySelector("[data-reading]");

  function updateOutline() {
    controls.forEach((control, index) => {
      const option = evenSumSteps[index].options.find(({ id }) => id === control.value);
      outline[index].textContent = option?.display ?? option?.text ?? "Choose a step";
      delete outline[index].parentElement.dataset.proofCheck;
    });
    reading.textContent = "Check the current steps to review the argument.";
  }

  for (const control of controls) control.addEventListener("change", updateOutline);
  container.querySelector("[data-check-proof]").addEventListener("click", () => {
    const { firstIssue, feedback } = checkEvenSumProof(controls.map(control => control.value));
    outline.forEach((node, index) => {
      if (firstIssue === -1 || index < firstIssue) node.parentElement.dataset.proofCheck = "valid";
      else if (index === firstIssue) node.parentElement.dataset.proofCheck = "review";
      else delete node.parentElement.dataset.proofCheck;
    });
    reading.textContent = firstIssue === -1 ? feedback : `Step ${firstIssue + 1} needs review. ${feedback}`;
  });
}
