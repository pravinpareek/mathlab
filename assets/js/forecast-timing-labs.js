import { mountCartesianPlot } from "./cartesian-plot.js";
import { asOfHistory, compareTimingFeatures, dailyRecords, timingValues } from "./forecast-timing.js";

const show = value => Number(value.toFixed(4));
const axes = { minX: 1, maxX: 12, minY: 8, maxY: 22, xStep: 2, yStep: 4, yLabel: "Daily orders" };

export function inspectForecastCutoff(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Replay the data available at a cutoff</h3>
      <p>Pick the day a forecast is issued and how far ahead it predicts. Change the reporting delay and see why even a past day's total can be unavailable.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="timing-origin">Origin day <span data-origin aria-hidden="true"></span></label>
      <input id="timing-origin" type="range" min="3" max="9" step="1" value="5">
      <label for="timing-horizon">Horizon in days</label>
      <select id="timing-horizon" class="lab-select"><option>1</option><option selected>2</option><option>3</option></select>
      <label for="timing-delay">Reporting delay in days</label>
      <select id="timing-delay" class="lab-select"><option>0</option><option selected>1</option><option>2</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid trace shows released totals. Hollow markers on the baseline mark completed days whose totals are still hidden. The dashed guides mark the origin and target.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const origin = container.querySelector("#timing-origin");
  const horizon = container.querySelector("#timing-horizon");
  const delay = container.querySelector("#timing-delay");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), axes);
  function render() {
    const day = origin.valueAsNumber;
    const lag = Number(delay.value);
    const ahead = Number(horizon.value);
    const target = day + ahead;
    const records = dailyRecords(timingValues, lag);
    const history = asOfHistory(records, day);
    const pending = records.filter(record => record.day <= day && record.released > day);
    container.querySelector("[data-origin]").textContent = origin.value;
    plot("Day", ({ line, point }) => {
      line(day, axes.minY, day, axes.maxY, { color: "--plot-comparison", dash: [4, 3], width: 2 });
      line(target, axes.minY, target, axes.maxY, { color: "--good", dash: [2, 3], width: 2 });
      history.forEach(({ day, value }, i) => {
        if (i) line(history[i - 1].day, history[i - 1].value, day, value, { width: 2 });
        point(day, value, { radius: 3 });
      });
      for (const record of pending) {
        point(record.day, axes.minY + 0.3, { fill: "--plot-shade", outline: "--plot-labels", radius: 4 });
      }
    });
    const latest = history.at(-1);
    const hidden = pending.length ? `Awaiting reports for day${pending.length === 1 ? "" : "s"} ${pending.map(row => row.day).join(", ")}.` : "No completed days are awaiting reports.";
    reading.textContent = `Origin day ${day}. Target day ${target}, total released on day ${target + lag}. Latest available: ${latest.value} orders from day ${latest.day}. ${hidden}`;
  }
  origin.addEventListener("input", render);
  horizon.addEventListener("change", render);
  delay.addEventListener("change", render);
  render();
}

export function exposeForecastLeakage(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Catch a hindsight advantage</h3>
      <p>Compare two three-day averages on the same five forecast origins. Reports arrive one day after each order total. The trailing average uses the latest released values. The hindsight average is centered on the target day, so it uses information a forecaster could not see.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="leakage-horizon">Horizon in days</label>
      <select id="leakage-horizon" class="lab-select"><option selected>1</option><option>2</option><option>3</option></select>
      <label for="leakage-origin">Inspect origin <span data-origin aria-hidden="true"></span></label>
      <input id="leakage-origin" type="range" min="4" max="8" step="1" value="5">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid trace is the actual total. The dotted trace uses available values. The dashed trace uses hindsight. Every point is plotted on its target day.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const field = container.querySelector("#leakage-origin");
  const horizon = container.querySelector("#leakage-horizon");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { ...axes, minX: 4, xStep: 1 });
  function render() {
    const day = field.valueAsNumber;
    const samples = compareTimingFeatures(timingValues, 1, Number(horizon.value), [4, 5, 6, 7, 8]);
    const chosen = samples.find(row => row.origin === day);
    const meanError = kind => samples.reduce((sum, row) => sum + Math.abs(row.actual - row[kind]), 0) / samples.length;
    container.querySelector("[data-origin]").textContent = field.value;
    plot("Target day", ({ line, point }) => {
      line(chosen.target, axes.minY, chosen.target, axes.maxY, { color: "--plot-labels", dash: [2, 3] });
      const styles = [
        ["actual", "--plot-trace", []],
        ["trailing", "--good", [1, 3]],
        ["centered", "--plot-comparison", [5, 3]],
      ];
      for (const [key, color, dash] of styles) {
        for (let i = 1; i < samples.length; i++) {
          const a = samples[i - 1];
          const b = samples[i];
          line(a.target, a[key], b.target, b[key], { color, dash, width: 2 });
        }
        point(chosen.target, chosen[key], { fill: color, radius: 3 });
      }
    });
    reading.textContent = `Origin ${day} targets day ${chosen.target}, actual ${chosen.actual}. As-of average ${show(chosen.trailing)} uses days ${chosen.trailingDays.join(", ")}. Hindsight average ${show(chosen.centered)} uses days ${chosen.centeredDays.join(", ")}, ready only on day ${chosen.centeredReady}. Mean absolute errors over five targets: as-of ${show(meanError("trailing"))}; hindsight ${show(meanError("centered"))} (leaked).`;
  }
  field.addEventListener("input", render);
  horizon.addEventListener("change", render);
  render();
}
