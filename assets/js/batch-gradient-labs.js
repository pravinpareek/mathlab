import { mountCartesianPlot } from "./cartesian-plot.js";
import { descentTrace } from "./gradient-descent.js";
import { varianceOfMean } from "./sampling-models.js";
import { seededRandom } from "./simulation-random.js";
import { batchGradient, batchTargets, gradientDistribution, sampledGradientTrace } from "./stochastic-gradients.js";

const sizes = '<option>1</option><option>2</option><option>4</option><option>8</option>';
const number = value => Number(value.toFixed(5));
const populationVariance = batchTargets.reduce((total, target) => total + batchGradient(target, batchTargets) ** 2, 0) / batchTargets.length;

export function inspectGradientDistribution(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>See every possible batch gradient</h3>
      <p>The dataset has four targets, −3, −1, 1, and 3. The prediction is fixed while the batch changes. Compare four random draws with processing all four records once each.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="batch-weight">Prediction <span data-weight aria-hidden="true"></span></label>
      <input id="batch-weight" type="range" min="-2" max="2" step="1" value="1">
      <label for="batch-size">Draws per batch</label>
      <select id="batch-size" class="lab-select">${sizes}<option value="full">Every record once</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The bars show exact probabilities. The dashed guide marks the full gradient. The height scale follows the largest probability.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const weight = container.querySelector("#batch-weight");
  const size = container.querySelector("#batch-size");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function update() {
    const w = weight.valueAsNumber;
    const full = size.value === "full";
    const mean = batchGradient(w, batchTargets);
    const variance = full ? 0 : varianceOfMean(populationVariance, Number(size.value));
    const values = full ? [{ gradient: mean, probability: 1 }] : gradientDistribution(w, Number(size.value));
    const height = Math.ceil(4 * Math.max(...values.map(item => item.probability))) / 4;
    const halfWidth = full ? 0.4 : 0.8 / Number(size.value);
    const axes = { minX: -6, maxX: 6, maxY: height, xStep: 2, yStep: height, yLabel: "Probability" };
    container.querySelector("[data-weight]").textContent = weight.value;
    plot("Gradient", ({ line, rectangle }) => {
      for (const { gradient, probability } of values) {
        rectangle(gradient - halfWidth, 0, gradient + halfWidth, probability);
      }
      line(mean, 0, mean, height, { color: "--good", dash: [5, 3], width: 2 });
    }, axes);
    reading.textContent = `Full gradient ${mean}. Expected batch gradient ${mean}. Variance ${variance}. ${values.length} possible gradient ${full ? "value" : "values"}.`;
  }
  weight.addEventListener("input", update);
  size.addEventListener("change", update);
  update();
}

export function compareSampledUpdates(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare sampled and full-gradient updates</h3>
      <p>Start with prediction 2 and use a fixed step size of 0.25. Change the batch size while keeping the random seed, or draw a different run. Compare both predictions after twelve updates and count the records processed.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="trace-batch-size">Draws per sampled update</label>
      <select id="trace-batch-size" class="lab-select">${sizes}</select>
      <button class="button quiet" type="button" data-fresh-batches>Draw another run</button>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line samples with replacement. The dashed line uses all four records once per update. Both start at the same prediction.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const size = container.querySelector("#trace-batch-size");
  const reading = container.querySelector("[data-reading]");
  const steps = 12;
  let seed = 42;
  const axes = { maxX: steps, minY: -3, maxY: 3, xStep: 3, yStep: 1, yLabel: "Prediction" };
  const plot = mountCartesianPlot(container.querySelector("canvas"), axes);
  const full = descentTrace(2, 1, 0.25, steps);
  function update() {
    const count = Number(size.value);
    const sampled = sampledGradientTrace(2, count, 0.25, steps, seededRandom(seed));
    plot("Update", ({ line }) => {
      line(0, 0, steps, 0, { color: "--good", dash: [2, 4] });
      for (let i = 1; i <= steps; i++) {
        line(i - 1, sampled[i - 1], i, sampled[i], { width: 2 });
        line(i - 1, full[i - 1], i, full[i], { color: "--plot-comparison", dash: [5, 3], width: 2 });
      }
    });
    reading.textContent = `Sampled run ${seed}: prediction ${number(sampled.at(-1))} after ${count * steps} record evaluations. Full gradient: prediction ${number(full.at(-1))} after ${batchTargets.length * steps} evaluations. The optimal prediction is 0.`;
  }
  size.addEventListener("change", update);
  container.querySelector("[data-fresh-batches]").addEventListener("click", () => { seed++; update(); });
  update();
}
