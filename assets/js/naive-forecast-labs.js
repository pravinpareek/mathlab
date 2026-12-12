import { mountCartesianPlot } from "./cartesian-plot.js";
import { componentSeries } from "./series-decomposition.js";
import { asOfHistory, dailyRecords } from "./forecast-timing.js";
import { forecastMetrics, naiveSource } from "./naive-forecasts.js";

const show = value => Number(value.toFixed(4));

export function compareNaiveForecasts(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare the latest value with the latest seasonal match</h3>
      <p>Forecast daily orders in a series with a four-day cycle. Reports arrive one day late. Change the origin or horizon and check which released observation each baseline copies. The outcome is revealed for scoring after the target report arrives.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="naive-origin">Origin day <span data-origin aria-hidden="true"></span></label>
      <input id="naive-origin" type="range" min="2" max="10" step="1" value="8">
      <label for="naive-horizon">Horizon in days</label>
      <select id="naive-horizon" class="lab-select"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>6</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line shows released observations. Dotted and dashed lines carry the two copied values to the target. The hollow marker shows the eventual outcome.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const origin = container.querySelector("#naive-origin");
  const horizon = container.querySelector("#naive-horizon");
  const reading = container.querySelector("[data-reading]");
  const records = dailyRecords(componentSeries(1).map(row => row.value), 1);
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 1, maxX: 16, minY: 16, maxY: 44, xStep: 3, yStep: 7, yLabel: "Daily orders" });
  function render() {
    const day = origin.valueAsNumber;
    const target = day + Number(horizon.value);
    const history = asOfHistory(records, day);
    const actual = records[target - 1].value;
    const latest = naiveSource(history, target);
    const samePhase = naiveSource(history, target, 4);
    container.querySelector("[data-origin]").textContent = origin.value;
    plot("Day", ({ line, point }) => {
      line(day, 16, day, 44, { color: "--plot-labels", dash: [2, 3] });
      history.forEach((row, i) => {
        if (i) line(history[i - 1].day, history[i - 1].value, row.day, row.value, { width: 2 });
        point(row.day, row.value, { radius: 3 });
      });
      line(latest.day, latest.value, target, latest.value, { color: "--good", dash: [1, 3], width: 2 });
      if (samePhase) line(samePhase.day, samePhase.value, target, samePhase.value, { color: "--plot-comparison", dash: [5, 3], width: 2 });
      point(target, actual, { fill: "--plot-shade", outline: "--plot-labels" });
    });
    const details = source => `day ${source.day} → ${source.value}, signed error ${actual - source.value}`;
    reading.textContent = `Target day ${target}, actual ${actual}. Latest value: ${details(latest)}. Seasonal value: ${samePhase ? details(samePhase) : "no released observation in the target phase"}.`;
  }
  origin.addEventListener("input", render);
  horizon.addEventListener("change", render);
  render();
}

export function compareForecastLosses(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Make an error metric change the winner</h3>
      <p>On the same four targets, forecast A is always two units too low. Forecast B is exact three times and misses once. Change that miss and compare the errors under different losses.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="error-magnitude">Forecast B's fourth signed error <span data-error aria-hidden="true"></span></label>
      <input id="error-magnitude" type="range" min="-10" max="10" step="1" value="6">
      <label for="error-criterion">Compare by</label>
      <select id="error-criterion" class="lab-select"><option value="mae">Mean absolute error</option><option value="rmse">Root mean squared error</option><option value="cost">Mean cost (under × 3, over × 1)</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Solid bars are forecast A and outlined bars are forecast B. Positive errors indicate underprediction.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const magnitude = container.querySelector("#error-magnitude");
  const metric = container.querySelector("#error-criterion");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 0.5, maxX: 4.5, minY: -10, maxY: 10, xStep: 0.5, yStep: 5, yLabel: "Signed error", formatXTick: value => Number.isInteger(value) ? value : "" });
  const a = [2, 2, 2, 2];
  const am = forecastMetrics(a, 3, 1);
  function render() {
    const b = [0, 0, 0, magnitude.valueAsNumber];
    const bm = forecastMetrics(b, 3, 1);
    container.querySelector("[data-error]").textContent = magnitude.value;
    plot("Target", ({ line, rectangle }) => {
      line(0.5, 0, 4.5, 0, { color: "--plot-labels", dash: [2, 3] });
      for (let i = 0; i < 4; i++) {
        const x = i + 1;
        rectangle(x - 0.35, 0, x - 0.05, a[i], { fill: "--plot-trace", outline: "--plot-trace" });
        rectangle(x + 0.05, 0, x + 0.35, b[i], { fill: "--plot-shade" });
      }
    });
    const key = metric.value;
    const difference = am[key] - bm[key];
    const result = Math.abs(difference) < 1e-10 ? "Tie" : `Forecast ${difference < 0 ? "A" : "B"} is lower`;
    const names = { mae: "MAE", rmse: "RMSE", cost: "mean cost" };
    reading.textContent = `${result} by ${names[key]}. A: MAE ${show(am.mae)}, RMSE ${show(am.rmse)}, mean cost ${show(am.cost)}. B: MAE ${show(bm.mae)}, RMSE ${show(bm.rmse)}, mean cost ${show(bm.cost)}.`;
  }
  magnitude.addEventListener("input", render);
  metric.addEventListener("change", render);
  render();
}
