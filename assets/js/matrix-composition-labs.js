import { coordinatePair, mappedGrid, matrixRows, transformPresets } from "./matrix-diagram.js";
import { multiplyMatrices } from "./matrix-composition.js";
import { applyMatrix } from "./matrix-maps.js";
import { mountVectorPlot } from "./vector-plot.js";

export function exploreCompositionOrder(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Swap the shear and the rotation</h3>
      <p>A shears horizontally, and B rotates 90° counterclockwise. Predict where your input lands after each step. Swap the order and compare the outputs. Try the origin and then change just one input coordinate.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="compose-order">Order to apply the maps</label>
        <select id="compose-order" class="lab-select"><option value="a">A then B (BA)</option><option value="b">B then A (AB)</option></select>
        <label for="compose-x">Input x <span data-compose-x aria-hidden="true"></span></label>
        <input id="compose-x" type="range" min="-2" max="2" value="2">
        <label for="compose-y">Input y <span data-compose-y aria-hidden="true"></span></label>
        <input id="compose-y" type="range" min="-2" max="2" value="1">
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The letters show the input v, intermediate point w, and final point z. The dashed grid is the image after both maps.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const order = container.querySelector("#compose-order");
  const x = container.querySelector("#compose-x");
  const y = container.querySelector("#compose-y");
  const xLabel = container.querySelector("[data-compose-x]");
  const yLabel = container.querySelector("[data-compose-y]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 5);
  const a = transformPresets.shear.matrix;
  const b = transformPresets.rotate.matrix;
  function update() {
    const input = [x.valueAsNumber, y.valueAsNumber];
    xLabel.textContent = input[0];
    yLabel.textContent = input[1];
    const aFirst = order.value === "a";
    const [first, second] = aFirst ? [a, b] : [b, a];
    const product = multiplyMatrices(second, first);
    const middle = applyMatrix(first, input);
    const end = applyMatrix(product, input);
    const swapped = applyMatrix(multiplyMatrices(first, second), input);
    const comparison = end.every((value, i) => value === swapped[i]) ? "Both orders agree for this input." : "Reversing the order changes the output.";
    plot({
      guides: [
        ...mappedGrid(vector => applyMatrix(product, vector)),
        { from: input, to: middle, color: "--plot-labels" },
        { from: middle, to: end, color: "--good", dashed: false },
      ],
      points: [
        { at: input, label: "v" },
        { at: middle, label: "w", offset: [-14, 10], color: "--plot-comparison" },
        { at: end, label: "z", offset: [7, 11], color: "--good" },
      ],
    });
    const label = aFirst ? "BA" : "AB";
    reading.textContent = `Input ${coordinatePair(input)} maps first to ${coordinatePair(middle)}, then to ${coordinatePair(end)}. Rows of ${label}: ${matrixRows(product)}. ${comparison}`;
  }
  order.addEventListener("change", update);
  x.addEventListener("input", update);
  y.addEventListener("input", update);
  update();
}

export function checkCompositionShapes(container) {
  const controls = [
    ["shape-a-in", "Input size of A", 2], ["shape-a-out", "Output size of A", 3],
    ["shape-b-in", "Input size of B", 3], ["shape-b-out", "Output size of B", 1],
  ];
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Connect two rectangular maps</h3>
      <p>A runs first. Change its output size or B’s input size to see when the connection breaks. Then change just the first input or last output size to see what dimensions are inherited by BA.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        ${controls.map(([id, label, selected]) => `<label for="${id}">${label}</label>
          <select id="${id}" class="lab-select">${[1, 2, 3].map(size => `<option${size === selected ? " selected" : ""}>${size}</option>`).join("")}</select>`).join("")}
      </div>
      <div>
        <p data-shapes></p>
        <p data-composition-preview></p>
      </div>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const selectors = controls.map(([id]) => container.querySelector("#" + id));
  const shapes = container.querySelector("[data-shapes]");
  const preview = container.querySelector("[data-composition-preview]");
  const reading = container.querySelector("[data-reading]");
  const aBank = [[1, 0, 1], [0, 1, 0], [1, 1, -1]];
  const bBank = [[1, 2, -1], [0, 1, 1], [1, 0, 1]];
  const select = (bank, rows, cols) => bank.slice(0, rows).map(row => row.slice(0, cols));
  function update() {
    const [aIn, aOut, bIn, bOut] = selectors.map(control => Number(control.value));
    const a = select(aBank, aOut, aIn);
    const b = select(bBank, bOut, bIn);
    const input = [2, 1, -1].slice(0, aIn);
    const mid = applyMatrix(a, input);
    shapes.textContent = `A is ${aOut} × ${aIn} with rows ${matrixRows(a)}. B is ${bOut} × ${bIn} with rows ${matrixRows(b)}.`;
    preview.textContent = `A maps the example input ${coordinatePair(input)} to ${coordinatePair(mid)}.`;
    if (aOut !== bIn) {
      reading.textContent = `BA is undefined. A produces ${aOut} coordinates and B expects ${bIn}.`;
      return;
    }
    const product = multiplyMatrices(b, a);
    const output = applyMatrix(product, input);
    reading.textContent = `BA is ${bOut} × ${aIn}, with rows ${matrixRows(product)}. The two maps in order send ${coordinatePair(input)} to ${coordinatePair(mid)} to ${coordinatePair(output)}.`;
  }
  for (const control of selectors) control.addEventListener("change", update);
  update();
}
