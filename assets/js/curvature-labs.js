import { curvatureExamples, quadraticForm } from "./local-curvature.js";
import { mountCartesianPlot } from "./cartesian-plot.js";
import { coordinatePair, matrixRows } from "./matrix-diagram.js";

const number = value => Number(value.toFixed(5));
const options = presets => presets.map(id => `<option value="${id}">${curvatureExamples[id].title}</option>`).join("");

function drawSlice(line, value, style) {
  for (let i = 0; i < 48; i++) {
    const a = -1 + i / 24;
    const b = -1 + (i + 1) / 24;
    line(a, value(a), b, value(b), style);
  }
}

export function rotateCurvatureSlice(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Rotate the line through a stationary point</h3>
      <p>Choose a surface and turn a unit direction through the origin. Try the mixed saddle at 0°, 45°, and 135° to see why its axis curvatures tell only part of the story.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="curvature-rotation-model">Surface</label>
      <select id="curvature-rotation-model" class="lab-select">${options(["cross", "bowl", "cap"])}</select>
      <label for="curvature-angle">Angle in degrees <span data-curvature-angle aria-hidden="true"></span></label>
      <input id="curvature-angle" type="range" min="0" max="180" step="15" value="45">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The curve is f(tu) along the selected direction u. Left and right of zero represent opposite sides of the same line.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const model = container.querySelector("#curvature-rotation-model");
  const angle = container.querySelector("#curvature-angle");
  const label = container.querySelector("[data-curvature-angle]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -1, maxX: 1, minY: -2, maxY: 3, xStep: 0.5, yStep: 1, yLabel: "Slice output" });
  function update() {
    const { value, hessian } = curvatureExamples[model.value];
    const radians = angle.valueAsNumber * Math.PI / 180;
    const u = [Math.cos(radians), Math.sin(radians)];
    const curvature = number(quadraticForm(hessian, u));
    label.textContent = angle.value;
    plot("Signed distance t", ({ line, point }) => {
      line(-1, 0, 1, 0, { color: "--plot-labels", dash: [4, 3] });
      drawSlice(line, t => value(t * u[0], t * u[1]), { width: 2 });
      point(0, 0);
    });
    const shape = curvature === 0 ? "Flat along this slice." : curvature > 0 ? "The slice curves upward." : "The slice curves downward.";
    reading.textContent = `Direction ${coordinatePair(u)}. Hessian rows ${matrixRows(hessian)}. Second directional derivative ${curvature}. ${shape}`;
  }
  model.addEventListener("change", update);
  angle.addEventListener("input", update);
  update();
}

export function compareStationaryCurvature(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare stationary points with a flat second-order direction</h3>
      <p>Every model here has zero gradient at the origin. Compare x² + y⁴ with x² − y⁴. They have the same Hessian there. Move the probe to see what separates the two cases.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="stationary-curvature-model">Surface</label>
      <select id="stationary-curvature-model" class="lab-select">${options(["flatBowl", "flatSaddle", "bowl", "cap", "saddle"])}</select>
      <label for="curvature-probe">Probe distance</label>
      <select id="curvature-probe" class="lab-select"><option>0.25</option><option selected>0.5</option><option>1</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid x slice crosses the origin horizontally in input space. The dashed y slice varies only the y coordinate.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const model = container.querySelector("#stationary-curvature-model");
  const probe = container.querySelector("#curvature-probe");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -1, maxX: 1, minY: -1.25, maxY: 2.25, xStep: 0.5, yStep: 0.5, yLabel: "Slice output" });
  function update() {
    const { value, hessian } = curvatureExamples[model.value];
    const step = Number(probe.value);
    const x = value(step, 0);
    const y = value(0, step);
    plot("Signed distance t", ({ line, point }) => {
      line(-1, 0, 1, 0, { color: "--plot-labels" });
      drawSlice(line, t => value(t, 0), { width: 2 });
      drawSlice(line, t => value(0, t), { width: 2, color: "--plot-comparison", dash: [4, 3] });
      point(step, x);
      point(step, y, { fill: "--plot-comparison" });
    });
    const flat = model.value === "flatBowl" || model.value === "flatSaddle" ? " The y second derivative is zero. The fourth-power term decides the sign on that slice." : "";
    reading.textContent = `Hessian rows ${matrixRows(hessian)}. At distance ${step}, the change along x is ${number(x)} and along y is ${number(y)}.${flat}`;
  }
  model.addEventListener("change", update);
  probe.addEventListener("change", update);
  update();
}
