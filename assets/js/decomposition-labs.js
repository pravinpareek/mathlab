import { mountCartesianPlot } from "./cartesian-plot.js";
import { componentSeries, estimateSeasonality } from "./series-decomposition.js";

const show = value => Number(value.toFixed(4));
const modes = {
  observed: { value: row => row.value, label: "Observed total", minY: 12, maxY: 60, yStep: 12 },
  detrended: { value: row => row.value - row.trend, label: "After removing trend", minY: -6, maxY: 6, yStep: 3 },
  residual: { value: row => row.residual, label: "After removing both", minY: -6, maxY: 6, yStep: 3 },
};

export function exploreSeriesComponents(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Remove the trend and the repeating pattern</h3>
      <p>Each observed value combines a trend, a repeating four-day pattern, and a residual. Change the trend slope, then subtract the known components one at a time.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="component-slope">Trend increase per day</label>
      <select id="component-slope" class="lab-select"><option>0</option><option selected>1</option><option>2</option></select>
      <label for="component-mode">Show</label>
      <select id="component-mode" class="lab-select"><option value="observed">Observed series</option><option value="detrended">After removing trend</option><option value="residual">After removing trend and seasonality</option></select>
      <label for="component-day">Inspect day <span data-day aria-hidden="true"></span></label>
      <input id="component-day" type="range" min="1" max="16" step="1" value="3">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line is the selected view. In the observed view, the dashed line is the trend. In the other views it marks zero.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const slope = container.querySelector("#component-slope");
  const view = container.querySelector("#component-mode");
  const day = container.querySelector("#component-day");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const data = componentSeries(Number(slope.value));
    const selected = data[day.valueAsNumber - 1];
    const { value, label, ...range } = modes[view.value];
    const lineStyle = { color: "--plot-comparison", dash: [5, 3], width: 2 };
    container.querySelector("[data-day]").textContent = day.value;
    plot("Day", ({ line, point }) => {
      if (view.value === "observed") line(1, data[0].trend, 16, data.at(-1).trend, lineStyle);
      else line(1, 0, 16, 0, lineStyle);
      for (let i = 1; i < data.length; i++) line(i, value(data[i - 1]), i + 1, value(data[i]), { width: 2 });
      point(selected.day, value(selected), { fill: "--good" });
    }, { minX: 1, maxX: 16, xStep: 3, yLabel: label, ...range });
    reading.textContent = `Day ${selected.day}: observed ${selected.value}, trend ${selected.trend}, season ${selected.season}, residual ${selected.residual}. The selected view shows ${value(selected)}.`;
  }
  slope.addEventListener("change", render);
  view.addEventListener("change", render);
  day.addEventListener("input", render);
  render();
}

export function estimateRepeatingPattern(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Estimate a pattern and test it on later days</h3>
      <p>Estimate phase averages on days 1–12. Try a three- or four-day cycle and compare estimating from raw totals with estimating after removing the known trend. Then add the trend back and evaluate days 13–16.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="pattern-period">Proposed cycle length</label>
      <select id="pattern-period" class="lab-select"><option>3</option><option selected>4</option></select>
      <label for="pattern-input">Inputs for phase averages</label>
      <select id="pattern-input" class="lab-select"><option value="raw">Raw totals</option><option value="detrended" selected>Detrended totals</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The bars show centered phase offsets learned on days 1–12. Bars above zero raise the forecast and bars below zero lower it.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const period = container.querySelector("#pattern-period");
  const method = container.querySelector("#pattern-input");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  const records = componentSeries(1);
  function render() {
    const count = Number(period.value);
    const { offsets, holdout } = estimateSeasonality(records, 12, count, method.value === "detrended");
    const error = holdout.reduce((total, row) => total + Math.abs(row.actual - row.estimate), 0) / holdout.length;
    plot("Position in cycle", ({ line, rectangle }) => {
      line(0, 0, count + 1, 0, { color: "--plot-labels", dash: [4, 3] });
      offsets.forEach((offset, i) => rectangle(i + 0.7, 0, i + 1.3, offset, { fill: "--plot-shade" }));
    }, { maxX: count + 1, minY: -6, maxY: 6, xStep: 1, yStep: 3, yLabel: "Phase offset",
      formatXTick: tick => tick === 0 || tick === count + 1 ? "" : tick });
    reading.textContent = `Offsets by phase: ${offsets.map(show).join(", ")}. Day 13 estimate ${show(holdout[0].estimate)}, actual ${holdout[0].actual}. Mean absolute error on days 13–16: ${show(error)}.`;
  }
  period.addEventListener("change", render);
  method.addEventListener("change", render);
  render();
}
