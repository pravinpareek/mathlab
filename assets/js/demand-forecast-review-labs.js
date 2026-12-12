import { mountCartesianPlot } from "./cartesian-plot.js";
import { demandForecastReview, reviewCapacityCases, reviewDemandSeries } from "./demand-forecast-review.js";

const show = value => Number(value.toFixed(3));
const data = reviewDemandSeries();
const reports = Object.fromEntries(["last", "seasonal", "promotion"].map(method => [method, demandForecastReview(data, method)]));

export function inspectDemandBacktest(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Review the same holdout targets for three methods</h3>
      <p>Compare a last-value baseline, a seasonal-naive baseline, and a seasonal forecast with a scheduled-promotion adjustment. Every method issues a two-day-ahead forecast. The interval radius is chosen from earlier total errors and held fixed on these test dates.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="review-method">Forecast method</label>
      <select id="review-method" class="lab-select"><option value="last">Last released value</option><option value="seasonal">Seasonal naive</option><option value="promotion" selected>Seasonal with promotion</option></select>
      <label for="review-level">Plot series</label>
      <select id="review-level" class="lab-select"><option value="0">Total</option><option value="1">Region A</option><option value="2">Region B</option></select>
      <label for="review-day">Test target <span data-day aria-hidden="true"></span></label>
      <input id="review-day" type="range" min="36" max="49" step="1" value="37">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line shows actuals. The dashed line shows issued forecasts. On the total view, the shaded band is the calibrated prediction interval.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const method = container.querySelector("#review-method");
  const level = container.querySelector("#review-level");
  const day = container.querySelector("#review-day");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const report = reports[method.value];
    const series = Number(level.value);
    const target = day.valueAsNumber;
    const chosen = report.test.find(row => row.day === target);
    const radius = series === 0 ? report.radius : 0;
    const highs = report.test.flatMap(row => [row.actual[series], row.forecast[series] + radius]);
    const lows = report.test.flatMap(row => [row.actual[series], row.forecast[series] - radius]);
    const maxY = Math.ceil((Math.max(...highs) + 1) / 10) * 10;
    const minY = Math.floor((Math.min(...lows) - 1) / 10) * 10;
    container.querySelector("[data-day]").textContent = day.value;
    plot("Test target day", ({ line, point, shadeToBaseline }) => {
      if (radius > 0) {
        const upper = report.test.map(row => [row.day, row.forecast[0] + radius]);
        const lower = report.test.map(row => [row.day, row.forecast[0] - radius]).reverse();
        shadeToBaseline([...upper, ...lower], { baseline: lower.at(-1)[1] });
      }
      for (let i = 1; i < report.test.length; i++) {
        const a = report.test[i - 1];
        const b = report.test[i];
        line(a.day, a.actual[series], b.day, b.actual[series], { width: 2 });
        line(a.day, a.forecast[series], b.day, b.forecast[series], { color: "--plot-comparison", dash: [4, 3], width: 2 });
      }
      point(target, chosen.actual[series]);
      point(target, chosen.forecast[series], { fill: "--plot-comparison", radius: 3 });
    }, { minX: 36, maxX: 49, minY, maxY, xStep: 3, yStep: (maxY - minY) / 2, yLabel: "Demand units" });
    const { covered, meanWidth } = report.interval;
    const interval = series === 0 ? `Total interval coverage ${covered}/14, mean width ${show(meanWidth)}.` : "Total interval coverage is reported in the total view.";
    reading.textContent = `Day ${target} (${chosen.promotion ? "promotion" : "no promotion"}): forecast ${show(chosen.forecast[series])}, actual ${chosen.actual[series]}. Holdout MAE ${show(report.scores[series].mae)}, signed bias ${show(report.scores[series].meanError)}. ${interval}`;
  }
  method.addEventListener("change", render);
  level.addEventListener("change", render);
  day.addEventListener("input", render);
  render();
}

export function stressDemandCapacity(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Test capacity against the issued demand forecast</h3>
      <p>Use the frozen promotion-adjusted forecast for a selected target. Plan against the point forecast, its calibrated upper endpoint, or a stress that adds 12 demand units to that endpoint while removing eight units of available capacity.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="demand-stress-day">Test target <span data-day aria-hidden="true"></span></label>
      <input id="demand-stress-day" type="range" min="36" max="49" step="1" value="37">
      <label for="demand-capacity">Planned capacity <span data-capacity aria-hidden="true"></span></label>
      <input id="demand-capacity" type="range" min="80" max="160" step="5" value="120">
      <label for="demand-stress-case">Inspect scenario</label>
      <select id="demand-stress-case" class="lab-select"><option value="0">Point forecast</option><option value="1">Upper endpoint</option><option value="2">Combined stress</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Solid bars show available capacity. Outlined bars show required demand in each case. The highlighted group matches the selected scenario.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const day = container.querySelector("#demand-stress-day");
  const capacity = container.querySelector("#demand-capacity");
  const scenario = container.querySelector("#demand-stress-case");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 3.5, maxY: 180, xStep: 0.5, yStep: 45, yLabel: "Units",
    formatXTick: tick => ["Point", "Upper", "Stress"][tick - 1] ?? "",
  });
  function render() {
    const target = day.valueAsNumber;
    const plan = capacity.valueAsNumber;
    const chosen = reports.promotion.test.find(row => row.day === target);
    const cases = reviewCapacityCases(chosen.forecast[0], reports.promotion.radius, plan);
    const selected = Number(scenario.value);
    const { demand, available } = cases[selected];
    const headroom = available - demand;
    const minimum = Math.min(...cases.map(row => row.available - row.demand));
    container.querySelector("[data-day]").textContent = day.value;
    container.querySelector("[data-capacity]").textContent = capacity.value;
    plot("Scenario", ({ rectangle }) => {
      rectangle(selected + 0.55, 0, selected + 1.45, 180, { fill: "--plot-shade", outline: "--plot-labels" });
      cases.forEach((row, i) => {
        const x = i + 1;
        rectangle(x - 0.35, 0, x - 0.05, row.available, { fill: "--plot-trace", outline: "--plot-trace" });
        rectangle(x + 0.05, 0, x + 0.35, row.demand);
      });
    });
    const selectedResult = headroom < 0 ? "Selected scenario falls short." : "Selected scenario fits.";
    reading.textContent = `Day ${target} (${chosen.promotion ? "promotion" : "no promotion"}). Available capacity ${available}, assumed demand ${show(demand)}, headroom ${show(headroom)}. ${selectedResult} Worst tested headroom ${show(minimum)}.`;
  }
  day.addEventListener("input", render);
  capacity.addEventListener("input", render);
  scenario.addEventListener("change", render);
  render();
}
