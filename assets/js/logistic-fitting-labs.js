import { mountCartesianPlot } from "./cartesian-plot.js";
import { bestValidationCheckpoint } from "./optimization-diagnostics.js";
import { sigmoid } from "./logistic-regression.js";
import { classificationSummary, logisticTrainingTrace, meanLogLoss, testRows, trainingRows, validationRows } from "./logistic-model-fitting.js";

const show = value => Number(value.toFixed(5));
const asPercent = value => value === null ? "undefined" : `${show(value * 100)}%`;
const maxUpdates = 24;
const standardRate = 0.75;

export function fitLogisticModel(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Update both coefficients and check validation</h3>
      <p>Start at b = w = 0. Each update uses the mean gradient of nine training records. The validation records measure progress but do not supply gradients. Try a single update, then inspect later checkpoints.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="fit-logistic-rate">Step size</label>
      <select id="fit-logistic-rate" class="lab-select"><option>0.25</option><option selected>${standardRate}</option><option>2</option></select>
      <label for="fit-logistic-epoch">Completed updates <span data-epoch aria-hidden="true"></span></label>
      <input id="fit-logistic-epoch" type="range" min="0" max="${maxUpdates}" step="1" value="0">
      <div class="lab-actions"><button class="button quiet" type="button" data-fit-next>Take one update</button>
        <button class="button quiet" type="button" data-fit-all>Run all ${maxUpdates} updates</button></div>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line is training log loss; the dashed line is validation log loss. Both curves use their own split's mean.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>
    <details><summary>Training and validation records (feature, label)</summary>
      <p>Training: ${trainingRows.map(row => `(${row.join(", ")})`).join(", ")}</p>
      <p>Validation: ${validationRows.map(row => `(${row.join(", ")})`).join(", ")}</p>
    </details>`;
  const rate = container.querySelector("#fit-logistic-rate");
  const epoch = container.querySelector("#fit-logistic-epoch");
  const next = container.querySelector("[data-fit-next]");
  const all = container.querySelector("[data-fit-all]");
  const label = container.querySelector("[data-epoch]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: maxUpdates, minY: 0.25, maxY: 0.75, xStep: 4, yStep: 0.25, yLabel: "Mean log loss" });
  let trace;
  function render() {
    const index = epoch.valueAsNumber;
    const checkpoints = trace.slice(0, index + 1);
    const current = checkpoints.at(-1);
    const best = bestValidationCheckpoint(checkpoints);
    label.textContent = epoch.value;
    next.disabled = all.disabled = index === maxUpdates;
    plot("Completed updates", ({ line, point }) => {
      for (let i = 1; i <= index; i++) {
        line(i - 1, checkpoints[i - 1].training, i, checkpoints[i].training, { width: 2 });
        line(i - 1, checkpoints[i - 1].validation, i, checkpoints[i].validation, { color: "--plot-comparison", dash: [5, 3], width: 2 });
      }
      point(index, current.training);
      point(index, current.validation, { fill: "--plot-comparison", radius: 3 });
    });
    reading.textContent = `Update ${index}: b = ${show(current.bias)}, w = ${show(current.weight)}. Training loss ${show(current.training)}, validation loss ${show(current.validation)}, training gradient norm ${show(current.gradientNorm)}. Best validation so far: update ${best.epoch}.`;
  }
  function reset() {
    trace = logisticTrainingTrace(trainingRows, validationRows, Number(rate.value), maxUpdates);
    epoch.value = 0;
    render();
  }
  rate.addEventListener("change", reset);
  epoch.addEventListener("input", render);
  next.addEventListener("click", () => { epoch.stepUp(); render(); });
  all.addEventListener("click", () => { epoch.value = maxUpdates; render(); });
  reset();
}

export function assessLogisticModel(container) {
  const trace = logisticTrainingTrace(trainingRows, validationRows, standardRate, maxUpdates);
  const selected = bestValidationCheckpoint(trace);
  container.innerHTML = `
    <div class="lab-intro"><h3>Choose a threshold before revealing test results</h3>
      <p>Use the best validation checkpoint from the ${standardRate} step-size run, at update ${selected.epoch}. Explore thresholds using validation records, then lock your choice to evaluate it on eight held-out records.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="fit-logistic-threshold">Probability threshold <span data-threshold aria-hidden="true"></span></label>
      <input id="fit-logistic-threshold" type="range" min="0" max="1" step="0.05" value="0.5">
      <button class="button quiet" type="button" data-reveal-test>Lock threshold and reveal test results</button>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The curve is the model probability. Dots mark observed label one and crosses mark observed label zero. Predictions at or above the dashed line are class one.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>
    <details><summary data-records-label>Validation record predictions</summary>
      <table class="logic-table" aria-label="Predictions for the current evaluation split">
        <thead><tr><th scope="col">Feature</th><th scope="col">Label</th><th scope="col">Probability</th><th scope="col">Prediction</th></tr></thead>
        <tbody></tbody>
      </table>
    </details>`;
  const threshold = container.querySelector("#fit-logistic-threshold");
  const lock = container.querySelector("[data-reveal-test]");
  const reading = container.querySelector("[data-reading]");
  const label = container.querySelector("[data-threshold]");
  const recordsLabel = container.querySelector("[data-records-label]");
  const body = container.querySelector("tbody");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -3, maxX: 3, maxY: 1, xStep: 1, yStep: 0.25, yLabel: "Probability" });
  let locked = false;
  function render() {
    const heldOut = locked ? testRows : validationRows;
    const split = locked ? "Test" : "Validation";
    const level = threshold.valueAsNumber;
    const { rows, tp, fp, tn, fn, accuracy, precision, recall } = classificationSummary(heldOut, selected, level);
    const probability = x => sigmoid(selected.bias + selected.weight * x);
    label.textContent = threshold.value;
    recordsLabel.textContent = `${split} record predictions`;
    plot("Feature", ({ line, point }) => {
      for (let i = 0; i < 60; i++) {
        const x = -3 + i / 10;
        const next = -3 + (i + 1) / 10;
        line(x, probability(x), next, probability(next), { color: "--plot-labels", width: 2 });
      }
      line(-3, level, 3, level, { color: "--plot-comparison", dash: [5, 3], width: 2 });
      for (const row of rows) {
        const { x, probability, label } = row;
        if (label) point(x, probability, { fill: "--good" });
        else {
          line(x - 0.08, probability - 0.02, x + 0.08, probability + 0.02, { color: "--plot-trace", width: 2 });
          line(x - 0.08, probability + 0.02, x + 0.08, probability - 0.02, { color: "--plot-trace", width: 2 });
        }
      }
    });
    body.innerHTML = rows.map(({ x, label, probability, prediction }) =>
      `<tr><td>${x}</td><td>${label}</td><td>${show(probability)}</td><td>${prediction}</td></tr>`).join("");
    reading.textContent = `${split} · threshold ${level}. Log loss ${show(meanLogLoss(heldOut, selected))}. Accuracy ${asPercent(accuracy)}, precision ${asPercent(precision)}, recall ${asPercent(recall)}. True positives ${tp}, false positives ${fp}, true negatives ${tn}, false negatives ${fn}.`;
  }
  threshold.addEventListener("input", render);
  lock.addEventListener("click", () => {
    locked = true;
    threshold.disabled = true;
    lock.disabled = true;
    render();
  });
  render();
}
