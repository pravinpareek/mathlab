import { mountCartesianPlot } from "./cartesian-plot.js";
import { descentTrace, quadraticLoss } from "./gradient-descent.js";
import { bestValidationCheckpoint, relativeLossReduction, splitLosses } from "./optimization-diagnostics.js";
import { seededRandom } from "./simulation-random.js";
import { sampledGradientTrace } from "./stochastic-gradients.js";

const number = value => Number(value.toPrecision(5));
const maxUpdates = 12;

export function compareDiagnosticTraces(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Read loss and gradient traces together</h3>
      <p>All runs start one unit above the minimizer of the same mean loss. Compare a small step (0.05), a stable step (0.5), the oscillation boundary (2), and a larger step (2.25). Then use one random record per update with step size 0.25.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="diagnostic-run">Update rule</label>
      <select id="diagnostic-run" class="lab-select"><option value="small">Small step</option><option value="stable" selected>Stable step</option><option value="boundary">Oscillation boundary</option><option value="large">Large step</option><option value="sampled">Sampled, one record</option></select>
      <label for="diagnostic-metric">Plot metric</label>
      <select id="diagnostic-metric" class="lab-select"><option value="loss">Loss above minimum</option><option value="gradient">Full gradient magnitude</option></select>
      <label for="diagnostic-updates">Completed updates <span data-steps aria-hidden="true"></span></label>
      <input id="diagnostic-updates" type="range" min="0" max="12" step="1" value="8">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Loss is shown above the known minimum. The gradient is evaluated on the full dataset, including when the updates are sampled. The vertical scale adjusts to the run.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const mode = container.querySelector("#diagnostic-run");
  const metric = container.querySelector("#diagnostic-metric");
  const steps = container.querySelector("#diagnostic-updates");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  const rates = { small: 0.05, stable: 0.5, boundary: 2, large: 2.25 };
  function update() {
    const count = steps.valueAsNumber;
    const errors = mode.value === "sampled"
      ? sampledGradientTrace(1, 1, 0.25, count, seededRandom(42))
      : descentTrace(1, 1, rates[mode.value], count);
    const losses = errors.map(error => quadraticLoss(error, 1));
    const magnitudes = errors.map(Math.abs);
    const showLoss = metric.value === "loss";
    const values = showLoss ? losses : magnitudes;
    const maximum = Math.ceil(2 * Math.max(...values)) / 2;
    const axes = { maxX: maxUpdates, maxY: maximum, xStep: 3, yStep: maximum, yLabel: showLoss ? "Loss above minimum" : "Full gradient magnitude" };
    container.querySelector("[data-steps]").textContent = steps.value;
    plot("Update", ({ line, point }) => {
      for (let i = 1; i <= count; i++) line(i - 1, values[i - 1], i, values[i], { width: 2 });
      point(count, values.at(-1));
    }, axes);
    const reduction = relativeLossReduction(losses[0], losses.at(-1));
    reading.textContent = `Update ${count}: signed error ${number(errors.at(-1))}, full gradient magnitude ${number(magnitudes.at(-1))}, loss above minimum ${number(losses.at(-1))}. Relative reduction from start ${number(100 * reduction)}%.`;
  }
  mode.addEventListener("change", update);
  metric.addEventListener("change", update);
  steps.addEventListener("input", update);
  update();
}

export function chooseValidationCheckpoint(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Choose a checkpoint using validation loss</h3>
      <p>A model learns a shared signal and a second signal that appears only in training. Increase the training-only target to see when continued fitting helps training but hurts validation. Move through epochs or jump to the lowest validation loss in the run.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="training-only-target">Training-only target</label>
      <select id="training-only-target" class="lab-select"><option>0</option><option>1</option><option selected>2</option><option>3</option></select>
      <label for="checkpoint-epoch">Inspect epoch <span data-steps aria-hidden="true"></span></label>
      <input id="checkpoint-epoch" type="range" min="0" max="12" step="1" value="4">
      <button class="button quiet" type="button" data-best-checkpoint>Show best validation checkpoint</button>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line is training MSE. The dashed line is validation MSE. The vertical marker indicates the inspected epoch.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const target = container.querySelector("#training-only-target");
  const epoch = container.querySelector("#checkpoint-epoch");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  let rows;
  let best;
  function render() {
    const current = rows[epoch.valueAsNumber];
    const height = Math.ceil(Math.max(...rows.flatMap(item => [item.training, item.validation])));
    const view = { maxX: maxUpdates, maxY: height, xStep: 3, yStep: height / 2, yLabel: "Mean squared error" };
    container.querySelector("[data-steps]").textContent = epoch.value;
    plot("Epoch", ({ line, point }) => {
      for (let i = 1; i < rows.length; i++) {
        line(i - 1, rows[i - 1].training, i, rows[i].training, { width: 2 });
        line(i - 1, rows[i - 1].validation, i, rows[i].validation, { color: "--plot-comparison", dash: [5, 3], width: 2 });
      }
      line(current.epoch, 0, current.epoch, height, { color: "--plot-labels", dash: [2, 4] });
      point(current.epoch, current.training);
      point(current.epoch, current.validation, { fill: "--plot-comparison", radius: 3 });
    }, view);
    reading.textContent = `Epoch ${current.epoch}: training MSE ${number(current.training)}, validation MSE ${number(current.validation)}. Lowest validation MSE ${number(best.validation)} at epoch ${best.epoch}.`;
  }
  function update() {
    rows = Array.from({ length: maxUpdates + 1 }, (_, i) => splitLosses(i, Number(target.value)));
    best = bestValidationCheckpoint(rows);
    render();
  }
  target.addEventListener("change", update);
  epoch.addEventListener("input", render);
  container.querySelector("[data-best-checkpoint]").addEventListener("click", () => { epoch.value = best.epoch; render(); });
  update();
}
