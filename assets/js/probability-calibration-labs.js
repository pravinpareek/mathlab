import { mountCartesianPlot } from "./cartesian-plot.js";
import { calibrationExample, evaluateProbabilities, expectedBinaryLosses } from "./probability-calibration.js";

const number = value => Number.isFinite(value) ? Number(value.toFixed(3)) : "infinity";
const pct = value => Math.round(value * 100) + "%";
const rateAxes = { maxX: 1, maxY: 1, xStep: 0.25, yStep: 0.25 };

export function inspectReliabilityBins(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Check whether predicted probabilities match observed rates</h3>
      <p>There are three groups with 1/5, 5/10, and 4/5 observed events. Scale the probabilities' distance from 50% while keeping outcomes fixed. Any positive multiplier keeps the original ordering. At a multiplier of 0.4, compare 3 bins with 10 bins to see what gets hidden.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="calibration-confidence">Confidence multiplier <span data-strength aria-hidden="true"></span></label>
      <input id="calibration-confidence" type="range" min="0" max="1.5" step="0.1" value="1">
      <label for="calibration-bin-count">Number of equal-width bins</label>
      <select id="calibration-bin-count" class="lab-select"><option value="3">3</option><option value="5" selected>5</option><option value="10">10</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Each nonempty bin contributes one dot. The dashed diagonal marks equal predicted and observed rates.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const strength = container.querySelector("#calibration-confidence");
  const count = container.querySelector("#calibration-bin-count");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { ...rateAxes, yLabel: "Event rate" });
  function render() {
    const binCount = Number(count.value);
    const result = evaluateProbabilities(calibrationExample(strength.valueAsNumber), binCount);
    const occupied = result.bins.filter(bin => bin.count);
    container.querySelector("[data-strength]").textContent = strength.value;
    plot("Mean prediction", ({ line, point }) => {
      line(0, 0, 1, 1, { color: "--plot-labels", dash: [5, 4] });
      for (const bin of occupied) point(bin.meanProbability, bin.eventRate, { radius: Math.sqrt(bin.count) + 2 });
    });
    const descriptions = occupied.map(bin =>
      `${pct(bin.meanProbability)} predicted, ${bin.positives}/${bin.count} events`);
    container.querySelector("[data-reading]").textContent =
      `${occupied.length}/${binCount} bins occupied. ${descriptions.join("; ")}. Brier ${number(result.brier)}, log loss ${number(result.logLoss)}.`;
  }
  strength.addEventListener("input", render);
  count.addEventListener("change", render);
  render();
}

export function compareProbabilityPenalties(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>See the cost of confident forecasts</h3>
      <p>Set the probability of an event. Score one observed outcome, or average losses for a group that has a true event rate of 25%. To find the best probability for the group, look for the minimum of each curve.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="scored-probability">Event probability <span data-probability aria-hidden="true"></span></label>
      <input id="scored-probability" type="range" min="0" max="1" step="0.01" value="0.90">
      <label for="probability-loss-mode">Scoring case</label>
      <select id="probability-loss-mode" class="lab-select"><option value="0">Event did not occur</option><option value="1">Event occurred</option><option value="0.25">Group with a 25% event rate</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid curve is Brier loss. The dashed curve is log loss. Infinite endpoint values are reported below the chart.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const input = container.querySelector("#scored-probability");
  const mode = container.querySelector("#probability-loss-mode");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { ...rateAxes, maxY: 5, yStep: 1, yLabel: "Loss" });
  function render() {
    const probability = input.valueAsNumber;
    const eventRate = Number(mode.value);
    const sample = Array.from({ length: 101 }, (_, i) => {
      const p = i / 100;
      return { p, ...expectedBinaryLosses(p, eventRate) };
    });
    const result = expectedBinaryLosses(probability, eventRate);
    container.querySelector("[data-probability]").textContent = pct(probability);
    plot("Event probability", ({ polyline, point }) => {
      polyline(sample.map(row => [row.p, row.brier]), { width: 2 });
      polyline(sample.filter(row => Number.isFinite(row.logLoss)).map(row => [row.p, row.logLoss]),
        { color: "--plot-comparison", dash: [5, 4], width: 2 });
      point(probability, result.brier);
      if (Number.isFinite(result.logLoss)) point(probability, result.logLoss, { fill: "--plot-comparison", radius: 3 });
    });
    const qualifier = eventRate === 0.25 ? "Expected losses at a 25% event rate." : `Observed outcome ${eventRate}.`;
    container.querySelector("[data-reading]").textContent =
      `Probability ${pct(probability)}. ${qualifier} Brier ${number(result.brier)}, log loss ${number(result.logLoss)}.`;
  }
  input.addEventListener("input", render);
  mode.addEventListener("change", render);
  render();
}
