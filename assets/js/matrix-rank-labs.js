import { coordinatePair, mappedGrid } from "./matrix-diagram.js";
import { applyMatrix } from "./matrix-maps.js";
import { analyzeColumns } from "./matrix-rank.js";
import { eliminateSystem, rationalText } from "./linear-systems.js";
import { scaleVector } from "./vector-combinations.js";
import { mountVectorPlot } from "./vector-plot.js";

const targetPoints = { on: [4, 2], off: [1, 3], origin: [0, 0] };

export function exploreColumnSpan(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Collapse a plane to a line or a point</h3>
      <p>Keep u = (2, 1) and move v. Try v = (−2, −1), then move only one of its coordinates. Compare which targets you can reach with weighted combinations.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="span-v-x">v horizontal <span data-span-x aria-hidden="true"></span></label>
        <input id="span-v-x" type="range" min="-3" max="3" value="1">
        <label for="span-v-y">v vertical <span data-span-y aria-hidden="true"></span></label>
        <input id="span-v-y" type="range" min="-3" max="3" value="2">
        <label for="span-include-u"><span>Include u = (2, 1)</span><input id="span-include-u" type="checkbox" checked></label>
        <label for="span-target">Target to reach</label>
        <select id="span-target" class="lab-select"><option value="off">(1, 3)</option><option value="on">(4, 2)</option><option value="origin">(0, 0)</option></select>
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The drawn grid samples combinations of u and v. Allow all real weights to reach the whole span. The marked point is the target.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const x = container.querySelector("#span-v-x");
  const y = container.querySelector("#span-v-y");
  const include = container.querySelector("#span-include-u");
  const targetControl = container.querySelector("#span-target");
  const xLabel = container.querySelector("[data-span-x]");
  const yLabel = container.querySelector("[data-span-y]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 6);
  function update() {
    const u = include.checked ? [2, 1] : [0, 0];
    const v = [x.valueAsNumber, y.valueAsNumber];
    xLabel.textContent = v[0];
    yLabel.textContent = v[1];
    const target = targetPoints[targetControl.value];
    const matrix = [[u[0], v[0]], [u[1], v[1]]];
    const result = eliminateSystem(matrix, target);
    const rank = result.pivots.length;
    const guides = [];
    if (rank === 2) guides.push(...mappedGrid(input => applyMatrix(matrix, scaleVector(input, 0.5))));
    if (rank === 1) {
      const direction = result.pivots[0] === 0 ? u : v;
      const edge = 5.6 / Math.max(...direction.map(Math.abs));
      guides.push({ from: scaleVector(direction, -edge), to: scaleVector(direction, edge), color: "--plot-labels" });
    }
    plot({
      guides,
      arrows: [
        { to: u, label: "u", offset: [-10, 11] },
        { to: v, label: "v", color: "--plot-comparison" },
      ],
      points: [{ at: target, label: "target", color: "--good" }],
    });
    const span = ["just the origin", "a line", "the whole plane"][rank];
    let reach = "The target is outside the span.";
    if (result.kind === "unique") reach = `The target is reached with weights (${result.solution.map(rationalText).join(", ")}).`;
    if (result.kind === "infinite") reach = "The target is reachable with infinitely many weight choices.";
    const first = include.checked ? "u = (2, 1)" : "u is replaced by zero";
    reading.textContent = `${first}, v = ${coordinatePair(v)}. Rank ${rank}: ${span}. Target ${coordinatePair(target)}. ${reach}`;
  }
  x.addEventListener("input", update);
  y.addEventListener("input", update);
  include.addEventListener("change", update);
  targetControl.addEventListener("change", update);
  update();
}

const sets = {
  plane: [[1, 0, 1], [0, 1, 1], [1, 1, 2]],
  space: [[1, 0, 0], [0, 1, 0], [1, 1, 1]],
  redundant: [[1, 0, 1], [0, 1, 1]],
  independent: [[1, 0], [0, 1], [1, 1]],
  line: [[1, 2, -1], [1, 2, -1], [0, 0, 0]],
  zero: [[0, 0, 0], [0, 0, 0]],
};

export function inspectPivotColumns(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Count directions and check the target space</h3>
      <p>Compare the number of pivot columns with both the number of columns and the number of rows. Try two independent columns in 3D, then three columns that span 2D.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="rank-columns">Columns to analyze</label>
        <select id="rank-columns" class="lab-select"><option value="plane">Three columns in a plane in 3D</option><option value="space">Three independent directions in 3D</option><option value="redundant">Three columns spanning 2D</option><option value="independent">Two independent columns in 3D</option><option value="line">Three columns on a line in 3D</option><option value="zero">All-zero columns in 2D</option></select>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table contingency-table" aria-label="Original columns with a pivot label"></table>
        <figcaption>The pivot positions come from reducing the rows. The highlighted columns are taken from the original matrix.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const select = container.querySelector("#rank-columns");
  const table = container.querySelector("table");
  const reading = container.querySelector("[data-reading]");
  const axes = ["x", "y", "z"];
  function update() {
    const matrix = sets[select.value];
    const { rank, basisColumns, independent, spansOutput } = analyzeColumns(matrix);
    table.innerHTML = `<thead><tr><td></td>${matrix[0].map((_, i) => `<th scope="col">c${i + 1}${basisColumns.includes(i) ? " (pivot)" : ""}</th>`).join("")}</tr></thead>
      <tbody>${matrix.map((row, i) => `<tr><th scope="row">${axes[i]}</th>${row.map((value, j) =>
        `<td${basisColumns.includes(j) ? ' data-count-role="whole"' : ""}>${value}</td>`).join("")}</tr>`).join("")}</tbody>`;
    const pivots = basisColumns.length ? basisColumns.map(index => index + 1).join(", ") : "none";
    reading.textContent = `Rank ${rank}. Pivot columns: ${pivots}. The columns are ${independent ? "independent" : "dependent"}. They ${spansOutput ? "span" : "do not span"} the full ${matrix.length}D output space.`;
  }
  select.addEventListener("change", update);
  update();
}
