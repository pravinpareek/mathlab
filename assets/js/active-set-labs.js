import { mountCartesianPlot } from "./cartesian-plot.js";
import { budgetProjection, capProjection } from "./active-sets.js";
import { quadraticLoss } from "./gradient-descent.js";

const show = value => Number(value.toFixed(5));

export function exploreUpperCap(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Move a cap across the unconstrained target</h3>
      <p>Minimize (x − 3)²/2 with a cap x ≤ c. Move c from below 3 to above 3. Find the cap where the optimum first touches the boundary with zero multiplier.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="active-cap">Upper cap c <span data-active-cap aria-hidden="true"></span></label>
      <input id="active-cap" type="range" min="-1" max="5" step="0.5" value="2">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The shaded region is feasible. The bright dot marks its lowest objective. The dashed line marks the cap.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const field = container.querySelector("#active-cap");
  const label = container.querySelector("[data-active-cap]");
  const reading = container.querySelector("[data-reading]");
  const left = -2;
  const right = 6;
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: left, maxX: right, maxY: 14, xStep: 1, yStep: 4, yLabel: "Objective" });
  function render() {
    const cap = field.valueAsNumber;
    const record = capProjection(3, cap);
    label.textContent = field.value;
    const loss = x => quadraticLoss(x - 3, 1);
    plot("Decision x", ({ line, point, rectangle }) => {
      rectangle(left, 0, cap, 14, { outline: "--plot-shade" });
      line(cap, 0, cap, 14, { color: "--plot-comparison", dash: [4, 3] });
      for (let i = 0; i < 64; i++) {
        const a = left + i / 8;
        const b = a + 1 / 8;
        line(a, loss(a), b, loss(b), { width: 2 });
      }
      point(record.x, loss(record.x), { fill: "--good" });
    });
    reading.textContent = `Optimum x = ${record.x}, loss ${loss(record.x)}. Slack ${record.slack}, multiplier ${record.multiplier}. The cap is ${record.slack === 0 ? "active" : "inactive"}.`;
  }
  field.addEventListener("input", render);
  render();
}

const targets = { balanced: [4, 3], one: [6, 1], negative: [4, -1], origin: [-2, -1] };

export function exploreBudgetActiveSet(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Find the closest feasible allocation</h3>
      <p>Choose a target (a, b). The optimum is the closest point with x ≥ 0, y ≥ 0 and x + y ≤ B. Move the budget so the solution changes from a corner to an edge or into the interior.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="active-target">Unconstrained target</label>
      <select id="active-target" class="lab-select"><option value="balanced">(4, 3)</option><option value="one">(6, 1)</option><option value="negative">(4, −1)</option><option value="origin">(−2, −1)</option></select>
      <label for="active-budget">Budget B <span data-active-budget aria-hidden="true"></span></label>
      <input id="active-budget" type="range" min="1" max="8" step="1" value="5">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The shaded triangle is feasible. The cross marks the target and the solid dot shows the nearest feasible point.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const target = container.querySelector("#active-target");
  const budget = container.querySelector("#active-budget");
  const label = container.querySelector("[data-active-budget]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -3, maxX: 9, minY: -2, maxY: 9, xStep: 2, yStep: 2, yLabel: "Allocation y" });
  function render() {
    const [a, b] = targets[target.value];
    const cap = budget.valueAsNumber;
    const { x, y, loss, slack, multipliers } = budgetProjection(a, b, cap);
    const active = [];
    if (Math.abs(slack) < 1e-9) active.push("budget");
    if (x === 0) active.push("x floor");
    if (y === 0) active.push("y floor");
    label.textContent = budget.value;
    plot("Allocation x", ({ line, point, shadeToBaseline }) => {
      shadeToBaseline([[0, cap], [cap, 0]], { baseline: 0 });
      line(0, 0, 0, cap, { color: "--plot-comparison", width: 2 });
      line(0, cap, cap, 0, { color: "--plot-comparison", width: 2 });
      line(cap, 0, 0, 0, { color: "--plot-comparison", width: 2 });
      line(a, b, x, y, { color: "--plot-labels", dash: [4, 3] });
      line(a - 0.14, b - 0.14, a + 0.14, b + 0.14, { width: 2 });
      line(a - 0.14, b + 0.14, a + 0.14, b - 0.14, { width: 2 });
      point(x, y, { fill: "--good" });
    });
    reading.textContent = `Optimum (${show(x)}, ${show(y)}), loss ${show(loss)}. Active: ${active.join(", ") || "none"}. Multipliers: budget ${show(multipliers.cap)}, x floor ${show(multipliers.xFloor)}, y floor ${show(multipliers.yFloor)}.`;
  }
  target.addEventListener("change", render);
  budget.addEventListener("input", render);
  render();
}
