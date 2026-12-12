import { featureJacobian, featureMap, pipelineAt } from "./multivariable-chain.js";
import { applyMatrix } from "./matrix-maps.js";
import { coordinatePair, matrixRows } from "./matrix-diagram.js";
import { mountVectorPlot } from "./vector-plot.js";
import { addVectors, subtractVectors } from "./vector-coordinates.js";
import { scaleVector } from "./vector-combinations.js";

const directions = { x: [1, 0], y: [0, 1], both: [-1, 1] };
const directionOptions = '<option value="x">x only</option><option value="y">y only</option><option value="both">Decrease x, increase y</option>';

export function probeJacobianColumns(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Read the response to one input change</h3>
      <p>For F(x, y) = (x² + y, xy), move along one axis to isolate a Jacobian column, then move both inputs. Compare the linear prediction with the actual output change.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="jacobian-base-x">Base x <span data-jacobian-x aria-hidden="true"></span></label>
      <input id="jacobian-base-x" type="range" min="-2" max="2" step="0.5" value="2">
      <label for="jacobian-base-y">Base y <span data-jacobian-y aria-hidden="true"></span></label>
      <input id="jacobian-base-y" type="range" min="-2" max="2" step="0.5" value="1">
      <label for="jacobian-probe-axis">Input change</label>
      <select id="jacobian-probe-axis" class="lab-select">${directionOptions}</select>
      <label for="jacobian-step">Step size</label>
      <select id="jacobian-step" class="lab-select"><option selected>0.5</option><option>0.25</option><option>0.1</option><option>0.01</option></select>
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>From zero output change, P shows the linear prediction and A shows the actual change.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const inputs = ["#jacobian-base-x", "#jacobian-base-y"].map(id => container.querySelector(id));
  const labels = [container.querySelector("[data-jacobian-x]"), container.querySelector("[data-jacobian-y]")];
  const axis = container.querySelector("#jacobian-probe-axis");
  const step = container.querySelector("#jacobian-step");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 3);
  function update() {
    const base = inputs.map(input => input.valueAsNumber);
    const move = scaleVector(directions[axis.value], Number(step.value));
    const matrix = featureJacobian(...base);
    const predicted = applyMatrix(matrix, move);
    const actual = subtractVectors(featureMap(...addVectors(base, move)), featureMap(...base));
    labels.forEach((label, i) => { label.textContent = base[i]; });
    plot({ arrows: [
      { to: actual, label: "A", color: "--good", offset: [8, 9] },
      { to: predicted, label: "P", color: "--plot-comparison", dashed: true, offset: [8, -10] },
    ] });
    const detailed = vector => "(" + vector.map(value => Number(value.toFixed(5))).join(", ") + ")";
    reading.textContent = `Jacobian rows ${matrixRows(matrix)}. Input change ${coordinatePair(move)}. Predicted output change ${detailed(predicted)}. Actual output change ${detailed(actual)}. Error (actual minus predicted) ${detailed(subtractVectors(actual, predicted))}.`;
  }
  for (const input of inputs) input.addEventListener("input", update);
  axis.addEventListener("change", update);
  step.addEventListener("change", update);
  update();
}

export function traceJacobianPipeline(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Pass a perturbation through two Jacobians</h3>
      <p>G maps (x, y) to (x + y, x − y, y²). H maps (u, v, w) to (u + w, v − w). Vary y and send a trial input direction through the two stages.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="pipeline-y">Base y (x = 1) <span data-pipeline-y aria-hidden="true"></span></label>
      <input id="pipeline-y" type="range" min="-2" max="2" step="0.5" value="2">
      <label for="pipeline-direction">Trial direction</label>
      <select id="pipeline-direction" class="lab-select"><option value="y">y only</option><option value="x">x only</option><option value="both">Decrease x, increase y</option></select>
    </div><figure class="lab-drawing">
      <table class="logic-table" aria-label="Dimensions and linear responses through the pipeline">
        <thead><tr><th scope="col">Stage</th><th scope="col">Rows × columns</th><th scope="col">Response</th></tr></thead>
        <tbody>
          <tr><th scope="row">J<sub>G</sub></th><td>3 × 2</td><td data-pipeline-first></td></tr>
          <tr><th scope="row">J<sub>H</sub></th><td>2 × 3</td><td data-pipeline-second></td></tr>
          <tr><th scope="row">J<sub>H</sub>J<sub>G</sub></th><td>2 × 2</td><td data-pipeline-product></td></tr>
        </tbody>
      </table><figcaption>The three-coordinate response of G is the input change to H.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const y = container.querySelector("#pipeline-y");
  const axis = container.querySelector("#pipeline-direction");
  const label = container.querySelector("[data-pipeline-y]");
  const cells = ["[data-pipeline-first]", "[data-pipeline-second]", "[data-pipeline-product]"].map(selector => container.querySelector(selector));
  const reading = container.querySelector("[data-reading]");
  function update() {
    const { middle, inner, outer, composed } = pipelineAt(1, y.valueAsNumber);
    const direction = directions[axis.value];
    const first = applyMatrix(inner, direction);
    const second = applyMatrix(outer, first);
    const product = applyMatrix(composed, direction);
    label.textContent = y.value;
    [first, second, product].forEach((result, i) => { cells[i].textContent = coordinatePair(result); });
    reading.textContent = `G’s output at the base is ${coordinatePair(middle)}. A direction ${coordinatePair(direction)} is sent through both stages. The composite Jacobian rows are ${matrixRows(composed)}.`;
  }
  y.addEventListener("input", update);
  axis.addEventListener("change", update);
  update();
}
