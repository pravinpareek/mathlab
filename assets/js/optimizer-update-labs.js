import { mountCartesianPlot } from "./cartesian-plot.js";
import { descentTrace, quadraticLoss } from "./gradient-descent.js";
import { momentumStep, rmsPropStep } from "./optimizer-updates.js";

const start = [2, 1];
const curvature = [1, 16];
const stepSize = 0.08;
const number = value => Number(value.toFixed(5));
const loss = ([x, y]) => quadraticLoss(x, curvature[0]) + quadraticLoss(y, curvature[1]);

export function compareMomentumPaths(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Trace momentum along a narrow valley</h3>
      <p>Both methods start at (2, 1) and use step size 0.08 on (x² + 16y²)/2. Compare early and late updates. Try zero momentum, then look for progress along the shallow x direction and oscillation along the steep y direction.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="optimizer-beta">Momentum β</label>
      <select id="optimizer-beta" class="lab-select"><option>0</option><option>0.4</option><option selected>0.7</option><option>0.9</option></select>
      <label for="momentum-steps">Completed updates <span data-steps aria-hidden="true"></span></label>
      <input id="momentum-steps" type="range" min="0" max="24" step="1" value="8">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Faint ellipses are equal-loss contours. The solid path uses momentum. The dashed path uses gradient descent.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const beta = container.querySelector("#optimizer-beta");
  const steps = container.querySelector("#momentum-steps");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"),
    { minX: -2.5, maxX: 2.5, minY: -1.25, maxY: 1.25, xStep: 0.5, yStep: 0.5, yLabel: "Steep coordinate y" });
  function update() {
    const count = steps.valueAsNumber;
    const b = Number(beta.value);
    let state = start.map(value => ({ value, velocity: 0 }));
    const path = [start];
    for (let i = 0; i < count; i++) {
      state = state.map(({ value, velocity }, j) => momentumStep(value, curvature[j] * value, velocity, stepSize, b));
      path.push(state.map(item => item.value));
    }
    const [xs, ys] = start.map((value, i) => descentTrace(value, curvature[i], stepSize, count));
    container.querySelector("[data-steps]").textContent = steps.value;
    plot("Shallow coordinate x", ({ line, point }) => {
      for (const level of [0.25, 0.5, 1, 2]) {
        const r = Math.sqrt(2 * level);
        for (let i = 0; i < 60; i++) {
          const a = i * Math.PI / 30;
          const b = (i + 1) * Math.PI / 30;
          line(r * Math.cos(a), r * Math.sin(a) / 4, r * Math.cos(b), r * Math.sin(b) / 4, { color: "--plot-labels", dash: [1, 3] });
        }
      }
      for (let i = 1; i <= count; i++) {
        line(...path[i - 1], ...path[i], { width: 2 });
        line(xs[i - 1], ys[i - 1], xs[i], ys[i], { color: "--plot-comparison", dash: [4, 3], width: 2 });
      }
      point(0, 0, { fill: "--good", radius: 3 });
      point(...path.at(-1));
      point(xs.at(-1), ys.at(-1), { fill: "--plot-comparison", radius: 3 });
    });
    const last = path.at(-1);
    const plain = [xs.at(-1), ys.at(-1)];
    reading.textContent = `Update ${count}. Momentum: (${last.map(number).join(", ")}), loss ${number(loss(last))}. Gradient descent: (${plain.map(number).join(", ")}), loss ${number(loss(plain))}.`;
  }
  beta.addEventListener("change", update);
  steps.addEventListener("input", update);
  update();
}

export function inspectAdaptiveUpdate(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Inspect RMSProp’s next move on each axis</h3>
      <p>Start at (2, 1) on the same bowl. Choose how much past squared gradients count, then inspect the next update. The plain gradient step is evaluated at the same point using step size 0.08.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="adaptive-decay">Memory ρ</label>
      <select id="adaptive-decay" class="lab-select"><option>0</option><option>0.5</option><option selected>0.9</option><option>0.99</option></select>
      <label for="adaptive-steps">Completed updates <span data-steps aria-hidden="true"></span></label>
      <input id="adaptive-steps" type="range" min="0" max="16" step="1" value="0">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Compare the magnitude of the next move for x and y. The solid bars show RMSProp. The outlined bars show the plain gradient step.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const decay = container.querySelector("#adaptive-decay");
  const steps = container.querySelector("#adaptive-steps");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function update() {
    const count = steps.valueAsNumber;
    const rho = Number(decay.value);
    const advance = (value, meanSquare, i) => rmsPropStep(value, curvature[i] * value, meanSquare, stepSize, rho, 1e-6);
    let state = start.map(value => ({ value, meanSquare: 0 }));
    for (let i = 0; i < count; i++) {
      state = state.map(({ value, meanSquare }, j) => advance(value, meanSquare, j));
    }
    const gradients = state.map(({ value }, i) => curvature[i] * value);
    const next = state.map(({ value, meanSquare }, i) => advance(value, meanSquare, i));
    const plain = gradients.map(gradient => -stepSize * gradient);
    const maxY = Math.ceil(100 * Math.max(0.01, ...plain.map(Math.abs), ...next.map(item => Math.abs(item.change)))) / 100;
    const view = { maxX: 3, maxY, xStep: 1, yStep: maxY, yLabel: "Move magnitude", formatXTick: tick => ["", "x", "y", ""][tick] };
    container.querySelector("[data-steps]").textContent = steps.value;
    plot("Coordinate", ({ rectangle }) => {
      for (let i = 0; i < next.length; i++) {
        const x = i + 1;
        rectangle(x - 0.3, 0, x - 0.05, Math.abs(next[i].change), { fill: "--plot-trace", outline: "--plot-trace" });
        rectangle(x + 0.05, 0, x + 0.3, Math.abs(plain[i]), { fill: "--plot-shade" });
      }
    }, view);
    const pair = values => values.map(number).join(", ");
    reading.textContent = `Next gradient: (${pair(gradients)}). RMS denominators: (${pair(next.map(item => Math.sqrt(item.meanSquare) + 1e-6))}). RMSProp move: (${pair(next.map(item => item.change))}). Plain gradient move: (${pair(plain)}).`;
  }
  decay.addEventListener("change", update);
  steps.addEventListener("input", update);
  update();
}
