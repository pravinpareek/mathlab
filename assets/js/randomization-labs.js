import { binaryABEffect, chooseTreatment, exactBinaryRandomization } from "./ab-randomization.js";
import { probabilityLabel, renderProbabilityBars } from "./probability-bars.js";
import { seededRandom } from "./simulation-random.js";

const points = new Intl.NumberFormat("en", { maximumFractionDigits: 2, signDisplay: "exceptZero" });
const records = [
  [0, 1, true], [0, 1, false], [1, 1, true], [0, 1, false], [0, 0, true], [1, 1, true],
  [0, 1, true], [1, 1, true], [0, 1, true], [0, 0, true], [1, 1, false], [0, 1, true],
].map(([control, treatment, delivers], index) => ({ control, treatment, delivers, label: "U" + (index + 1) }));

export function exploreAssignmentPopulation(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Follow each user from assignment to analysis</h3>
      <p>Randomize 12 users, six to each version. Some users assigned B still receive A. Compare the effect when all assigned users count with the result after dropping those B users.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="ab-analysis-population">Analysis population</label>
        <select class="lab-select" id="ab-analysis-population"><option value="assigned">All users by original assignment</option><option value="exposed">Drop B users who received A</option></select>
        <button class="button quiet" type="button" data-reassign-users>Randomize again</button>
        <p class="lab-assumption">One user is the randomized unit, and each outcome records whether that user converted. Outcomes are available for all users.</p>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table contingency-table" aria-label="User assignment, received version, and conversion">
          <thead><tr><th scope="col">User</th><th scope="col">Assigned</th><th scope="col">Received</th><th scope="col">Converted</th></tr></thead>
          <tbody data-assignment-rows></tbody>
        </table>
        <figcaption>Shading marks a B assignment that received A. A dash marks an observation dropped by the chosen analysis.</figcaption>
      </figure>
    </div>
    <p role="status" class="lab-reading" data-reading></p>`;
  const mode = container.querySelector("#ab-analysis-population");
  const rows = container.querySelector("[data-assignment-rows]");
  const reading = container.querySelector("[data-reading]");
  let seed = 123;
  function update() {
    const treatment = chooseTreatment(records.length, 6, seededRandom(seed));
    const users = records.map((record, i) => {
      const assignedB = treatment.has(i);
      const receivedB = assignedB && record.delivers;
      const outcome = receivedB ? record.treatment : record.control;
      const dropped = mode.value === "exposed" && assignedB && !receivedB;
      return { ...record, assignedB, receivedB, outcome, dropped };
    });
    rows.innerHTML = users.map(({ label, assignedB, receivedB, outcome, dropped }) => `
      <tr data-logic-active="${assignedB && !receivedB}">
        <th scope="row">${label}</th><td>${assignedB ? "B" : "A"}</td><td>${receivedB ? "B" : "A"}</td><td>${dropped ? "—" : outcome ? "Yes" : "No"}</td>
      </tr>`).join("");
    const a = users.filter(user => !user.assignedB);
    const b = users.filter(user => user.assignedB && !user.dropped);
    const successes = arm => arm.reduce((sum, user) => sum + user.outcome, 0);
    const { aRate, bRate, difference } = binaryABEffect(successes(a), a.length, successes(b), b.length);
    const excluded = b.length < 6 ? ` The B denominator excludes ${6 - b.length} assigned ${b.length === 5 ? "user" : "users"}.` : "";
    reading.textContent = `A: ${successes(a)}/${a.length} (${probabilityLabel(aRate)}). B: ${successes(b)}/${b.length} (${probabilityLabel(bRate)}). B − A is ${points.format(difference * 100)} percentage points.${excluded}`;
  }
  mode.addEventListener("change", update);
  container.querySelector("[data-reassign-users]").addEventListener("click", () => { seed++; update(); });
  update();
}

export function exploreRandomizationNull(container) {
  const outcomes = [0, 1, 0, 1, 1, 0, 1, 0];
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Reassign group labels under the sharp null</h3>
      <p>Eight users have four conversions. Initially the four converters were all assigned to B. Count how many balanced allocations are at least as extreme, then try another observed allocation.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="ab-randomization-tail">Alternative</label>
        <select class="lab-select" id="ab-randomization-tail"><option value="two-sided">Any conversion-rate difference</option><option value="greater">B converts more often</option></select>
        <button class="button quiet" type="button" data-try-allocation>Try another observed allocation</button>
        <p class="lab-assumption">Under the sharp null, every user’s conversion stays the same when labels change. All allocations of four labels B and four labels A are equally likely.</p>
      </div>
      <figure class="lab-drawing">
        <ul class="mass-chart" data-randomization-bars aria-label="Probability of each conversion count in B under reassignment"></ul>
        <figcaption>Each bar shows a B conversion count and its probability under reassignment. Dots mark counts included in the p-value.</figcaption>
      </figure>
    </div>
    <p role="status" class="lab-reading" data-reading></p>`;
  const tail = container.querySelector("#ab-randomization-tail");
  const bars = container.querySelector("[data-randomization-bars]");
  const reading = container.querySelector("[data-reading]");
  let treatment = new Set([1, 3, 4, 6]);
  let seed = 49;
  function update() {
    const result = exactBinaryRandomization(outcomes, treatment, tail.value);
    renderProbabilityBars(bars, result.rows.map(({ k, ...row }) => ({
      label: k, description: `${k} conversions in B`, ...row,
    })));
    reading.textContent = `Observed B conversions: ${result.observed} of 4. B − A is ${points.format(result.effect.difference * 100)} percentage points. The p-value is ${result.tail} of ${result.totalAllocations} allocations (${probabilityLabel(result.p)}).`;
  }
  tail.addEventListener("change", update);
  container.querySelector("[data-try-allocation]").addEventListener("click", () => {
    const random = seededRandom(seed++);
    let next = chooseTreatment(8, 4, random);
    while ([...next].every(i => treatment.has(i))) next = chooseTreatment(8, 4, random);
    treatment = next;
    update();
  });
  update();
}
