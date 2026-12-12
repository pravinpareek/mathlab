import { mountCartesianPlot } from "./cartesian-plot.js";
import { checkNetworkGradient, exampleNetwork, networkBackward, networkForward } from "./small-network.js";

const fmt = value => Number(value.toFixed(6));
const input = 2;
const originalTarget = 0.5;

export function traceNetworkPasses(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Follow values forward and sensitivities backward</h3>
      <p>The same input x = 2 feeds two ReLU units. Their outputs feed a linear prediction and then half the squared error. Change w<sub>A</sub> or the target and look for where the gradient stops or changes sign.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="network-weight">Input weight w<sub>A</sub> <span data-weight aria-hidden="true"></span></label>
      <input id="network-weight" type="range" min="-0.5" max="1.5" step="0.25" value="1">
      <label for="network-target">Target <span data-target aria-hidden="true"></span></label>
      <input id="network-target" type="range" min="-0.5" max="2.5" step="0.5" value="0.5">
    </div><figure class="lab-drawing">
      <table class="logic-table" aria-label="Forward values and derivatives of loss at network nodes">
        <thead><tr><th scope="col">Node</th><th scope="col">Value</th><th scope="col">Loss slope</th></tr></thead>
        <tbody data-nodes></tbody>
      </table>
      <figcaption>Loss slope means the derivative of the final loss with respect to that node's value. The two hidden units both send a contribution back to the input.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const weight = container.querySelector("#network-weight");
  const target = container.querySelector("#network-target");
  const nodes = [["Input x", "input"], ["A before ReLU", "za"], ["A after ReLU", "ha"],
    ["B before ReLU", "zb"], ["B after ReLU", "hb"], ["Prediction", "prediction"]];
  function render() {
    const parameters = { ...exampleNetwork, wa: weight.valueAsNumber };
    const result = networkForward(parameters, input, target.valueAsNumber);
    const gradients = networkBackward(parameters, input, result);
    const values = { ...result, input };
    container.querySelector("[data-weight]").textContent = weight.value;
    container.querySelector("[data-target]").textContent = target.value;
    container.querySelector("[data-nodes]").innerHTML = nodes.map(([label, key]) =>
      `<tr><th scope="row">${label}</th><td>${fmt(values[key])}</td><td>${fmt(gradients[key])}</td></tr>`).join("");
    const branch = result.za > 0 ? "A is active." : result.za === 0
      ? "A is at the kink, with a zero subgradient by convention." : "A is inactive.";
    container.querySelector("[data-reading]").textContent =
      `Prediction ${fmt(result.prediction)}, loss ${fmt(result.loss)}. dL/dwA = ${fmt(gradients.wa)}, dL/dwB = ${fmt(gradients.wb)}, dL/dx = ${fmt(gradients.input)}. ${branch}`;
  }
  weight.addEventListener("input", render);
  target.addEventListener("input", render);
  render();
}

export function inspectGradientCheck(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare backpropagation with a measured slope</h3>
      <p>Freeze the target at 0.5 and every parameter except w<sub>A</sub>. Measure the slope between the two losses at w<sub>A</sub> minus and plus the step. Try a weight of 0.5, where the first ReLU changes branch.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="gradient-weight">Center weight w<sub>A</sub> <span data-weight aria-hidden="true"></span></label>
      <input id="gradient-weight" type="range" min="-0.5" max="1.5" step="0.05" value="1">
      <label for="gradient-step">Perturbation step</label>
      <select id="gradient-step" class="lab-select"><option value="0.1">0.1</option><option value="0.01" selected>0.01</option><option value="0.000001">0.000001</option><option value="0.000000000001">0.000000000001</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid curve shows the loss. The dashed secant joins the perturbed losses. At very small steps the endpoints overlap visually.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const weight = container.querySelector("#gradient-weight");
  const step = container.querySelector("#gradient-step");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: -0.75, maxX: 1.75, maxY: 8.5, xStep: 0.5, yStep: 2, yLabel: "Loss",
  });
  const curve = Array.from({ length: 101 }, (_, i) => {
    const wa = -0.75 + i / 40;
    return [wa, networkForward({ ...exampleNetwork, wa }, input, originalTarget).loss];
  });
  function render() {
    const wa = weight.valueAsNumber;
    const epsilon = Number(step.value);
    const { analytic, numeric, lower, upper, crossesKink } =
      checkNetworkGradient({ ...exampleNetwork, wa }, input, originalTarget, "wa", epsilon);
    container.querySelector("[data-weight]").textContent = weight.value;
    plot("Weight wA", ({ line, point, polyline }) => {
      polyline(curve, { width: 2 });
      line(wa - epsilon, lower.loss, wa + epsilon, upper.loss, { color: "--plot-comparison", dash: [4, 3], width: 2 });
      point(wa - epsilon, lower.loss, { fill: "--plot-comparison" });
      point(wa + epsilon, upper.loss, { fill: "--plot-comparison" });
    });
    const gap = Math.abs(analytic - numeric).toExponential(2);
    const message = crossesKink ? " The interval touches or crosses a ReLU kink." : "";
    container.querySelector("[data-reading]").textContent =
      `Lower loss ${fmt(lower.loss)}, upper loss ${fmt(upper.loss)}. Backprop ${fmt(analytic)}, numerical slope ${fmt(numeric)}. Absolute difference ${gap}.${message}`;
  }
  weight.addEventListener("input", render);
  step.addEventListener("change", render);
  render();
}
