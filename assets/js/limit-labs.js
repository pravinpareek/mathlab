import { mountCartesianPlot } from "./cartesian-plot.js";
import { approachAtTwo, squareWindow } from "./local-limits.js";

const number = value => Number(value.toFixed(5));

export function approachLimit(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Approach the point from both sides</h3>
      <p>Move the probes closer to x = 2. Change f(2) without changing its neighbors, then switch to a jump and compare the two approaches.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="limit-mode">Behavior near x = 2</label>
      <select id="limit-mode" class="lab-select"><option value="hole">Same approach value</option><option value="jump">Different approach values</option></select>
      <label for="limit-distance">Distance from 2</label>
      <select id="limit-distance" class="lab-select"><option>1</option><option selected>0.1</option><option>0.01</option><option>0.001</option></select>
      <label for="limit-point">Value assigned at 2</label>
      <select id="limit-point" class="lab-select"><option value="missing">Undefined</option><option value="1">1</option><option value="4">4</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Open circles mark approach values at x = 2. A filled dot at x = 2 marks the assigned function value.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const mode = container.querySelector("#limit-mode");
  const distance = container.querySelector("#limit-distance");
  const pointValue = container.querySelector("#limit-point");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 4, maxY: 8, xStep: 1, yStep: 2, yLabel: "f(x)" });
  function update() {
    const h = Number(distance.value);
    const { left, right, limit } = approachAtTwo(mode.value, h);
    const [leftEnd, rightEnd] = mode.value === "hole" ? [4, 4] : [3, 5];
    plot("x", ({ line, point }) => {
      line(0, leftEnd - 2, 2, leftEnd, { width: 2 });
      line(2, rightEnd, 4, rightEnd + 2, { width: 2 });
      for (const y of new Set([leftEnd, rightEnd])) point(2, y, { radius: 6, fill: "--surface", outline: "--plot-trace" });
      point(2 - h, left, { radius: 3, fill: "--plot-comparison" });
      point(2 + h, right, { radius: 3, fill: "--good" });
      if (pointValue.value !== "missing") point(2, Number(pointValue.value), { radius: 3, fill: "--plot-labels" });
    });
    const statement = limit === null ? "The sides approach 3 and 5, so the two-sided limit does not exist." : "Both sides approach 4.";
    reading.textContent = `At x = ${number(2 - h)}, f(x) = ${number(left)}. At x = ${number(2 + h)}, f(x) = ${number(right)}. ${statement} The value at 2 is ${pointValue.value === "missing" ? "undefined" : pointValue.value}.`;
  }
  for (const control of [mode, distance, pointValue]) control.addEventListener("change", update);
  update();
}

export function exploreLimitWindow(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Fit an input window inside an output tolerance</h3>
      <p>For f(x) = x² near x = 2, pick an output tolerance ε around 4. Narrow the input radius δ until every input in the open window produces an output in the tolerance band.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="limit-epsilon">Output tolerance ε</label>
      <select id="limit-epsilon" class="lab-select"><option>0.1</option><option>0.25</option><option selected>0.5</option><option>1</option></select>
      <label for="limit-delta">Input radius δ</label>
      <select id="limit-delta" class="lab-select"><option>0.01</option><option>0.05</option><option>0.1</option><option selected>0.25</option><option>0.5</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The dashed lines show the tolerance band. The heavier colored segment shows outputs over the chosen input window.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const epsilon = container.querySelector("#limit-epsilon");
  const delta = container.querySelector("#limit-delta");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 1.5, maxX: 2.5, minY: 2, maxY: 6.5, xStep: 0.5, yStep: 1, yLabel: "f(x)" });
  function update() {
    const e = Number(epsilon.value);
    const d = Number(delta.value);
    const { bound, fits } = squareWindow(d, e);
    plot("x", ({ line, point }) => {
      const start = 1.5;
      for (let i = 0; i < 40; i++) {
        const x = start + i / 40;
        const next = start + (i + 1) / 40;
        line(x, x * x, next, next * next, { color: "--plot-labels" });
      }
      for (const y of [4 - e, 4 + e]) line(start, y, 2.5, y, { color: "--plot-comparison", dash: [4, 3] });
      for (let i = 0; i < 20; i++) {
        const x = 2 - d + (2 * d * i) / 20;
        const next = 2 - d + (2 * d * (i + 1)) / 20;
        line(x, x * x, next, next * next, { color: fits ? "--good" : "--wrong", width: 3 });
      }
      point(2, 4);
    });
    reading.textContent = `The open window is (${number(2 - d)}, ${number(2 + d)}). The least upper bound for the output error is ${number(bound)}, compared with ε = ${e}. ${fits ? "Every input in the window has error below the tolerance." : "Some inputs in the window miss the tolerance."}`;
  }
  epsilon.addEventListener("change", update);
  delta.addEventListener("change", update);
  update();
}
