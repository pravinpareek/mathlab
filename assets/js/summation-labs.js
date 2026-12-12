import { inclusiveIndices, reindexSum, sumIndexed } from "./summation.js";

const dailyCounts = [4, 7, 3, 8, 2, 6, 5, 9];
const dailyCount = day => dailyCounts[day - 1];
const list = new Intl.ListFormat("en");
const indexLabel = value => String(value).replace("-", "−");

export function exploreSummationBounds(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Match the loop to the inclusive bounds</h3>
      <p>Start with days 2 through 5. Try using the upper bound itself as Python’s stop. Then move the start to day 5 and to day 6. Predict which days the loop visits each time.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="sum-lower">First day L <span data-sum-lower aria-hidden="true"></span></label>
        <input type="range" id="sum-lower" min="1" max="${dailyCounts.length}" step="1" value="2">
        <label for="sum-upper">Last day U <span data-sum-upper aria-hidden="true"></span></label>
        <input type="range" id="sum-upper" min="0" max="${dailyCounts.length}" step="1" value="5">
        <label for="sum-stop">Python stop</label>
        <select id="sum-stop" class="lab-select">
          <option value="include">U + 1</option>
          <option value="exclude">U</option>
        </select>
        <pre class="sum-code"><code data-sum-code></code></pre>
      </div>
      <figure class="lab-drawing">
        <ol class="sum-days" aria-label="Eight daily counts">
          ${dailyCounts.map((count, i) => `<li><span>Day ${i + 1}</span><strong>${count}</strong><small data-day-status></small></li>`).join("")}
        </ol>
        <figcaption>The tiles show whether the loop visited each day inside the sum’s bounds.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const first = container.querySelector("#sum-lower");
  const last = container.querySelector("#sum-upper");
  const stop = container.querySelector("#sum-stop");
  const tiles = [...container.querySelectorAll(".sum-days li")];
  const code = container.querySelector("[data-sum-code]");
  const reading = container.querySelector("[data-reading]");

  function update() {
    const lower = first.valueAsNumber;
    const upper = last.valueAsNumber;
    const pythonStop = upper + (stop.value === "include" ? 1 : 0);
    const expected = [...inclusiveIndices(lower, upper)];
    const visited = [...inclusiveIndices(lower, pythonStop - 1)];
    const wantedTotal = sumIndexed(lower, upper, dailyCount);
    const loopTotal = sumIndexed(lower, pythonStop - 1, dailyCount);
    container.querySelector("[data-sum-lower]").textContent = lower;
    container.querySelector("[data-sum-upper]").textContent = upper;
    code.textContent = `total = 0\nfor i in range(${lower}, ${pythonStop}):\n    total += counts[i - 1]`;

    tiles.forEach((tile, index) => {
      const day = index + 1;
      const status = visited.includes(day) ? "Added" : expected.includes(day) ? "Skipped" : "Outside";
      tile.dataset.sumStatus = status;
      tile.querySelector("[data-day-status]").textContent = status;
    });

    const intended = expected.length === 0 ? "The sigma sum is empty, so its total is 0."
      : `The sigma sum includes ${expected.length} ${expected.length === 1 ? "day" : "days"} and totals ${wantedTotal}.`;
    const actual = visited.length === 0 ? "The loop visits no days and totals 0."
      : `The loop visits ${visited.length === 1 ? "day" : "days"} ${list.format(visited.map(String))} and totals ${loopTotal}.`;
    const missing = visited.length < expected.length ? ` Using U as the stop skips day ${upper}, whose count is ${dailyCount(upper)}.` : "";
    reading.textContent = `${intended} ${actual}${missing}`;
  }

  first.addEventListener("input", update);
  last.addEventListener("input", update);
  stop.addEventListener("change", update);
  update();
}

export function exploreReindexing(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Change the index and keep the same terms</h3>
      <p>Start with i from 3 through 6. A shift of 3 makes the new index j start at 0. Compare the four terms, then try changing the bounds alone.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="sum-shift">Shift k <span data-sum-shift aria-hidden="true"></span></label>
        <input type="range" id="sum-shift" min="-3" max="7" step="1" value="3">
        <label for="sum-rewrite">Rewrite</label>
        <select id="sum-rewrite" class="lab-select">
          <option value="both">Change bounds and summand</option>
          <option value="bounds">Change bounds alone</option>
        </select>
        <p class="lab-assumption" data-index-description></p>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table" aria-label="Original and rewritten terms side by side">
          <thead><tr><th scope="col">i</th><th scope="col">j</th><th scope="col">Original</th><th scope="col">Rewrite</th></tr></thead>
          <tbody data-index-rows></tbody>
        </table>
        <figcaption>Each row pairs one original index with its new label.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const shift = container.querySelector("#sum-shift");
  const rewrite = container.querySelector("#sum-rewrite");
  const description = container.querySelector("[data-index-description]");
  const rows = container.querySelector("[data-index-rows]");
  const reading = container.querySelector("[data-reading]");
  const lower = 3;
  const upper = 6;
  const term = i => 2 * i + 1;
  const originalTotal = sumIndexed(lower, upper, term);

  function update() {
    const k = shift.valueAsNumber;
    const { lower: first, upper: last, term: shiftedTerm } = reindexSum(lower, upper, k, term);
    const adjustTerm = rewrite.value === "both";
    const compareTerm = adjustTerm ? shiftedTerm : term;
    const offset = k < 0 ? `j − ${-k}` : k > 0 ? `j + ${k}` : "j";
    const summand = adjustTerm && k !== 0 ? `2(${offset}) + 1` : "2j + 1";
    const total = sumIndexed(first, last, compareTerm);
    container.querySelector("[data-sum-shift]").textContent = indexLabel(k);
    description.textContent = `The original summand is 2i + 1. With j = i − k, substitute i = ${offset}. The selected rewrite uses ${summand}.`;

    rows.innerHTML = [...inclusiveIndices(first, last)].map(j => {
      const i = j + k;
      const equal = term(i) === compareTerm(j);
      return `<tr data-index-match="${equal}"><td>${i}</td><td>${indexLabel(j)}</td><td>${term(i)}</td><td>${indexLabel(compareTerm(j))}</td></tr>`;
    }).join("");

    const comparison = k === 0 ? "A zero shift leaves the bounds and term values unchanged."
      : adjustTerm ? "Each new index produces the same term value as its original index."
        : "The bounds moved while the summand stayed in its old form. The rows now use different term values.";
    reading.textContent = `The new index runs from ${indexLabel(first)} to ${indexLabel(last)}. The original sum is ${originalTotal} and the rewritten sum is ${total}. ${comparison}`;
  }

  shift.addEventListener("input", update);
  rewrite.addEventListener("change", update);
  update();
}
