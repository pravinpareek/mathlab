import { mountCartesianPlot } from "./cartesian-plot.js";
import { constantMinimizers, meanLoss, outcomes, pointLoss, probabilities, trainingOutcomes } from "./empirical-risk.js";

const shown = value => Number(value.toFixed(3));
const lossOptions = '<option value="absolute">Absolute error</option><option value="squared">Squared error</option>';
const curve = fn => Array.from({ length: 101 }, (_, i) => [i / 10, fn(i / 10)]);

export function inspectPointLoss(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Change one prediction and see its loss</h3>
      <p>The actual outcome is 4 units. Compare predictions that miss by 2 and by 4 units. How much does each loss grow as the error doubles?</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="point-prediction">Prediction <span data-prediction aria-hidden="true"></span></label>
      <input id="point-prediction" type="range" min="0" max="10" value="6">
      <label for="point-loss">Loss function</label>
      <select id="point-loss" class="lab-select">${lossOptions}</select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The dot marks the loss at your chosen prediction. Zero loss sits at the actual outcome.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const prediction = container.querySelector("#point-prediction");
  const kind = container.querySelector("#point-loss");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 10, xStep: 2, yLabel: "Loss" });
  function render() {
    const value = prediction.valueAsNumber;
    const loss = pointLoss(value, 4, kind.value);
    const squared = kind.value === "squared";
    container.querySelector("[data-prediction]").textContent = value;
    plot("Prediction", ({ polyline, point }) => {
      polyline(curve(x => pointLoss(x, 4, kind.value)), { width: 2 });
      point(value, loss);
    }, { maxX: 10, xStep: 2, yLabel: "Loss", maxY: squared ? 40 : 8, yStep: squared ? 10 : 2 });
    container.querySelector("[data-reading]").textContent =
      `Prediction ${value}, actual 4, signed error ${value - 4}. ${kind.options[kind.selectedIndex].textContent} loss ${loss}.`;
  }
  prediction.addEventListener("input", render);
  kind.addEventListener("change", render);
  render();
}

export function compareEmpiricalRisk(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare the training minimum with the population minimum</h3>
      <p>The toy population gives outcomes 0, 4, and 10 probabilities 60%, 30%, and 10%. The first four training outcomes are 0, 4, 4, and 10. Extend the sample and change the loss to see when the fitted constant agrees with the population optimum.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="risk-constant">Constant prediction <span data-prediction aria-hidden="true"></span></label>
      <input id="risk-constant" type="range" min="0" max="10" step="0.1" value="4.5">
      <label for="risk-sample-size">Training observations <span data-size aria-hidden="true"></span></label>
      <input id="risk-sample-size" type="range" min="1" max="10" value="4">
      <label for="risk-loss">Loss function</label>
      <select id="risk-loss" class="lab-select">${lossOptions}</select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid curve is population risk. The dashed curve is training risk. Dots mark the two scores at your constant.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const size = container.querySelector("#risk-sample-size");
  const prediction = container.querySelector("#risk-constant");
  const kind = container.querySelector("#risk-loss");
  kind.value = "squared";
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 10, xStep: 2, yLabel: "Mean loss" });
  const minimum = ([low, high]) => low === high ? `${shown(low)}` : `any constant from ${shown(low)} to ${shown(high)}`;
  function render() {
    const values = trainingOutcomes.slice(0, size.valueAsNumber);
    const value = prediction.valueAsNumber;
    const loss = kind.value;
    const population = x => meanLoss(x, outcomes, loss, probabilities);
    const training = x => meanLoss(x, values, loss);
    const bestPopulation = constantMinimizers(outcomes, loss, probabilities);
    const bestTraining = constantMinimizers(values, loss);
    container.querySelector("[data-size]").textContent = size.value;
    container.querySelector("[data-prediction]").textContent = prediction.value;
    plot("Constant prediction", ({ polyline, point }) => {
      polyline(curve(population), { width: 2 });
      polyline(curve(training), { color: "--plot-comparison", dash: [5, 4], width: 2 });
      point(value, population(value));
      point(value, training(value), { fill: "--plot-comparison", radius: 3 });
    }, { maxX: 10, xStep: 2, yLabel: "Mean loss", maxY: loss === "squared" ? 100 : 10, yStep: loss === "squared" ? 25 : 2.5 });
    container.querySelector("[data-reading]").textContent =
      `Sample [${values.join(", ")}]. At ${value}, training risk ${shown(training(value))}, population risk ${shown(population(value))}. Training minimum at ${minimum(bestTraining)}. Population minimum at ${minimum(bestPopulation)}.`;
  }
  size.addEventListener("input", render);
  prediction.addEventListener("input", render);
  kind.addEventListener("change", render);
  render();
}
