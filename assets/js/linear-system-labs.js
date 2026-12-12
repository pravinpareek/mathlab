import { coordinatePair } from "./matrix-diagram.js";
import { eliminateSystem, rationalNumber, rationalText } from "./linear-systems.js";
import { mountVectorPlot } from "./vector-plot.js";

function clippedLine([a, b], target, extent, color) {
  const edges = [-extent, extent];
  const points = [
    ...edges.map(x => [x, (target - a * x) / b]),
    ...edges.map(y => [(target - b * y) / a, y]),
  ].filter(point => point.every(coordinate => Math.abs(coordinate) <= extent));
  const [from, ...rest] = points;
  const to = rest.find(point => point.some((value, i) => value !== from[i]));
  return to ? [{ from, to, color, dashed: color === "--plot-comparison", weight: 2 }] : [];
}

const equationModes = {
  cross: { coefficients: [1, -1], text: "x − y" },
  parallel: { coefficients: [2, 2], text: "2x + 2y" },
  vertical: { coefficients: [1, 0], text: "x" },
};

export function exploreSystemLines(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Find what two equations have in common</h3>
      <p>Keep x + y = 4 as the first equation. Change the second equation and its right-hand side. Try to make the two lines coincide and then separate them.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="line-system-mode">Second equation</label>
        <select id="line-system-mode" class="lab-select"><option value="cross">x − y = c</option><option value="parallel">2x + 2y = c</option><option value="vertical">x = c</option></select>
        <label for="line-system-c">Right-hand side c <span data-system-c aria-hidden="true"></span></label>
        <input id="line-system-c" type="range" min="-2" max="8" value="2">
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The first line is solid and the second is dashed. A marked crossing satisfies both equations.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const mode = container.querySelector("#line-system-mode");
  const slider = container.querySelector("#line-system-c");
  const label = container.querySelector("[data-system-c]");
  const reading = container.querySelector("[data-reading]");
  const extent = 7;
  const plot = mountVectorPlot(container.querySelector("canvas"), extent);
  const first = [1, 1];
  function update() {
    const { coefficients, text } = equationModes[mode.value];
    const c = slider.valueAsNumber;
    const solved = eliminateSystem([first, coefficients], [4, c]);
    label.textContent = c;
    const points = solved.solution ? [{ at: solved.solution.map(rationalNumber), label: "solution", color: "--good" }] : [];
    plot({
      guides: [...clippedLine(first, 4, extent, "--plot-trace"), ...clippedLine(coefficients, c, extent, "--plot-comparison")],
      points: points.filter(({ at }) => at.every(value => Math.abs(value) <= extent)),
    });
    let result;
    if (solved.kind === "unique") {
      const point = points[0].at;
      const visible = point.every(value => Math.abs(value) <= extent);
      result = `Unique solution: ${coordinatePair(point)}.${visible ? "" : " Its intersection is outside the plotted window."}`;
    } else {
      result = solved.kind === "infinite" ? "Infinitely many solutions. Every point on the first line satisfies both equations." : "No solution. The lines are parallel and distinct.";
    }
    reading.textContent = `x + y = 4 and ${text} = ${c}. ${result}`;
  }
  mode.addEventListener("change", update);
  slider.addEventListener("input", update);
  update();
}

const examples = {
  swap: { matrix: [[0, 1], [2, 1]], target: [2, 8] },
  fractions: { matrix: [[2, 1], [1, -1]], target: [4, 1] },
  free: { matrix: [[1, 1], [2, 2]], target: [4, 8] },
  none: { matrix: [[1, 1], [2, 2]], target: [4, 6] },
};

export function stepThroughElimination(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Reduce an augmented matrix one operation at a time</h3>
      <p>Advance through the row operations. Watch the right-hand side change with the coefficients. Compare the final row for the redundant and contradictory examples.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="elimination-example">System to reduce</label>
        <select id="elimination-example" class="lab-select"><option value="swap">Leading zero and a row swap</option><option value="fractions">Exact fractional solution</option><option value="free">Redundant equation</option><option value="none">Contradictory equation</option></select>
        <div class="lab-actions">
          <button class="button quiet" type="button" data-row-previous>Previous operation</button>
          <button class="button quiet" type="button" data-row-next>Next operation</button>
        </div>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table" aria-label="Augmented matrix at the current step">
          <thead><tr><td></td><th scope="col">x</th><th scope="col">y</th><th scope="col">Right side</th></tr></thead>
          <tbody>
            <tr><th scope="row">Row 1</th><td data-matrix-cell></td><td data-matrix-cell></td><td data-matrix-cell></td></tr>
            <tr><th scope="row">Row 2</th><td data-matrix-cell></td><td data-matrix-cell></td><td data-matrix-cell></td></tr>
          </tbody>
        </table>
        <figcaption>The final column records the right-hand side of each equation.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const select = container.querySelector("#elimination-example");
  const cells = [...container.querySelectorAll("[data-matrix-cell]")];
  const previous = container.querySelector("[data-row-previous]");
  const next = container.querySelector("[data-row-next]");
  const reading = container.querySelector("[data-reading]");
  let model;
  let step;
  function update() {
    const { operation, rows } = model.steps[step];
    const last = step === model.steps.length - 1;
    rows.flat().forEach((value, i) => { cells[i].textContent = rationalText(value); });
    previous.disabled = step === 0;
    next.disabled = last;
    let result = "";
    if (last) {
      if (model.kind === "unique") result = ` Unique solution: (${model.solution.map(rationalText).join(", ")}).`;
      else if (model.kind === "none") result = " No solution. The last row equates zero with a nonzero value.";
      else result = " Infinitely many solutions. y is free and x = 4 − y.";
    }
    reading.textContent = `Step ${step} of ${model.steps.length - 1}. ${operation}${result}`;
  }
  function reset() {
    const { matrix, target } = examples[select.value];
    model = eliminateSystem(matrix, target);
    step = 0;
    update();
  }
  select.addEventListener("change", reset);
  previous.addEventListener("click", () => { step--; update(); });
  next.addEventListener("click", () => { step++; update(); });
  reset();
}
