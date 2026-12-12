import { difference, intersection, isSubset, overlapBounds, setRegionCounts, union } from "./sets.js";

const records = new Set([101, 102, 103, 104, 105, 106, 107, 108]);
const a = new Set([101, 102, 103, 104]);
const b = new Set([103, 104, 105, 106]);
const regions = [
  { key: "onlyA", label: "A only", mark: "A" },
  { key: "both", label: "Both", mark: "AB" },
  { key: "onlyB", label: "B only", mark: "B" },
  { key: "neither", label: "Neither", mark: "–" },
];
const onlyA = difference(a, b);
const onlyB = difference(b, a);
const either = union(a, b);
const regionSets = { onlyA, both: intersection(a, b), onlyB, neither: difference(records, either) };
const list = new Intl.ListFormat("en");
const expressions = [
  { symbol: "A ∪ B", meaning: "Either or both", members: either },
  { symbol: "A ∩ B", meaning: "Both groups", members: regionSets.both },
  { symbol: "A ∖ B", meaning: "A only", members: onlyA },
  { symbol: "B ∖ A", meaning: "B only", members: onlyB },
  { symbol: "A △ B", meaning: "Exactly one group", members: union(onlyA, onlyB) },
  { symbol: "Aᶜ", meaning: "Outside A in U", members: difference(records, a) },
];

export function exploreSetExpressions(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Predict which records the expression selects</h3>
      <p>Group A contains records with a desktop visit. Group B contains records with a mobile visit. Try “either or both” and “exactly one”, then compare “A only” with “B only”.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="set-expression">Set expression</label>
        <select id="set-expression" class="lab-select">
          ${expressions.map(({ symbol, meaning }, i) => `<option value="${i}">${symbol} · ${meaning}</option>`).join("")}
        </select>
        <p class="lab-assumption">The universe U is the eight records numbered 101 through 108.</p>
      </div>
      <figure class="lab-drawing">
        <div class="set-region-grid" aria-hidden="true">
          ${regions.map(({ key, label }) => `
            <div class="set-region" data-region="${key}">
              <strong>${label}</strong>
              <span>${[...regionSets[key]].join(" · ")}</span>
            </div>`).join("")}
        </div>
        <figcaption>Highlighted regions belong to the result. Each record appears in exactly one region.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const control = container.querySelector("#set-expression");
  const regionCards = [...container.querySelectorAll(".set-region")];
  const reading = container.querySelector("[data-reading]");

  function update() {
    const { symbol, members } = expressions[Number(control.value)];
    const selectedRegions = regions.filter(({ key }) => isSubset(regionSets[key], members));
    for (const card of regionCards) {
      card.dataset.selected = selectedRegions.some(({ key }) => key === card.dataset.region);
    }
    const labels = list.format(selectedRegions.map(({ label }) => `“${label}”`));
    reading.textContent = `${symbol} selects the ${labels} ${selectedRegions.length === 1 ? "region" : "regions"}. The result contains ${members.size} records {${[...members].sort((x, y) => x - y).join(", ")}}.`;
  }

  control.addEventListener("change", update);
  update();
}

export function exploreSetOverlap(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Build the overlap and count the union</h3>
      <p>With 7 in A and 6 in B, try the smallest and largest possible overlaps. Then make A hold all 12 records. When does one group become a subset of the other?</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="set-size-a">Size of A <span data-size-a aria-hidden="true"></span></label>
        <input type="range" id="set-size-a" min="0" max="12" step="1" value="7">
        <label for="set-size-b">Size of B <span data-size-b aria-hidden="true"></span></label>
        <input type="range" id="set-size-b" min="0" max="12" step="1" value="6">
        <label for="set-overlap">Overlap <span data-overlap aria-hidden="true"></span></label>
        <input type="range" id="set-overlap" min="0" max="12" step="1" value="3" aria-describedby="set-overlap-range">
        <p class="lab-assumption" id="set-overlap-range"></p>
      </div>
      <figure class="lab-drawing">
        <div class="set-count-chart" data-set-count-chart aria-hidden="true"></div>
        <figcaption>Each cell is one record. AB marks the overlap. The dash marks a record in neither group.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const controlA = container.querySelector("#set-size-a");
  const controlB = container.querySelector("#set-size-b");
  const overlap = container.querySelector("#set-overlap");
  const range = container.querySelector("#set-overlap-range");
  const chart = container.querySelector("[data-set-count-chart]");
  const reading = container.querySelector("[data-reading]");
  const universe = 12;

  function update() {
    const sizeA = controlA.valueAsNumber;
    const sizeB = controlB.valueAsNumber;
    const { min, max } = overlapBounds(universe, sizeA, sizeB);
    const both = Math.min(max, Math.max(min, overlap.valueAsNumber));
    overlap.min = min;
    overlap.max = max;
    overlap.value = both;
    overlap.disabled = min === max;
    const counts = setRegionCounts(universe, sizeA, sizeB, both);
    container.querySelector("[data-size-a]").textContent = sizeA;
    container.querySelector("[data-size-b]").textContent = sizeB;
    container.querySelector("[data-overlap]").textContent = both;
    range.textContent = min === max
      ? `These sizes require an overlap of ${min}.`
      : `These sizes allow an overlap from ${min} to ${max}.`;
    chart.innerHTML = regions.map(({ key, mark }) => `<span class="set-count-cell" data-region="${key}">${mark}</span>`.repeat(counts[key])).join("");

    let relationship = "Each group has records the other group lacks.";
    if (counts.onlyA === 0 && counts.onlyB === 0) relationship = "The sets are equal.";
    else if (counts.onlyA === 0) relationship = "A is a proper subset of B.";
    else if (counts.onlyB === 0) relationship = "B is a proper subset of A.";

    reading.textContent = `A only has ${counts.onlyA}, both have ${both}, B only has ${counts.onlyB}, and neither has ${counts.neither}. The union has ${sizeA} + ${sizeB} − ${both} = ${counts.either} records. ${relationship}`;
  }

  for (const control of [controlA, controlB, overlap]) control.addEventListener("input", update);
  update();
}
