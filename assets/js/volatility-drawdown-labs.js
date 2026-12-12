import { mountCartesianPlot } from "./cartesian-plot.js";
import { distributionMoments } from "./distribution-moments.js";
import { eventMass } from "./probability.js";
import { drawdownPath, sampleVolatility, twoSidedReturns } from "./volatility-drawdowns.js";

const show = value => Number(value.toFixed(4));
const percent = value => `${show(value * 100)}%`;
const sequences = {
  alternating: [0.2, -0.2, 0.1, -0.1, 0.05, -0.05],
  gains: [0.2, 0.1, 0.05, -0.2, -0.1, -0.05],
  losses: [-0.2, -0.1, -0.05, 0.2, 0.1, 0.05],
};

export function compareDrawdownPaths(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Reorder the same returns</h3>
      <p>Every path starts at 100 and uses +20%, −20%, +10%, −10%, +5%, and −5% once each. Compare the terminal value and volatility, then inspect how the peak and drawdown depend on the order.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="drawdown-order">Return order</label>
      <select id="drawdown-order" class="lab-select"><option value="alternating">Alternate gains and losses</option><option value="gains">Group gains first</option><option value="losses">Group losses first</option></select>
      <label for="drawdown-step">Inspect step <span data-step aria-hidden="true"></span></label>
      <input id="drawdown-step" type="range" min="0" max="6" step="1" value="6">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line is the level and the dashed line is its running peak. The gap at the selected step becomes the drawdown when measured relative to that peak.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const order = container.querySelector("#drawdown-order");
  const step = container.querySelector("#drawdown-step");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 6, minY: 60, maxY: 150, xStep: 1, yStep: 15, yLabel: "Index level" });
  function render() {
    const returns = sequences[order.value];
    const path = drawdownPath(100, returns);
    const index = step.valueAsNumber;
    const current = path[index];
    container.querySelector("[data-step]").textContent = step.value;
    plot("Step", ({ line, point }) => {
      for (let i = 1; i < path.length; i++) {
        line(i - 1, path[i - 1].value, i, path[i].value, { width: 2 });
        line(i - 1, path[i - 1].peak, i, path[i].peak, { color: "--plot-comparison", dash: [5, 3], width: 2 });
      }
      line(index, current.value, index, current.peak, { color: "--good", dash: [2, 3], width: 2 });
      point(index, current.value, { fill: "--good" });
    });
    const largest = Math.max(...path.map(row => row.drawdown));
    reading.textContent = `Step ${index}: value ${show(current.value)}, peak ${show(current.peak)}, drawdown ${percent(current.drawdown)}. Terminal value ${show(path.at(-1).value)}. Volatility ${percent(sampleVolatility(returns))}. Full-path maximum drawdown ${percent(largest)}.`;
  }
  order.addEventListener("change", render);
  step.addEventListener("input", render);
  render();
}

export function compareSameVolatilityTails(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Change tail risk while keeping volatility fixed</h3>
      <p>Both models have zero mean and volatility 10%. The balanced model gains or loses 10% with equal probability. In the other model, make losses less frequent and watch how the loss size changes to keep the same standard deviation.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="tail-downside">Probability of the negative outcome</label>
      <select id="tail-downside" class="lab-select"><option value="0.05">5%</option><option value="0.1" selected>10%</option><option value="0.2">20%</option><option value="0.5">50%</option></select>
      <label for="tail-loss-limit">Loss threshold <span data-limit aria-hidden="true"></span></label>
      <input id="tail-loss-limit" type="range" min="0" max="45" step="5" value="20">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Solid stems show the selected model and dashed stems show the balanced model. The shaded region counts returns at or below the negative loss threshold.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const chance = container.querySelector("#tail-downside");
  const threshold = container.querySelector("#tail-loss-limit");
  const reading = container.querySelector("[data-reading]");
  const balanced = twoSidedReturns(0.5, 0.1);
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -50, maxX: 15, maxY: 1, xStep: 10, yStep: 0.25, yLabel: "Probability" });
  function render() {
    const limit = threshold.valueAsNumber;
    const selected = twoSidedReturns(Number(chance.value), 0.1);
    const include = value => value <= -limit / 100;
    const sd = distributionMoments(selected).standardDeviation;
    container.querySelector("[data-limit]").textContent = `${limit}%`;
    plot("Return (%)", ({ line, point, rectangle }) => {
      rectangle(-50, 0, -limit, 1, { outline: "--plot-shade" });
      for (const { value, weight } of balanced) {
        line(100 * value, 0, 100 * value, weight, { color: "--plot-comparison", dash: [4, 3], width: 2 });
      }
      for (const { value, weight } of selected) {
        line(100 * value, 0, 100 * value, weight, { width: 2 });
        point(100 * value, weight);
      }
    });
    reading.textContent = `Selected returns ${percent(selected[0].value)} and ${percent(selected[1].value)}. Volatility ${percent(sd)}. Probability of loss at least ${limit}%: selected ${percent(eventMass(selected, include).probability)}, balanced ${percent(eventMass(balanced, include).probability)}.`;
  }
  chance.addEventListener("change", render);
  threshold.addEventListener("input", render);
  render();
}
