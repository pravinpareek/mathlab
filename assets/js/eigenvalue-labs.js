import { coordinatePair } from "./matrix-diagram.js";
import { applyMatrix } from "./matrix-maps.js";
import { evolveTwoModes, realEigenvalues2 } from "./matrix-eigenvalues.js";
import { dotProduct } from "./vector-alignment.js";
import { mountVectorPlot } from "./vector-plot.js";

const maps = {
  stretch: [[2, 1], [1, 2]],
  reflect: [[0, 1], [1, 0]],
  collapse: [[2, 0], [0, 0]],
  shear: [[1, 1], [0, 1]],
  rotate: [[0, -1], [1, 0]],
};

export function exploreInvariantDirections(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Find a line that the map preserves</h3>
      <p>Turn a unit arrow and compare it with its image. A direction passes the test if the image is some real multiple of the arrow. Try a reflection, a collapse, and a quarter turn.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="eigen-map">Map</label>
      <select id="eigen-map" class="lab-select">
        <option value="stretch">Diagonal-axis stretch</option><option value="reflect">Reflection across y = x</option><option value="collapse">Collapse onto x-axis</option><option value="shear">Horizontal shear</option><option value="rotate">Quarter turn</option>
      </select>
      <label for="eigen-angle">Direction in degrees <span data-eigen-angle aria-hidden="true"></span></label>
      <input id="eigen-angle" type="range" min="0" max="180" step="15" value="45">
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The dashed line extends the trial direction in both senses. The arrow Av shows where the map sends v.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const selector = container.querySelector("#eigen-map");
  const slider = container.querySelector("#eigen-angle");
  const label = container.querySelector("[data-eigen-angle]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 4);
  const reading = container.querySelector("[data-reading]");
  function update() {
    const degrees = slider.valueAsNumber;
    const radians = degrees * Math.PI / 180;
    const v = [Math.cos(radians), Math.sin(radians)];
    const matrix = maps[selector.value];
    const image = applyMatrix(matrix, v);
    const along = dotProduct(v, image);
    const sideways = dotProduct([-v[1], v[0]], image);
    const eigenvalues = realEigenvalues2(matrix);
    label.textContent = degrees;
    plot({
      guides: [{ from: v.map(value => -3.6 * value), to: v.map(value => 3.6 * value), color: "--plot-labels" }],
      arrows: [{ to: image, label: "Av", color: "--good", offset: [7, 10] }, { to: v, label: "v" }],
    });
    const result = Math.abs(sideways) < 1e-10 ? `This is an eigendirection with λ = ${Number(along.toFixed(5))}.`
      : "This direction changes line because its image has a nonzero perpendicular component.";
    const possible = eigenvalues.length ? `Real eigenvalues ${coordinatePair(eigenvalues)}.` : "There are no real eigenvalues.";
    reading.textContent = `Direction ${degrees}°. Image ${coordinatePair(image)}. ${result} ${possible}`;
  }
  selector.addEventListener("change", update);
  slider.addEventListener("input", update);
  update();
}

const modes = { growth: [1.25, 0.5], flip: [0.8, -0.5], equal: [0.8, -0.8] };

export function exploreRepeatedEigenmaps(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Repeat a map along two eigenvectors</h3>
      <p>The map has eigenvectors (1, 1) and (1, −1). Change the scale factors and advance the number of steps. Set the first weight to zero to see what remains of a growing direction with zero starting weight.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="eigen-modes">Scale factors per step</label>
      <select id="eigen-modes" class="lab-select"><option value="growth">1.25 and 0.5</option><option value="flip">0.8 and −0.5</option><option value="equal">0.8 and −0.8</option></select>
      <label for="eigen-weight">Starting weight on (1, 1) <span data-eigen-weight aria-hidden="true"></span></label>
      <input id="eigen-weight" type="range" min="0" max="1" step="0.25" value="1">
      <label for="eigen-step">Steps <span data-eigen-step aria-hidden="true"></span></label>
      <input id="eigen-step" type="range" min="0" max="6" value="0">
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The fixed dashed lines follow the eigenvectors. Points show previous steps and the solid arrow gives the current vector.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const select = container.querySelector("#eigen-modes");
  const weight = container.querySelector("#eigen-weight");
  const step = container.querySelector("#eigen-step");
  const weightLabel = container.querySelector("[data-eigen-weight]");
  const stepLabel = container.querySelector("[data-eigen-step]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 5);
  const reading = container.querySelector("[data-reading]");
  function update() {
    const k = step.valueAsNumber;
    const weights = [weight.valueAsNumber, 1];
    const eigenvalues = modes[select.value];
    const state = i => evolveTwoModes([1, 1], [1, -1], weights, eigenvalues, i);
    const current = state(k);
    weightLabel.textContent = weights[0];
    stepLabel.textContent = k;
    plot({
      guides: [
        { from: [-4.5, -4.5], to: [4.5, 4.5], color: "--plot-labels" },
        { from: [-4.5, 4.5], to: [4.5, -4.5], color: "--plot-comparison" },
      ],
      points: Array.from({ length: k }, (_, i) => ({ at: state(i).vector, color: "--plot-comparison" })),
      arrows: [{ to: current.vector, label: "v" }],
    });
    reading.textContent = `After ${k} steps, the weights are ${coordinatePair(current.coefficients)} and the vector is ${coordinatePair(current.vector)}. Each starting weight is multiplied by its eigenvalue raised to step ${k}.`;
  }
  select.addEventListener("change", update);
  weight.addEventListener("input", update);
  step.addEventListener("input", update);
  update();
}
