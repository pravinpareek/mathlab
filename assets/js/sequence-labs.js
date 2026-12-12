import { mountCartesianPlot } from "./cartesian-plot.js";
import { arithmeticTerm, geometricLimit, geometricRemainder, geometricSum, geometricTerm } from "./sequences.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 6 });
const guide = { color: "--plot-labels", dash: [3, 4] };
const termStyle = { color: "--plot-comparison", width: 2, dash: [6, 3] };

function quantity(value) {
  const rounded = Number(value.toFixed(6));
  return `${Math.abs(value - rounded) > 1e-10 ? "≈ " : ""}${number.format(rounded === 0 ? 0 : rounded)}`;
}

export function compareTermAndTotal(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Add one term and see what changes</h3>
      <p>Show 2 terms under each rule, then show 3. Compare the latest term with the total so far. Go back to 0 terms to see where the total starts.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="sequence-rule">Sequence rule</label>
        <select id="sequence-rule" class="lab-select">
          <option value="arithmetic">Add 4 each time</option>
          <option value="geometric">Multiply by 1.5 each time</option>
        </select>
        <label for="sequence-count">Terms included <span data-sequence-count aria-hidden="true"></span></label>
        <input type="range" id="sequence-count" min="0" max="6" step="1" value="3">
        <p class="lab-assumption">The first term is 8 in both sequences. Each dashed stem reaches the value of a single term. The solid line connects the running totals.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption class="plot-legend"><span>Single term</span><span>Running total</span></figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const rule = container.querySelector("#sequence-rule");
  const count = container.querySelector("#sequence-count");
  const countLabel = container.querySelector("[data-sequence-count]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"),
    { maxX: Number(count.max), maxY: 200, xStep: 1, yStep: 50, yLabel: "Value" });

  function update() {
    const n = count.valueAsNumber;
    const geometric = rule.value === "geometric";
    const terms = Array.from({ length: n }, (_, i) => geometric ? geometricTerm(8, 1.5, i + 1) : arithmeticTerm(8, 4, i + 1));
    const totals = [0];
    for (const term of terms) totals.push(totals.at(-1) + term);
    countLabel.textContent = n;

    plot("Number of terms", ({ line, point }) => {
      terms.forEach((term, index) => {
        const k = index + 1;
        line(k, 0, k, term, termStyle);
        line(k - 1, totals[k - 1], k, totals[k], { width: 2 });
        point(k, term, { radius: 3, fill: "--plot-comparison" });
      });
      totals.forEach((total, k) => point(k, total, { radius: k === n ? 5.5 : 3, outline: "--base" }));
    });

    reading.textContent = n === 0 ? "With zero terms, the running total is 0. There is no latest term."
      : `Term ${n} is ${quantity(terms.at(-1))}. The running total is ${quantity(totals[n])}. The total was ${quantity(totals[n - 1])} before adding this term.`;
  }

  rule.addEventListener("change", update);
  count.addEventListener("input", update);
  update();
}

export function exploreGeometricLimit(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Watch the partial sums approach a limit</h3>
      <p>At ratio ½, compare the gap after 4 and 8 terms. Switch to −½ and step through odd and even term counts. Then try 1, −1, and 1.25.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="series-ratio">Common ratio</label>
        <select id="series-ratio" class="lab-select">
          <option value="-1">−1</option>
          <option value="-0.5">−0.5</option>
          <option value="0">0</option>
          <option value="0.5" selected>0.5</option>
          <option value="0.75">0.75</option>
          <option value="1">1</option>
          <option value="1.25">1.25</option>
        </select>
        <label for="series-count">Terms included <span data-series-count aria-hidden="true"></span></label>
        <input type="range" id="series-count" min="0" max="12" step="1" value="4">
        <p class="lab-assumption">The first term is 1. The vertical scale adjusts to fit each ratio.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption data-series-caption></figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const ratioSelect = container.querySelector("#series-ratio");
  const count = container.querySelector("#series-count");
  const countLabel = container.querySelector("[data-series-count]");
  const caption = container.querySelector("[data-series-caption]");
  const reading = container.querySelector("[data-reading]");
  const maxX = Number(count.max);
  const plot = mountCartesianPlot(container.querySelector("canvas"));

  function update() {
    const ratio = Number(ratioSelect.value);
    const n = count.valueAsNumber;
    const limit = geometricLimit(1, ratio);
    const totals = Array.from({ length: n + 1 }, (_, k) => geometricSum(1, ratio, k));
    const largest = Math.max(1, limit ?? 0, geometricSum(1, ratio, maxX));
    const tickUnit = largest <= 4 ? 0.25 : largest <= 12 ? 1 : 5;
    const yStep = Math.ceil(largest / (4 * tickUnit)) * tickUnit;
    const maxY = 4 * yStep;
    countLabel.textContent = n;
    caption.textContent = limit === null
      ? "The points show the partial sums. This ratio gives no finite limit."
      : "The points show the partial sums. The dashed horizontal line marks their limit.";

    plot("Number of terms", ({ line, point }) => {
      if (limit !== null) line(0, limit, maxX, limit, termStyle);
      line(n, 0, n, totals[n], guide);
      for (let k = 1; k <= n; k++) line(k - 1, totals[k - 1], k, totals[k], { width: 2 });
      totals.forEach((total, k) => point(k, total, { radius: k === n ? 5.5 : 3, outline: "--base" }));
    }, { maxX, maxY, xStep: 2, yStep, yLabel: "Partial sum", formatYTick: tick => number.format(tick) });

    let explanation;
    if (limit === null) {
      explanation = ratio === -1 ? "The totals alternate between 1 and 0, so they have no limit."
        : "The terms stay at 1 or grow, so the running total grows without bound.";
    } else {
      const remainder = geometricRemainder(1, ratio, n);
      explanation = `The infinite limit is ${quantity(limit)}. The limit minus the current sum is ${quantity(remainder)}.`;
      if (ratio < 0) explanation += " Odd and even partial sums approach the limit from opposite sides.";
    }
    reading.textContent = `The running total after ${n} ${n === 1 ? "term" : "terms"} is ${quantity(totals[n])}. ${explanation}`;
  }

  ratioSelect.addEventListener("change", update);
  count.addEventListener("input", update);
  update();
}
