import { mountCartesianPlot } from "./cartesian-plot.js";
import { descentTrace, quadraticLoss, quadraticStepChange } from "./gradient-descent.js";

const number = value => Number(value.toPrecision(5));
const curvatureOptions = '<option value="1">1 · shallow</option><option value="2" selected>2</option><option value="4">4 · steep</option>';

export function watchDescent(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Change the step size and follow the errors</h3>
      <p>Start one unit above the minimizer. Change the step size, then double the curvature with the same step size. Can the same setting move steadily toward zero in one bowl and away from zero in another?</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="descent-curvature">Curvature</label><select id="descent-curvature" class="lab-select">${curvatureOptions}</select>
      <label for="descent-step">Step size <span data-step aria-hidden="true"></span></label>
      <input id="descent-step" type="range" min="0" max="1.25" step="0.05" value="0.1">
      <label for="descent-steps">Number of updates <span data-steps aria-hidden="true"></span></label>
      <input id="descent-steps" type="range" min="1" max="6" step="1" value="4">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The plotted points are the signed errors at each update. The vertical scale follows the largest error.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const curvature = container.querySelector("#descent-curvature");
  const rate = container.querySelector("#descent-step");
  const steps = container.querySelector("#descent-steps");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function update() {
    const a = Number(curvature.value);
    const eta = rate.valueAsNumber;
    const count = steps.valueAsNumber;
    const factor = number(1 - a * eta);
    const trace = descentTrace(1, a, eta, count);
    const extent = Math.ceil(Math.max(...trace.map(Math.abs)));
    const view = { maxX: count, minY: -extent, maxY: extent, xStep: 1, yStep: extent, yLabel: "Signed error" };
    container.querySelector("[data-step]").textContent = rate.value;
    container.querySelector("[data-steps]").textContent = steps.value;
    plot("Update", ({ line, point }) => {
      line(0, 0, count, 0, { color: "--good", dash: [4, 3] });
      trace.forEach((error, index) => {
        if (index) line(index - 1, trace[index - 1], index, error, { width: 2 });
        point(index, error, { radius: 3 });
      });
    }, view);
    const last = trace.at(-1);
    let behavior;
    if (factor === 1) behavior = "No movement.";
    else if (factor === 0) behavior = "Reaches zero in one update.";
    else if (factor > 0) behavior = "Shrinks without crossing zero.";
    else if (factor > -1) behavior = "Alternates and shrinks.";
    else if (factor === -1) behavior = "Alternates at constant magnitude.";
    else behavior = "Alternates and grows.";
    reading.textContent = `Multiplier ${factor}. ${behavior} Final error ${number(last)}, loss ${number(quadraticLoss(last, a))}.`;
  }
  curvature.addEventListener("change", update);
  rate.addEventListener("input", update);
  steps.addEventListener("input", update);
  update();
}

export function compareDescentChange(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare the predicted and actual loss change</h3>
      <p>Every trial starts one unit above the minimizer. The tangent predicts improvement for any positive step. Increase the step size until the curvature cost cancels that predicted gain.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="change-curvature">Curvature</label><select id="change-curvature" class="lab-select">${curvatureOptions}</select>
      <label for="change-step">Trial step size <span data-step aria-hidden="true"></span></label>
      <input id="change-step" type="range" min="0" max="1.25" step="0.05" value="0.75">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The dashed line is the tangent prediction. The solid curve includes curvature. The horizontal guide marks zero change.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const curvature = container.querySelector("#change-curvature");
  const rate = container.querySelector("#change-step");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function update() {
    const a = Number(curvature.value);
    const eta = rate.valueAsNumber;
    const limit = Number(rate.max);
    const { linear, curvatureCost, change } = quadraticStepChange(1, a, eta);
    const boundary = quadraticStepChange(1, a, limit);
    const scale = Math.ceil(Math.max(-boundary.linear, boundary.change));
    const view = { maxX: limit, minY: -scale, maxY: scale, xStep: 0.25, yStep: scale, yLabel: "Change in loss" };
    container.querySelector("[data-step]").textContent = rate.value;
    plot("Step size", ({ line, point }) => {
      line(0, 0, limit, 0, { color: "--good", dash: [3, 3] });
      line(0, 0, limit, boundary.linear, { color: "--plot-comparison", dash: [5, 3], width: 2 });
      for (let i = 0; i < 50; i++) {
        const from = i * limit / 50;
        const to = (i + 1) * limit / 50;
        line(from, quadraticStepChange(1, a, from).change, to, quadraticStepChange(1, a, to).change, { width: 2 });
      }
      point(eta, linear, { fill: "--plot-comparison", radius: 3 });
      point(eta, change);
    }, view);
    reading.textContent = `Tangent prediction ${number(linear)}. Curvature cost +${number(curvatureCost)}. Actual loss change ${number(change)}.`;
  }
  curvature.addEventListener("change", update);
  rate.addEventListener("input", update);
  update();
}
