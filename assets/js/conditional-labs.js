import { eventTable, overlapBounds } from "./conditional-probability.js";

const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 });
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

function table(label, [a, notA], [b, notB]) {
  return `<table class="logic-table contingency-table" aria-label="${label}">
    <thead><tr><td></td><th scope="col">${b}</th><th scope="col">${notB}</th><th scope="col">Total</th></tr></thead>
    <tbody>
      <tr><th scope="row">${a}</th><td data-cell="both"></td><td data-cell="onlyA"></td><td data-cell="countA"></td></tr>
      <tr><th scope="row">${notA}</th><td data-cell="onlyB"></td><td data-cell="neither"></td><td data-cell="countNotA"></td></tr>
      <tr><th scope="row">Total</th><td data-cell="countB"></td><td data-cell="countNotB"></td><td data-cell="total"></td></tr>
    </tbody>
  </table>`;
}

function fillTable(container, counts, whole = [], part = []) {
  const values = { ...counts, countNotA: counts.total - counts.countA, countNotB: counts.total - counts.countB };
  for (const cell of container.querySelectorAll("[data-cell]")) {
    const key = cell.dataset.cell;
    const selected = part.includes(key);
    const eligible = whole.includes(key);
    cell.textContent = `${values[key]}${selected ? " •" : ""}`;
    cell.dataset.countRole = selected ? "part" : eligible ? "whole" : "";
    if (selected || eligible) {
      cell.setAttribute("aria-label", `${values[key]}, ${selected ? "counted in the event" : "in the reference group"}`);
    } else cell.removeAttribute("aria-label");
  }
}

export function exploreReferenceGroups(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Use the denominator named in the question</h3>
      <p>Compare “supported among retrieved” with “retrieved among supported.” Watch the reference group change even though the overlap stays at 30.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="reference-group">Probability to calculate</label>
        <select id="reference-group" class="lab-select">
          <option value="a-given-b">Supported among retrieved</option>
          <option value="b-given-a">Retrieved among supported</option>
          <option value="both">Supported and retrieved</option>
          <option value="a">Supported overall</option>
        </select>
        <p class="lab-assumption">Choose one of 60 answers uniformly. “Retrieved” records whether the system retrieved context for that answer.</p>
      </div>
      <figure class="lab-drawing">
        ${table("Support and context retrieval counts", ["Supported", "Unsupported"], ["Retrieved", "No context"])}
        <figcaption>The dot marks cells counted in the event. Shading also shows the rest of the reference group and its total.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const select = container.querySelector("#reference-group");
  const reading = container.querySelector("[data-reading]");
  const model = eventTable(60, 35, 40, 30);
  const all = ["both", "onlyA", "onlyB", "neither", "total"];
  const views = {
    "a-given-b": { whole: ["both", "onlyB", "countB"], part: ["both"], numerator: "both", denominator: "countB", probability: model.aGivenB },
    "b-given-a": { whole: ["both", "onlyA", "countA"], part: ["both"], numerator: "both", denominator: "countA", probability: model.bGivenA },
    both: { whole: all, part: ["both"], numerator: "both", denominator: "total", probability: model.joint },
    a: { whole: all, part: ["both", "onlyA"], numerator: "countA", denominator: "total", probability: model.probabilityA },
  };
  function update() {
    const view = views[select.value];
    fillTable(container, model.counts, view.whole, view.part);
    reading.textContent = `${select.selectedOptions[0].textContent}: ${model.counts[view.numerator]}/${model.counts[view.denominator]} (${percent.format(view.probability)}).`;
  }
  select.addEventListener("change", update);
  update();
}

export function exploreIndependence(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Move the overlap while keeping the population fixed</h3>
      <p>Start with 40 in A and 50 in B out of 100. Reduce the overlap from 20 to 0 and compare the chance of B inside and outside A. Then try a different B size.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="independence-b">Number in B <span data-independence-b aria-hidden="true"></span></label>
        <input type="range" id="independence-b" min="0" max="100" step="1" value="50">
        <label for="independence-overlap">Number in both A and B <span data-independence-overlap aria-hidden="true"></span></label>
        <input type="range" id="independence-overlap" min="0" max="40" step="1" value="20">
        <p class="lab-assumption">The overlap is restricted to counts that make every cell nonnegative. Interpret this as a model that draws one record uniformly.</p>
      </div>
      <figure class="lab-drawing">
        ${table("Counts of events A and B", ["In A", "Outside A"], ["In B", "Outside B"])}
        <figcaption data-independence-target></figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const countB = container.querySelector("#independence-b");
  const overlap = container.querySelector("#independence-overlap");
  const reading = container.querySelector("[data-reading]");
  const n = 100;
  const countA = 40;
  function update() {
    const b = countB.valueAsNumber;
    const { min, max } = overlapBounds(n, countA, b);
    const both = Math.min(max, Math.max(min, overlap.valueAsNumber));
    overlap.min = min;
    overlap.max = max;
    overlap.value = both;
    overlap.disabled = min === max;
    const model = eventTable(n, countA, b, both);
    fillTable(container, model.counts, [], ["both"]);
    container.querySelector("[data-independence-b]").textContent = b;
    container.querySelector("[data-independence-overlap]").textContent = both;
    container.querySelector("[data-independence-target]").textContent =
      `Independence requires an overlap of ${number.format(countA * b / n)}. The current overlap is ${both}.`;
    const status = model.independent ? "Independent in this model." : "Dependent in this model.";
    const emptyGroup = model.aGivenB === null ? " The chance of A given B is undefined because B is empty." : "";
    reading.textContent = `B occurs in ${percent.format(model.bGivenA)} of A and ${percent.format(model.bGivenNotA)} outside A. ${status}${emptyGroup}`;
  }
  countB.addEventListener("input", update);
  overlap.addEventListener("input", update);
  update();
}
