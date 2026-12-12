import { mountCartesianPlot } from "./cartesian-plot.js";
import { differenceQuotient } from "./difference-quotients.js";

const display = value => Number(value.toFixed(5));

export function moveSecant(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Move a secant toward a tangent</h3>
      <p>On f(x) = x², choose a base point a and a signed step h. Compare the secant slopes as h approaches zero, then select zero itself.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="secant-base">Base point a <span data-secant-base aria-hidden="true"></span></label>
      <input id="secant-base" type="range" min="1" max="3" step="0.5" value="2">
      <label for="secant-step">Step h</label>
      <select id="secant-step" class="lab-select"><option>-1</option><option>-0.5</option><option>-0.1</option><option>-0.01</option><option>0</option><option>0.01</option><option>0.1</option><option selected>0.5</option><option>1</option></select>
      <label for="secant-tangent"><span>Show tangent</span><input id="secant-tangent" type="checkbox" checked></label>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The secant joins the two points on the curve. The dashed tangent shows the limiting slope at a.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const base = container.querySelector("#secant-base");
  const step = container.querySelector("#secant-step");
  const tangent = container.querySelector("#secant-tangent");
  const label = container.querySelector("[data-secant-base]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 4, minY: -2, maxY: 18, xStep: 1, yStep: 4, yLabel: "f(x)" });
  const square = x => x * x;
  function update() {
    const a = base.valueAsNumber;
    const h = Number(step.value);
    const y = square(a);
    const slope = differenceQuotient(square, a, h);
    label.textContent = a;
    plot("x", ({ line, point }) => {
      for (let i = 0; i < 40; i++) line(i / 10, square(i / 10), (i + 1) / 10, square((i + 1) / 10), { width: 2 });
      if (tangent.checked) line(a - 0.7, y - 1.4 * a, a + 0.7, y + 1.4 * a, { color: "--plot-labels", dash: [5, 3], width: 2 });
      if (slope !== null) {
        line(a, y, a + h, square(a + h), { color: "--good", width: 3 });
        point(a + h, square(a + h), { fill: "--good" });
      }
      point(a, y);
    });
    const comparison = tangent.checked ? ` Tangent slope ${2 * a}.` : "";
    reading.textContent = slope === null
      ? `At h = 0 the secant quotient is undefined.${comparison}`
      : `Step ${h}. Output change ${display(square(a + h) - y)}. Secant slope ${display(slope)}.${comparison}`;
  }
  base.addEventListener("input", update);
  step.addEventListener("change", update);
  tangent.addEventListener("change", update);
  update();
}

export function testOneSidedSlopes(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare a smooth minimum with a corner</h3>
      <p>Keep the base at x = 2. Both functions are continuous there. Narrow the step and compare the slope from the left with the slope from the right.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="slope-mode">Function near 2</label>
      <select id="slope-mode" class="lab-select"><option value="corner">Absolute value |x − 2|</option><option value="smooth">Square (x − 2)²</option></select>
      <label for="slope-distance">Distance from 2</label>
      <select id="slope-distance" class="lab-select"><option>1</option><option selected>0.25</option><option>0.1</option><option>0.01</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The two short segments are secants from the same base point.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const mode = container.querySelector("#slope-mode");
  const distance = container.querySelector("#slope-distance");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 1, maxX: 3, minY: -0.25, maxY: 1.25, xStep: 0.5, yStep: 0.5, yLabel: "f(x)" });
  function update() {
    const h = Number(distance.value);
    const corner = mode.value === "corner";
    const fn = corner ? x => Math.abs(x - 2) : x => (x - 2) ** 2;
    const left = differenceQuotient(fn, 2, -h);
    const right = differenceQuotient(fn, 2, h);
    plot("x", ({ line, point }) => {
      for (let i = 0; i < 40; i++) {
        const x = 1 + i / 20;
        const next = 1 + (i + 1) / 20;
        line(x, fn(x), next, fn(next), { width: 2 });
      }
      line(2 - h, fn(2 - h), 2, 0, { color: "--plot-comparison", width: 3 });
      line(2, 0, 2 + h, fn(2 + h), { color: "--good", width: 3 });
      point(2 - h, fn(2 - h), { fill: "--plot-comparison" });
      point(2 + h, fn(2 + h), { fill: "--good" });
      point(2, 0);
    });
    const result = corner ? "The two limiting slopes disagree. There is no derivative at 2." : "The two slopes approach zero. The derivative at 2 is zero.";
    reading.textContent = `Left secant slope ${display(left)}. Right secant slope ${display(right)}. ${result}`;
  }
  mode.addEventListener("change", update);
  distance.addEventListener("change", update);
  update();
}
