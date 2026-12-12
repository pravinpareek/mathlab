import { mountCartesianPlot } from "./cartesian-plot.js";
import { bootstrapCustomerCosts, bootstrapPairedCosts, customerDifferences, routingLossPairs } from "./paired-comparison.js";

const fmt = value => Number(value.toFixed(3));
const interval = ({ lower, upper }) => `[${fmt(lower)}, ${fmt(upper)}]`;

function plotResamples(chart, { estimates, lower, upper }) {
  const bound = Math.max(1, Math.ceil(estimates.reduce((max, value) => Math.max(max, Math.abs(value)), 0)));
  const width = 2 * bound / 20;
  const bins = Array(20).fill(0);
  for (const value of estimates) bins[Math.min(19, Math.floor((value + bound) / width))]++;
  const top = Math.ceil(Math.max(...bins) / 20) * 20;
  chart("Mean savings in a resample", ({ line, rectangle }) => {
    rectangle(lower, 0, upper, top, { fill: "--plot-shade", outline: "--plot-grid" });
    bins.forEach((count, i) => {
      if (count) rectangle(-bound + i * width, 0, -bound + (i + 0.92) * width, count,
        { fill: "--plot-trace", outline: "--plot-trace" });
    });
    line(0, 0, 0, top, { color: "--plot-labels", dash: [4, 3], width: 2 });
  }, { minX: -bound, maxX: bound, maxY: top, xStep: bound / 2, yStep: top / 2, formatXTick: fmt, yLabel: "Resamples" });
}

export function inspectPairedBootstrap(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Keep two policies' losses together when you resample</h3>
      <p>Replay the 12 cases from the baseline lesson. A paired draw carries both losses for one case. For comparison, resample the two loss columns independently and watch how discarding case pairing changes the interval.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="paired-bootstrap-mode">Resampling</label>
      <select id="paired-bootstrap-mode" class="lab-select"><option value="paired">Keep each case paired</option><option value="independent">Separate the two policies</option></select>
      <label for="paired-bootstrap-level">Percentile interval</label>
      <select id="paired-bootstrap-level" class="lab-select"><option value="0.8">80%</option><option value="0.9" selected>90%</option><option value="0.95">95%</option></select>
      <label for="paired-bootstrap-seed">Seed <span data-seed aria-hidden="true"></span></label>
      <input id="paired-bootstrap-seed" type="range" min="1" max="30" value="17">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Bars count 500 resampled means. Shading marks the percentile interval. The dashed line marks zero savings.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const mode = container.querySelector("#paired-bootstrap-mode");
  const level = container.querySelector("#paired-bootstrap-level");
  const seed = container.querySelector("#paired-bootstrap-seed");
  const chart = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const result = bootstrapPairedCosts(routingLossPairs, { mode: mode.value, level: Number(level.value), seed: seed.valueAsNumber });
    container.querySelector("[data-seed]").textContent = seed.value;
    plotResamples(chart, result);
    const units = mode.value === "paired" ? "12 paired cases" : "12 draws per policy without pairing";
    const zero = result.lower <= 0 && result.upper >= 0 ? "Interval includes zero." : "Interval excludes zero.";
    container.querySelector("[data-reading]").textContent =
      `${units}. Observed mean ${fmt(result.estimate)}. ${Number(level.value) * 100}% interval ${interval(result)}. ${zero}`;
  }
  mode.addEventListener("change", render);
  level.addEventListener("change", render);
  seed.addEventListener("input", render);
  render();
}

export function compareBootstrapDecisionUnits(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Preserve shared variation within a customer</h3>
      <p>Four customers provide three tickets each. Tickets from each customer share the same loss difference. Compare drawing individual tickets with drawing a whole customer and carrying all their tickets.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="decision-bootstrap-unit">Resampling unit</label>
      <select id="decision-bootstrap-unit" class="lab-select"><option value="cluster">Whole customer</option><option value="ticket">Individual ticket</option></select>
      <label for="decision-bootstrap-level">Percentile interval</label>
      <select id="decision-bootstrap-level" class="lab-select"><option value="0.8">80%</option><option value="0.9" selected>90%</option><option value="0.95">95%</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The four customer differences are −1, 0, 1, and 3 units per ticket. Each simulated mean still averages 12 tickets because the clusters are equal in size here.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const unit = container.querySelector("#decision-bootstrap-unit");
  const level = container.querySelector("#decision-bootstrap-level");
  const chart = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const result = bootstrapCustomerCosts(customerDifferences, { mode: unit.value, level: Number(level.value) });
    plotResamples(chart, result);
    container.querySelector("[data-reading]").textContent =
      `${unit.value === "cluster" ? "4 customers" : "12 tickets"} drawn with replacement per resample. Observed mean ${fmt(result.estimate)}. Interval ${interval(result)}, width ${fmt(result.upper - result.lower)}.`;
  }
  unit.addEventListener("change", render);
  level.addEventListener("change", render);
  render();
}
