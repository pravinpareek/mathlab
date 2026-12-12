import { dotProduct } from "./vector-alignment.js";
import { scaleVector } from "./vector-combinations.js";
import { addVectors } from "./vector-coordinates.js";
import { vectorDistance, vectorNorm } from "./vector-distances.js";
import { mountVectorPlot } from "./vector-plot.js";
import { projectOnto } from "./vector-projections.js";

const printed = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });
const format = value => printed.format(Math.abs(value) < 0.0005 ? 0 : value);
const pair = values => `(${values.map(format).join(", ")})`;

function lineGuide(direction) {
  const edge = 4.7 / Math.max(...direction.map(Math.abs));
  return { from: scaleVector(direction, -edge), to: scaleVector(direction, edge), color: "--plot-labels" };
}

function rightAngle({ projection, residual, coefficient }, direction) {
  const length = vectorNorm(residual);
  if (length < 0.12) return [];
  const size = Math.min(0.42, 0.46 * length);
  const along = scaleVector(direction, (coefficient > 0 ? -size : size) / vectorNorm(direction));
  const across = scaleVector(residual, size / length);
  const a = addVectors(projection, along);
  const b = addVectors(projection, across);
  const corner = addVectors(a, across);
  return [{ from: a, to: corner, dashed: false }, { from: corner, to: b, dashed: false }];
}

export function exploreProjection(container) {
  const controls = [
    ["project-v-x", "v horizontal", 4, 3], ["project-v-y", "v vertical", 4, 4],
    ["project-u-x", "u horizontal", 2, 1], ["project-u-y", "u vertical", 2, 1],
  ];
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Split a vector into two perpendicular pieces</h3>
      <p>Change the target v and the direction u. Reverse u and compare the projection and its coefficient. Set both coordinates of u to zero to see when the line is undefined.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        ${controls.map(([id, label, limit, value]) => `<label for="${id}">${label} <span data-projection-value aria-hidden="true"></span></label>
          <input id="${id}" type="range" min="${-limit}" max="${limit}" value="${value}">`).join("")}
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The dashed line follows u. The projection p ends on that line and the residual r goes from p to v.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const inputs = controls.map(([id]) => container.querySelector("#" + id));
  const labels = [...container.querySelectorAll("[data-projection-value]")];
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 6);
  function update() {
    const values = inputs.map(input => input.valueAsNumber);
    const v = values.slice(0, 2);
    const u = values.slice(2);
    const split = projectOnto(v, u);
    labels.forEach((label, i) => { label.textContent = values[i]; });
    const arrows = [{ to: v, label: "v" }];
    if (split === null) {
      plot({ arrows });
      reading.textContent = `v = ${pair(v)} and u = (0, 0). A zero direction does not define a line. The line projection is undefined.`;
      return;
    }
    const { coefficient, projection, residual } = split;
    plot({
      guides: [lineGuide(u), ...rightAngle(split, u)],
      arrows: [
        ...arrows,
        { to: u, color: "--plot-labels", label: "u", dashed: true, offset: [-16, 9] },
        { to: projection, color: "--good", label: "p", offset: [7, 10] },
        { from: projection, to: v, color: "--plot-comparison" },
      ],
    });
    reading.textContent = `v = ${pair(v)}, u = ${pair(u)}. Coefficient t = ${format(coefficient)}. Projection p = ${pair(projection)}. Residual r = ${pair(residual)}. Dot product of u and r = ${format(dotProduct(u, residual))}.`;
  }
  for (const input of inputs) input.addEventListener("input", update);
  update();
}

export function exploreNearestPoint(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Try to beat the closest point</h3>
      <p>Move a trial point along the line through (1, 1). Try to get as close as possible to v = (2, 4). Compare equal-sized steps on either side of the best coefficient.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="projection-trial">Trial coefficient s <span data-trial-value aria-hidden="true"></span></label>
        <input id="projection-trial" type="range" min="-4" max="4" step="0.5" value="1">
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The trial point S and the projection P lie on the dashed line. Both are joined to v so you can compare their errors.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const input = container.querySelector("#projection-trial");
  const label = container.querySelector("[data-trial-value]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 5);
  const v = [2, 4];
  const u = [1, 1];
  const split = projectOnto(v, u);
  const { coefficient, projection, residual } = split;
  const minimum = dotProduct(residual, residual);
  function update() {
    const s = input.valueAsNumber;
    const trial = scaleVector(u, s);
    const extra = (s - coefficient) ** 2 * dotProduct(u, u);
    const meets = s === coefficient;
    label.textContent = format(s);
    plot({
      guides: [
        lineGuide(u), ...rightAngle(split, u),
        { from: trial, to: v, color: "--plot-comparison" },
        { from: projection, to: v, color: "--good", dashed: false, weight: 2 },
      ],
      points: [
        { at: v, label: "v" },
        { at: trial, color: "--plot-comparison", label: meets ? "" : "S" },
        { at: projection, color: "--good", label: meets ? "P = S" : "P", offset: [5, 10] },
      ],
    });
    const context = meets ? "The trial reaches the closest point." : `Squared error exceeds the minimum by ${format(extra)}.`;
    reading.textContent = `Trial point ${pair(trial)}. Distance ${format(vectorDistance(v, trial))}. Squared error ${format(minimum + extra)}. The projection ${pair(projection)} has minimum squared error ${format(minimum)}. ${context}`;
  }
  input.addEventListener("input", update);
  update();
}
