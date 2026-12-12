import { coordinatePair } from "./matrix-diagram.js";
import { applyMatrix } from "./matrix-maps.js";
import { pca2, svd2 } from "./matrix-svd.js";
import { addVectors } from "./vector-coordinates.js";
import { scaleVector } from "./vector-combinations.js";
import { vectorNorm } from "./vector-distances.js";
import { mountVectorPlot } from "./vector-plot.js";

const maps = {
  shear: [[1, 1], [0, 1]],
  stretch: [[2, 0], [0, 1]],
  reflect: [[2, 0], [0, -1]],
  collapse: [[2, 1], [0, 0]],
  identity: [[1, 0], [0, 1]],
};
const circle = Array.from({ length: 65 }, (_, i) => [Math.cos(i * Math.PI / 32), Math.sin(i * Math.PI / 32)]);
const trace = (points, color, dashed) => points.slice(1).map((to, i) => ({ from: points[i], to, color, dashed }));
const display = value => Number(value.toFixed(4));

export function exploreSingularDirections(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Stretch a unit circle into an ellipse</h3>
      <p>Choose a unit input direction. Compare the image of the largest and smallest stretch directions, then try a reflection or a map that collapses the circle to a segment.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="singular-map">Transformation</label>
      <select id="singular-map" class="lab-select"><option value="shear">Shear</option><option value="stretch">Stretch one axis</option><option value="reflect">Stretch and reflect</option><option value="collapse">Collapse to a line</option><option value="identity">Identity</option></select>
      <label for="singular-direction">Trial input direction</label>
      <select id="singular-direction" class="lab-select"><option value="major">Largest stretch (v₁)</option><option value="minor">Smallest stretch (v₂)</option><option value="horizontal">Horizontal unit arrow</option></select>
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The dashed circle is the set of unit inputs. The solid outline is their image. The selected arrows show the unit input v and its image Av.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const map = container.querySelector("#singular-map");
  const direction = container.querySelector("#singular-direction");
  const plot = mountVectorPlot(container.querySelector("canvas"), 3);
  const reading = container.querySelector("[data-reading]");
  function update() {
    const matrix = maps[map.value];
    const { v, singularValues } = svd2(matrix);
    const input = direction.value === "horizontal" ? [1, 0] : v[direction.value === "major" ? 0 : 1];
    const image = applyMatrix(matrix, input);
    plot({
      guides: [...trace(circle, "--plot-labels", true), ...trace(circle.map(point => applyMatrix(matrix, point)), "--plot-comparison", false)],
      arrows: [{ to: image, label: "Av", color: "--good", offset: [7, 11] }, { to: input, label: "v" }],
    });
    reading.textContent = `Singular values ${coordinatePair(singularValues)}. Unit input ${coordinatePair(input)} becomes ${coordinatePair(image)}, with length ${display(vectorNorm(image))}.`;
  }
  map.addEventListener("change", update);
  direction.addEventListener("change", update);
  update();
}

const samples = {
  cloud: [[-2, -2], [2, 2], [-1, 1], [1, -1]],
  line: [[-2, -2], [-1, -1], [1, 1], [2, 2]],
  tie: [[-1, 0], [1, 0], [0, -1], [0, 1]],
  constant: [[0, 0], [0, 0], [0, 0], [0, 0]],
};

export function explorePCAReconstruction(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Keep the mean and as many directions as you need</h3>
      <p>Choose a point cloud and the number of principal components to keep. Shift every point horizontally to see what happens to the mean, directions, and retained variance.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="pca-data">Point cloud</label>
      <select id="pca-data" class="lab-select"><option value="cloud">More spread along one diagonal</option><option value="line">Exactly on a line</option><option value="tie">Equal spread in both directions</option><option value="constant">Identical points</option></select>
      <label for="pca-keep">Components kept</label>
      <select id="pca-keep" class="lab-select"><option value="0">0 (mean only)</option><option value="1" selected>1 (first direction)</option><option value="2">2 (both directions)</option></select>
      <label for="pca-shift">Horizontal shift <span data-pca-shift aria-hidden="true"></span></label>
      <input id="pca-shift" type="range" min="-3" max="3" value="0">
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>Dots show observations and plus signs mark their reconstructions. Dashed segments span any remaining error. The mean stays in every reconstruction.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const sample = container.querySelector("#pca-data");
  const keep = container.querySelector("#pca-keep");
  const shift = container.querySelector("#pca-shift");
  const label = container.querySelector("[data-pca-shift]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 6);
  const reading = container.querySelector("[data-reading]");
  function update() {
    const offset = shift.valueAsNumber;
    const data = samples[sample.value].map(([x, y]) => [x + offset, y]);
    const count = Number(keep.value);
    const { means, axes, retained, variances, explained, sse } = pca2(data, count);
    label.textContent = offset;
    const marks = retained.flatMap(([x, y]) => [
      { from: [x - 0.27, y], to: [x + 0.27, y], color: "--good", dashed: false, weight: 2 },
      { from: [x, y - 0.27], to: [x, y + 0.27], color: "--good", dashed: false, weight: 2 },
    ]);
    plot({
      guides: [
        ...axes.slice(0, count).map(axis => ({
          from: addVectors(means, scaleVector(axis, -2.7)),
          to: addVectors(means, scaleVector(axis, 2.7)),
          color: "--plot-labels", dashed: false,
        })),
        ...data.map((from, i) => ({ from, to: retained[i], color: "--plot-comparison" })),
        ...marks,
      ],
      points: data.map(at => ({ at })),
    });
    let fraction = explained === null ? "Explained fraction undefined because total variance is zero."
      : `Explained variance ${display(explained * 100)}%.`;
    if (explained !== null && Math.abs(variances[0] - variances[1]) < 1e-12) fraction += " Equal variances allow any orthonormal axes.";
    reading.textContent = `Mean ${coordinatePair(means)}. Component variances ${coordinatePair(variances)}. ${fraction} Reconstruction squared error ${display(sse)}.`;
  }
  sample.addEventListener("change", update);
  keep.addEventListener("change", update);
  shift.addEventListener("input", update);
  update();
}
