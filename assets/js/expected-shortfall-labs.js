import { mountCartesianPlot } from "./cartesian-plot.js";
import { lossTail } from "./expected-shortfall.js";
import { simulateOutcomeCounts } from "./monte-carlo.js";
import { seededRandom } from "./simulation-random.js";

const show = value => Number(value.toFixed(4));
const equalLosses = [0, 1, 2, 3, 4, 4, 5, 9, 12, 20].map(value => ({ value, weight: 1 }));

export function inspectFixedTail(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Take exactly the requested loss tail</h3>
      <p>Each of these ten losses carries one tenth of the probability. Choose a tail size that uses whole cases, then a tail size that needs only part of the next case.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="shortfall-tail">Worst fraction of outcomes</label>
      <select id="shortfall-tail" class="lab-select"><option>5</option><option>10</option><option selected>15</option><option>20</option><option>25</option><option>40</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Outlined bars show sorted losses. The solid part of each bar’s width shows its included share of probability. The dashed line marks value at risk.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const tail = container.querySelector("#shortfall-tail");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 10.5, maxY: 22, xStep: 0.5, yStep: 5, yLabel: "Loss",
    formatXTick: tick => Number.isInteger(tick) && tick % 2 === 0 ? tick : "",
  });
  function render() {
    const rate = Number(tail.value);
    const { valueAtRisk, expectedShortfall, mass, pieces } = lossTail(equalLosses, rate / 100);
    plot("Rank from smallest", ({ line, rectangle }) => {
      line(0.5, valueAtRisk, 10.5, valueAtRisk, { color: "--plot-comparison", dash: [4, 3], width: 2 });
      pieces.forEach(({ value, weight, included }, i) => {
        const left = i + 0.68;
        const right = i + 1.32;
        rectangle(left, 0, right, value);
        if (included) rectangle(right - (right - left) * included / weight, 0, right, value, { fill: "--good", outline: "--good" });
      });
    });
    const selected = pieces.filter(row => row.included > 0).toReversed().map(row => `loss ${row.value} × ${show(row.included)}`);
    reading.textContent = `Worst ${rate}% of loss mass: ${show(mass)} cases' worth. Included: ${selected.join(", ")}. ${100 - rate}% VaR ${show(valueAtRisk)}, expected shortfall ${show(expectedShortfall)}.`;
  }
  tail.addEventListener("change", render);
  render();
}

export function compareSampledShortfall(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare an exact tail with a small sample</h3>
      <p>Losses of 0, 4, and 8 have probabilities 90%, 5%, and 4%. A rare severe loss has probability 1%. Change its magnitude, then see how a fresh sample estimates the tail when few rare events are observed.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="shortfall-severe">Rare loss size</label>
      <select id="shortfall-severe" class="lab-select"><option>12</option><option selected>20</option><option>40</option><option>80</option></select>
      <label for="shortfall-fraction">Tail percentage</label>
      <select id="shortfall-fraction" class="lab-select"><option>1</option><option selected>5</option><option>10</option></select>
      <label for="shortfall-sample">Sample size</label>
      <select id="shortfall-sample" class="lab-select"><option selected>20</option><option>100</option><option>500</option></select>
      <button class="button quiet" type="button" data-resample-tail>Draw another sample</button>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Solid bars show model VaR and expected shortfall. Outlined bars show the estimates from the current draw.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const severe = container.querySelector("#shortfall-severe");
  const fraction = container.querySelector("#shortfall-fraction");
  const sample = container.querySelector("#shortfall-sample");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  let seed = 2020;
  function render() {
    const size = Number(sample.value);
    const extreme = Number(severe.value);
    const rate = Number(fraction.value) / 100;
    const model = [{ value: 0, weight: 90 }, { value: 4, weight: 5 }, { value: 8, weight: 4 }, { value: extreme, weight: 1 }];
    const counts = simulateOutcomeCounts(model, size, seededRandom(seed));
    const empirical = [...counts].map(([value, weight]) => ({ value, weight }));
    const truth = lossTail(model, rate);
    const estimate = lossTail(empirical, rate);
    const maxY = Math.max(5, Math.ceil(Math.max(truth.expectedShortfall, estimate.expectedShortfall) / 5) * 5);
    const metrics = ["valueAtRisk", "expectedShortfall"];
    plot("Measure", ({ rectangle }) => {
      metrics.forEach((key, i) => {
        const x = i + 1;
        rectangle(x - 0.36, 0, x - 0.05, truth[key], { fill: "--plot-trace", outline: "--plot-trace" });
        rectangle(x + 0.05, 0, x + 0.36, estimate[key]);
      });
    }, { minX: 0.5, maxX: 2.5, maxY, xStep: 0.5, yStep: maxY, yLabel: "Loss", formatXTick: tick => ["VaR", "ES"][tick - 1] ?? "" });
    reading.textContent = `Model VaR ${truth.valueAtRisk}, ES ${show(truth.expectedShortfall)}. Sample ${seed}: ${counts.get(extreme)}/${size} rare losses, VaR ${estimate.valueAtRisk}, ES ${show(estimate.expectedShortfall)}. Tail uses ${show(estimate.mass)} sample cases' worth of probability.`;
  }
  severe.addEventListener("change", render);
  fraction.addEventListener("change", render);
  sample.addEventListener("change", render);
  container.querySelector("[data-resample-tail]").addEventListener("click", () => { seed++; render(); });
  render();
}
