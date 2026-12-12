import { mountCartesianPlot } from "./cartesian-plot.js";
import { componentSeries } from "./series-decomposition.js";
import { dailyRecords } from "./forecast-timing.js";
import { forecastMetrics } from "./naive-forecasts.js";
import { historicalExamples, matchedBaselineRows, rollingBaselineRows } from "./rolling-backtests.js";

const show = value => Number(value.toFixed(4));
const values = componentSeries().map(row => row.value);

export function inspectRollingWindow(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Rebuild the training set at a moving origin</h3>
      <p>Every historical example uses the latest total available at its own issue day. Its label is the later target total. Move the current origin and keep only examples whose labels have been released by then.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="rolling-origin">Current origin <span data-origin aria-hidden="true"></span></label>
      <input id="rolling-origin" type="range" min="6" max="12" step="1" value="8">
      <label for="rolling-window">Training window</label>
      <select id="rolling-window" class="lab-select"><option value="all">Expanding</option><option value="4">Latest 4 released labels</option><option value="2">Latest 2 released labels</option></select>
      <label for="rolling-horizon">Horizon in days</label>
      <select id="rolling-horizon" class="lab-select"><option>1</option><option selected>2</option><option>3</option></select>
      <label for="rolling-release">Reporting delay in days</label>
      <select id="rolling-release" class="lab-select"><option>0</option><option selected>1</option><option>2</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Each row runs from its issue day to its label release. The middle dot is the target day. Solid rows are used for training. Dotted rows are omitted by the window and dashed rows await labels.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const origin = container.querySelector("#rolling-origin");
  const size = container.querySelector("#rolling-window");
  const horizon = container.querySelector("#rolling-horizon");
  const delay = container.querySelector("#rolling-release");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 1, maxX: 18, minY: 0, maxY: 12, xStep: 3, yStep: 2, yLabel: "Training row's issue day" });
  function render() {
    const day = origin.valueAsNumber;
    const ahead = Number(horizon.value);
    const records = dailyRecords(values, Number(delay.value));
    const { examples, selected } = historicalExamples(records, day, ahead, size.value === "all" ? null : Number(size.value));
    const last = selected.at(-1);
    const ids = new Set(selected.map(row => row.issue));
    const waiting = examples.filter(row => !row.ready).length;
    container.querySelector("[data-origin]").textContent = origin.value;
    plot("Day", ({ line, point }) => {
      line(day, 0, day, 12, { color: "--plot-labels", dash: [4, 3] });
      for (const row of examples) {
        const style = ids.has(row.issue) ? { color: "--good" } :
          row.ready ? { color: "--plot-labels", dash: [1, 3] } : { color: "--plot-comparison", dash: [5, 3] };
        line(row.issue, row.issue, row.labelReady, row.issue, { ...style, width: 2 });
        point(row.target, row.issue, { fill: style.color, radius: 3 });
      }
    });
    const latest = last ? `Latest training row: issue ${last.issue}, feature from day ${last.featureDay}, label day ${last.target} released on day ${last.labelReady}.` : "No training rows are available yet.";
    reading.textContent = `Origin ${day} predicts day ${day + ahead}. ${selected.length} training examples, ${waiting} awaiting labels. Selected issue days: ${[...ids].join(", ") || "none"}. ${latest}`;
  }
  origin.addEventListener("input", render);
  size.addEventListener("change", render);
  horizon.addEventListener("change", render);
  delay.addEventListener("change", render);
  render();
}

export function compareMatchedBacktests(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Score both baselines on the same forecast pairs</h3>
      <p>At each origin, issue both baselines using only released data. Check how many forecasts have a matching seasonal observation. Change the horizon or evaluation period and compare errors using the pairs both baselines can forecast.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="backtest-horizon">Horizon in days</label>
      <select id="backtest-horizon" class="lab-select"><option selected>1</option><option>2</option><option>3</option><option>4</option></select>
      <label for="backtest-period">Seasonal period</label>
      <select id="backtest-period" class="lab-select"><option selected>4</option><option>7</option></select>
      <label for="backtest-range">Evaluation origins</label>
      <select id="backtest-range" class="lab-select"><option value="3">Days 3–12</option><option value="8">Days 8–12</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Each pair compares errors at the same origin and horizon. Solid bars show last value. Outlined bars show seasonal naive. Empty positions are outside the matched comparison.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const horizon = container.querySelector("#backtest-horizon");
  const period = container.querySelector("#backtest-period");
  const range = container.querySelector("#backtest-range");
  const reading = container.querySelector("[data-reading]");
  const records = dailyRecords(values, 1);
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const start = Number(range.value);
    const origins = Array.from({ length: 13 - start }, (_, i) => i + start);
    const rows = rollingBaselineRows(records, origins, Number(horizon.value), Number(period.value));
    const paired = matchedBaselineRows(rows);
    const extent = Math.max(4, Math.ceil(Math.max(...paired.flatMap(row => [Math.abs(row.last), Math.abs(row.seasonal)])) / 4) * 4);
    const view = { minX: 2, maxX: 13, minY: -extent, maxY: extent, xStep: 1, yStep: extent / 2, yLabel: "Signed error" };
    plot("Issue day", ({ line, rectangle }) => {
      line(2, 0, 13, 0, { color: "--plot-labels", dash: [3, 3] });
      for (const { origin, last, seasonal } of paired) {
        rectangle(origin - 0.35, 0, origin - 0.05, last, { fill: "--plot-trace", outline: "--plot-trace" });
        rectangle(origin + 0.05, 0, origin + 0.35, seasonal, { fill: "--plot-shade" });
      }
    }, view);
    const mae = key => show(forecastMetrics(paired.map(row => row[key])).mae);
    const results = paired.length ? `Matched MAE: last value ${mae("last")}, seasonal naive ${mae("seasonal")}. First matched target day ${paired[0].target}.` : "No shared forecasts to score.";
    reading.textContent = `${paired.length} of ${origins.length} origins matched. ${origins.length - paired.length} excluded from the comparison. ${results}`;
  }
  horizon.addEventListener("change", render);
  period.addEventListener("change", render);
  range.addEventListener("change", render);
  render();
}
