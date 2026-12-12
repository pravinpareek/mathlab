import { mountCartesianPlot } from "./cartesian-plot.js";
import { bottomUp, reconcileForecasts, topDown } from "./hierarchical-forecasts.js";

const show = value => Number(value.toFixed(3));
const report = values => values.map(show).join(", ");

export function compareReconciliationMethods(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Make one total and two regional forecasts add up</h3>
      <p>Adjust the independent forecasts, then choose what to preserve. Bottom-up keeps both regional forecasts. Top-down keeps the total and uses a 60/40 split. Equal-weight reconciliation adjusts all three forecasts.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="hierarchy-total">Independent total <span data-total aria-hidden="true"></span></label>
      <input id="hierarchy-total" type="range" min="70" max="140" step="5" value="120">
      <label for="hierarchy-first">Independent region A <span data-first aria-hidden="true"></span></label>
      <input id="hierarchy-first" type="range" min="30" max="70" step="5" value="50">
      <label for="hierarchy-second">Independent region B <span data-second aria-hidden="true"></span></label>
      <input id="hierarchy-second" type="range" min="20" max="60" step="5" value="40">
      <label for="hierarchy-method">Method</label>
      <select id="hierarchy-method" class="lab-select"><option value="bottom">Bottom-up</option><option value="top">Top-down</option><option value="equal" selected>Equal-weight reconciliation</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Solid bars are independent forecasts. Outlined bars are the coherent result. Each group shows the total or one regional forecast.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const controls = ["total", "first", "second"].map(name => container.querySelector(`#hierarchy-${name}`));
  const labels = ["total", "first", "second"].map(name => container.querySelector(`[data-${name}]`));
  const method = container.querySelector("#hierarchy-method");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 3.5, maxY: 160, xStep: 0.5, yStep: 40, yLabel: "Forecast units",
    formatXTick: tick => ["Total", "A", "B"][tick - 1] ?? "",
  });
  function render() {
    const base = controls.map(control => control.valueAsNumber);
    const [total, a, b] = base;
    const coherent = method.value === "bottom" ? bottomUp(a, b) :
      method.value === "top" ? topDown(total, 0.6) : reconcileForecasts(base, [1, 1, 1]);
    labels.forEach((label, index) => { label.textContent = base[index]; });
    plot("Level", ({ rectangle }) => {
      base.forEach((value, i) => {
        const x = i + 1;
        rectangle(x - 0.35, 0, x - 0.05, value, { fill: "--plot-trace", outline: "--plot-trace" });
        rectangle(x + 0.05, 0, x + 0.35, coherent[i], { fill: "--plot-shade" });
      });
    });
    reading.textContent = `Independent forecasts (total, A, B): ${report(base)}. Total minus region sum: ${total - a - b}. Reconciled: ${report(coherent)}. Reconciled total minus region sum: 0.`;
  }
  controls.forEach(control => control.addEventListener("input", render));
  method.addEventListener("change", render);
  render();
}

const scenarios = {
  high: { base: [120, 50, 40], actual: [100, 45, 55] },
  low: { base: [90, 60, 50], actual: [94, 54, 40] },
  coherent: { base: [100, 55, 45], actual: [102, 53, 49] },
};
const weightOptions = "<option>1</option><option>4</option><option>9</option>";

export function redistributeForecastGap(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Give different forecasts room to move</h3>
      <p>A larger variance weight makes an adjustment less costly. Change the weights to see how the same gap can be absorbed by different forecasts. Then compare with the later outcomes.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="reconcile-case">Independent forecasts</label>
      <select id="reconcile-case" class="lab-select"><option value="high">Total above region sum</option><option value="low">Total below region sum</option><option value="coherent">Already coherent</option></select>
      <label for="reconcile-total">Total variance weight</label>
      <select id="reconcile-total" class="lab-select">${weightOptions}</select>
      <label for="reconcile-first">Region A variance weight</label>
      <select id="reconcile-first" class="lab-select">${weightOptions}</select>
      <label for="reconcile-second">Region B variance weight</label>
      <select id="reconcile-second" class="lab-select">${weightOptions}</select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Bars show the change applied to each independent forecast. Positive adjustments raise that forecast and negative adjustments lower it.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const scenario = container.querySelector("#reconcile-case");
  const weights = ["total", "first", "second"].map(name => container.querySelector(`#reconcile-${name}`));
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 3.5, minY: -30, maxY: 30, xStep: 0.5, yStep: 10, yLabel: "Adjustment",
    formatXTick: tick => ["Total", "A", "B"][tick - 1] ?? "",
  });
  function render() {
    const { base, actual } = scenarios[scenario.value];
    const adjusted = reconcileForecasts(base, weights.map(select => Number(select.value)));
    const change = adjusted.map((value, i) => value - base[i]);
    const mae = forecasts => forecasts.reduce((sum, value, i) => sum + Math.abs(value - actual[i]), 0) / forecasts.length;
    plot("Level", ({ line, rectangle }) => {
      line(0.5, 0, 3.5, 0, { color: "--plot-labels", dash: [3, 3] });
      change.forEach((value, i) => {
        if (value !== 0) rectangle(i + 0.72, 0, i + 1.28, value);
      });
    });
    reading.textContent = `Independent: ${report(base)}. Adjustments: ${report(change)}. Reconciled: ${report(adjusted)}. Later actuals: ${report(actual)}. MAE across the three series: independent ${show(mae(base))}, reconciled ${show(mae(adjusted))}.`;
  }
  scenario.addEventListener("change", render);
  weights.forEach(select => select.addEventListener("change", render));
  render();
}
