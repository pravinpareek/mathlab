import { coordinatePair, matrixRows } from "./matrix-diagram.js";
import { determinant2, diagonalCondition2, inverse2 } from "./matrix-inverses.js";
import { applyMatrix } from "./matrix-maps.js";
import { vectorDistance, vectorNorm } from "./vector-distances.js";
import { mountVectorPlot } from "./vector-plot.js";

const printed = new Intl.NumberFormat("en", { maximumFractionDigits: 4 });
const format = value => printed.format(value);
const percent = value => format(100 * value) + "%";
const unitCorners = [[0, 0], [1, 0], [1, 1], [0, 1]];
const trueInput = [1, 1];

function outline(corners, color, dashed) {
  return corners.map((from, i) => ({ from, to: corners[(i + 1) % corners.length], color, dashed, weight: 2 }));
}

export function exploreDeterminantArea(container) {
  const controls = [["det-x-scale", "Horizontal scale", 2], ["det-shear", "Shear", 1], ["det-y-scale", "Vertical scale", 1]];
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Change area, orientation, and the shape of a square</h3>
      <p>Change the shear while both scales stay fixed. Then reverse the vertical scale and move it through zero. Compare the sign of the determinant with the area you see.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        ${controls.map(([id, label, value]) => `<label for="${id}">${label} <span data-det-value aria-hidden="true"></span></label>
          <input id="${id}" type="range" min="-2" max="2" value="${value}">`).join("")}
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The dashed outline is the unit square. The solid outline goes through its mapped corners in the same order.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const inputs = controls.map(([id]) => container.querySelector("#" + id));
  const labels = [...container.querySelectorAll("[data-det-value]")];
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 5);
  function update() {
    const [s, h, t] = inputs.map(input => input.valueAsNumber);
    const matrix = [[s, h], [0, t]];
    const mapped = unitCorners.map(corner => applyMatrix(matrix, corner));
    const determinant = determinant2(matrix);
    labels.forEach((label, i) => { label.textContent = inputs[i].value; });
    plot({
      guides: [...outline(unitCorners, "--plot-axis", true), ...outline(mapped, "--plot-trace", false)],
      arrows: [{ to: mapped[1], label: "c₁", color: "--plot-comparison" }, { to: mapped[3], label: "c₂", color: "--good", offset: [7, 11] }],
    });
    const orientation = determinant === 0 ? "The square collapses. There is no inverse."
      : determinant > 0 ? "Orientation is preserved. The inverse exists." : "Orientation is reversed. The inverse exists.";
    reading.textContent = `Matrix rows: ${matrixRows(matrix)}. Determinant ${format(determinant)}. Mapped area ${format(Math.abs(determinant))} square units. ${orientation}`;
  }
  for (const input of inputs) input.addEventListener("input", update);
  update();
}

export function compareMatrixSensitivity(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Compare equally small determinants</h3>
      <p>Both maps have determinant ε. One compresses only the vertical axis by ε. The other scales both axes by √ε. Give each map the true input (1, 1), add an error to the second output coordinate, and try to recover the input.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="condition-map">Map with determinant ε</label>
        <select id="condition-map" class="lab-select"><option value="axis">Compress one axis</option><option value="uniform">Scale both axes equally</option></select>
        <label for="condition-area">Determinant ε</label>
        <select id="condition-area" class="lab-select"><option>1</option><option>0.25</option><option>0.04</option><option selected>0.01</option><option>0</option></select>
        <label for="condition-noise">Error added to the second output</label>
        <select id="condition-noise" class="lab-select"><option>0</option><option selected>0.01</option><option>0.02</option><option>-0.01</option></select>
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The plot is in input coordinates. The marked segment measures the difference between the true input and the recovered input.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const mode = container.querySelector("#condition-map");
  const area = container.querySelector("#condition-area");
  const noise = container.querySelector("#condition-noise");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 4);
  function update() {
    const epsilon = Number(area.value);
    const delta = Number(noise.value);
    const equal = Math.sqrt(epsilon);
    const matrix = mode.value === "axis" ? [[1, 0], [0, epsilon]] : [[equal, 0], [0, equal]];
    const output = applyMatrix(matrix, trueInput);
    const observed = [output[0], output[1] + delta];
    const inverse = inverse2(matrix);
    const condition = diagonalCondition2(matrix);
    const data = `Determinant ${format(determinant2(matrix))}. Output ${coordinatePair(output)}, measured as ${coordinatePair(observed)}.`;
    const points = [{ at: trueInput, label: "True", offset: [-31, -8] }];
    if (inverse === null) {
      plot({ points });
      const explanation = delta === 0 ? "The measured output has infinitely many possible inputs." : "The measured output is outside the range of this map.";
      reading.textContent = `${data} The map is singular and has no finite condition number. ${explanation}`;
      return;
    }
    const recovered = applyMatrix(inverse, observed);
    const relativeOutputError = vectorDistance(output, observed) / vectorNorm(output);
    const relativeInputError = vectorDistance(trueInput, recovered) / vectorNorm(trueInput);
    plot({
      guides: [{ from: trueInput, to: recovered, color: "--good", dashed: false, weight: 3 }],
      points: [...points, { at: recovered, label: "Recovered", color: "--good", offset: [7, 9] }],
    });
    reading.textContent = `${data} Recovered input ${coordinatePair(recovered)}. Condition number ${format(condition)}. Relative output error ${percent(relativeOutputError)}. Relative error in recovered input ${percent(relativeInputError)}.`;
  }
  for (const control of [mode, area, noise]) control.addEventListener("change", update);
  update();
}
