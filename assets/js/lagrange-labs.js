import { mountCartesianPlot } from "./cartesian-plot.js";
import { budgetProduct, circleCandidate, optimalBudgetProduct } from "./lagrange-multipliers.js";

const show = value => Number(value.toFixed(5));

export function balanceFixedBudget(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Slide along a fixed budget</h3>
      <p>Split budget B into nonnegative amounts x and y to maximize xy. Slide x while keeping x + y = B. Compare the solid budget line with the dashed contour through your point. Find the point where the two curves touch without crossing.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="lagrange-budget">Budget B</label>
      <select id="lagrange-budget" class="lab-select"><option>4</option><option>6</option><option selected>8</option></select>
      <label for="lagrange-share">Share allocated to x <span data-share aria-hidden="true"></span></label>
      <input id="lagrange-share" type="range" min="0" max="100" step="5" value="25">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The bright dot shows your allocation. The dashed curve shows other points with the same product. The guide marks the best allocation.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const budget = container.querySelector("#lagrange-budget");
  const share = container.querySelector("#lagrange-share");
  const label = container.querySelector("[data-share]");
  const reading = container.querySelector("[data-reading]");
  const limit = 9;
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: limit, maxY: limit, xStep: 2, yStep: 2, yLabel: "Allocation y" });
  function render() {
    const total = Number(budget.value);
    const { x, y, product, alongSlope } = budgetProduct(total, total * share.valueAsNumber / 100);
    const best = optimalBudgetProduct(total);
    label.textContent = `${share.value}%`;
    plot("Allocation x", ({ line, point }) => {
      const style = { color: "--plot-comparison", dash: [5, 3], width: 2 };
      if (product > 0) {
        const left = product / limit;
        const xs = Array.from({ length: 81 }, (_, i) => left * (limit / left) ** (i / 80));
        for (let i = 1; i < xs.length; i++) line(xs[i - 1], product / xs[i - 1], xs[i], product / xs[i], style);
      } else {
        line(0, 0, limit, 0, style);
        line(0, 0, 0, limit, style);
      }
      line(0, total, total, 0, { width: 2 });
      line(best.x, 0, best.x, best.y, { color: "--good", dash: [2, 3] });
      point(x, y);
    });
    reading.textContent = `Allocation (${show(x)}, ${show(y)}), product ${show(product)}. Slope along the budget as x increases: ${show(alongSlope)}. Maximum ${show(best.product)} at (${best.x}, ${best.y}).`;
  }
  budget.addEventListener("change", render);
  share.addEventListener("input", render);
  render();
}

export function compareCircleCandidates(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare maximum, minimum, and singular cases</h3>
      <p>Inspect the linear objective x + 2y on a circle of radius r. At the tangent points the objective slope along the circle is zero. Then shrink the radius to zero and see what happens to the tangent.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="lagrange-radius">Circle radius</label>
      <select id="lagrange-radius" class="lab-select"><option>0</option><option>1</option><option selected>2</option><option>3</option></select>
      <label for="lagrange-circle-point">Point on circle</label>
      <select id="lagrange-circle-point" class="lab-select"><option value="right">Rightmost point</option><option value="top">Top point</option><option value="left">Leftmost point</option><option value="maximum">Largest objective</option><option value="minimum">Smallest objective</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The dashed line is tangent to the circle at the point. The dotted line shows the objective contour through it.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const radius = container.querySelector("#lagrange-radius");
  const choice = container.querySelector("#lagrange-circle-point");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -4, maxX: 4, minY: -4, maxY: 4, xStep: 2, yStep: 2, yLabel: "y" });
  function render() {
    const r = Number(radius.value);
    choice.disabled = r === 0;
    const { x, y, objective, tangent, alongSlope } = circleCandidate(r, choice.value);
    plot("x", ({ line, point }) => {
      if (tangent) {
        for (let i = 0; i < 80; i++) {
          const a = i * Math.PI / 40;
          const b = (i + 1) * Math.PI / 40;
          line(r * Math.cos(a), r * Math.sin(a), r * Math.cos(b), r * Math.sin(b), { width: 2 });
        }
        const [dx, dy] = tangent;
        line(x - dx, y - dy, x + dx, y + dy, { color: "--plot-comparison", dash: [5, 3], width: 2 });
        line(x - 0.9, y + 0.45, x + 0.9, y - 0.45, { color: "--good", dash: [2, 3], width: 2 });
      }
      point(x, y);
    });
    reading.textContent = tangent
      ? `Point (${show(x)}, ${show(y)}). Objective ${show(objective)}. Slope along the unit tangent ${show(alongSlope)}. Range ${show(-r * Math.sqrt(5))} to ${show(r * Math.sqrt(5))}.`
      : "The origin is the only feasible point and has objective 0. The constraint gradient is zero, so there is no regular tangent or multiplier equation there.";
  }
  radius.addEventListener("change", render);
  choice.addEventListener("change", render);
  render();
}
