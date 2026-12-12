import { applyMatrix } from "./matrix-maps.js";
import { coordinatePair, mappedGrid, matrixRows, transformOptions, transformPresets } from "./matrix-diagram.js";
import { scaleVector } from "./vector-combinations.js";
import { mountVectorPlot } from "./vector-plot.js";

export function exploreBasisImages(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Follow the basis arrows and the grid</h3>
      <p>Each arrow starts at the origin. Try the shear and the quarter turn, then collapse the grid to see what happens when the second basis arrow lands at zero.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="basis-map">Transformation</label>
        <select id="basis-map" class="lab-select">${transformOptions("shear")}</select>
        <label><input type="checkbox" data-mapped-grid checked> Show the mapped grid</label>
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The faint square grid is the original. The darker grid and arrows show where the map sends the lines and the original unit arrows.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const select = container.querySelector("#basis-map");
  const grid = container.querySelector("[data-mapped-grid]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 5);
  function update() {
    const { matrix } = transformPresets[select.value];
    const map = vector => applyMatrix(matrix, vector);
    const first = map([1, 0]);
    const second = map([0, 1]);
    plot({
      guides: grid.checked ? mappedGrid(map) : [],
      arrows: [
        { to: first, label: "Ae₁" },
        { to: second, label: "Ae₂", color: "--good" },
      ],
    });
    const collapse = select.value === "collapse" ? " The grid collapses to a line." : "";
    reading.textContent = `Matrix rows: ${matrixRows(matrix)}. Column 1 sends e₁ to ${coordinatePair(first)}. Column 2 sends e₂ to ${coordinatePair(second)}. The origin stays at (0, 0).${collapse}`;
  }
  select.addEventListener("change", update);
  grid.addEventListener("change", update);
  update();
}

export function buildFromMatrixColumns(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Build an output from weighted columns</h3>
      <p>Move the two input sliders. With one input coordinate at zero, only the other column contributes. Then use both coordinates and try a negative weight.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="column-map">Transformation</label>
        <select id="column-map" class="lab-select">${transformOptions("shear")}</select>
        <label for="column-input-x">Input x <span data-column-x aria-hidden="true"></span></label>
        <input id="column-input-x" type="range" min="-2" max="2" value="2">
        <label for="column-input-y">Input y <span data-column-y aria-hidden="true"></span></label>
        <input id="column-input-y" type="range" min="-2" max="2" value="-1">
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The first contribution starts at the origin. The second starts at its tip. The dashed arrow is the output.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const select = container.querySelector("#column-map");
  const x = container.querySelector("#column-input-x");
  const y = container.querySelector("#column-input-y");
  const xLabel = container.querySelector("[data-column-x]");
  const yLabel = container.querySelector("[data-column-y]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 5);
  function update() {
    const input = [x.valueAsNumber, y.valueAsNumber];
    const { matrix } = transformPresets[select.value];
    const first = scaleVector(applyMatrix(matrix, [1, 0]), input[0]);
    const second = scaleVector(applyMatrix(matrix, [0, 1]), input[1]);
    const output = applyMatrix(matrix, input);
    xLabel.textContent = input[0];
    yLabel.textContent = input[1];
    plot({ arrows: [
      { to: output, label: "Av", color: "--good", dashed: true, offset: [7, 10] },
      { to: first, label: "x·c₁" },
      { from: first, to: output, label: "y·c₂", color: "--plot-comparison" },
    ] });
    reading.textContent = `Input ${coordinatePair(input)}. First column contribution ${coordinatePair(first)}, second column contribution ${coordinatePair(second)}. Output ${coordinatePair(output)}.`;
  }
  x.addEventListener("input", update);
  y.addEventListener("input", update);
  select.addEventListener("change", update);
  update();
}
