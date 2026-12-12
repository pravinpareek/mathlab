import { mountCartesianPlot } from "./cartesian-plot.js";
import { calibrateLocation, monitoringRecords, monitorSnapshot } from "./forecast-monitoring.js";
import { forecastMetrics } from "./naive-forecasts.js";

const show = value => Number(value.toFixed(4));

export function replayDelayedMetrics(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Replay a forecast monitor with delayed actuals</h3>
      <p>A demand shift begins on target day 13. Move the monitoring clock with the reporting delay set to zero or several days. The example alert uses the latest six available errors at one horizon and needs at least four outcomes.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="monitor-clock">As-of day <span data-clock aria-hidden="true"></span></label>
      <input id="monitor-clock" type="range" min="3" max="25" step="1" value="17">
      <label for="monitor-horizon">Forecast horizon</label>
      <select id="monitor-horizon" class="lab-select"><option value="1">1 day</option><option value="3">3 days</option></select>
      <label for="monitor-delay">Outcome reporting delay</label>
      <select id="monitor-delay" class="lab-select"><option value="0">0 days</option><option value="2" selected>2 days</option><option value="4">4 days</option></select>
      <label for="monitor-limit">Alert if MAE exceeds</label>
      <select id="monitor-limit" class="lab-select"><option>4</option><option selected>6</option><option>8</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Bars show released signed errors by target day. Filled bars contribute to the current window. Hollow dots mark issued forecasts whose outcomes are pending.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const clock = container.querySelector("#monitor-clock");
  const horizon = container.querySelector("#monitor-horizon");
  const delay = container.querySelector("#monitor-delay");
  const threshold = container.querySelector("#monitor-limit");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 1, maxX: 26, minY: -5, maxY: 17, xStep: 4, yStep: 5, yLabel: "Actual minus forecast" });
  function render() {
    const day = clock.valueAsNumber;
    const records = monitoringRecords(Number(horizon.value), Number(delay.value));
    const { scored, pending, recent, metrics } = monitorSnapshot(records, day);
    const currentDays = new Set(recent.map(row => row.day));
    container.querySelector("[data-clock]").textContent = clock.value;
    plot("Target day", ({ line, point, rectangle }) => {
      line(day, -5, day, 17, { color: "--plot-labels", dash: [3, 3] });
      for (const row of scored) {
        const fill = currentDays.has(row.day) ? "--plot-trace" : "--plot-shade";
        rectangle(row.day - 0.33, 0, row.day + 0.33, row.actual - row.point, { fill });
      }
      for (const row of pending) point(row.day, 0, { fill: "--plot-shade", outline: "--plot-comparison", radius: 3 });
    });
    const result = metrics
      ? `MAE ${show(metrics.mae)}, mean signed error ${show(metrics.meanError)}. ${metrics.mae > Number(threshold.value) ? "Alert triggered" : "Below or at alert threshold"}.`
      : "Waiting for at least four released outcomes before scoring the window.";
    reading.textContent = `Day ${day}: ${scored.length} released, ${pending.length} pending, ${recent.length} in the recent window. ${result}`;
  }
  clock.addEventListener("input", render);
  horizon.addEventListener("change", render);
  delay.addEventListener("change", render);
  threshold.addEventListener("change", render);
  render();
}

export function compareFrozenRecalibration(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Recalibrate on released errors, then freeze the change</h3>
      <p>One-day forecasts begin underpredicting on day 13. Reports arrive two days after their targets. Estimate an offset from released errors since day 13, then test it on days 21–24. Compare a persistent shift with a shift that fades or reverses.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="recalibrate-cutoff">Calibration cutoff</label>
      <select id="recalibrate-cutoff" class="lab-select"><option>15</option><option>18</option><option selected>20</option></select>
      <label for="recalibrate-regime">Later behavior</label>
      <select id="recalibrate-regime" class="lab-select"><option value="12">Shift persists</option><option value="0">Shift fades</option><option value="-6">Shift reverses</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid bars are later errors from the original forecast. Outlined bars show later errors after applying the frozen offset. No adjusted bars appear until there is enough calibration data.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const cutoff = container.querySelector("#recalibrate-cutoff");
  const regime = container.querySelector("#recalibrate-regime");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 20.5, maxX: 24.5, minY: -24, maxY: 16, xStep: 0.5, yStep: 8, yLabel: "Signed error", formatXTick: tick => Number.isInteger(tick) ? tick : "" });
  function render() {
    const records = monitoringRecords(1, 2, Number(regime.value));
    const { available, offset } = calibrateLocation(records, Number(cutoff.value), 13);
    const later = records.filter(row => row.day >= 21);
    const original = later.map(row => row.actual - row.point);
    const revised = offset === null ? null : original.map(error => error - offset);
    plot("Later target day", ({ line, rectangle }) => {
      line(20.5, 0, 24.5, 0, { color: "--plot-labels", dash: [3, 3] });
      later.forEach((row, i) => {
        rectangle(row.day - 0.35, 0, row.day - 0.05, original[i], { fill: "--plot-trace", outline: "--plot-trace" });
        if (revised) rectangle(row.day + 0.05, 0, row.day + 0.35, revised[i]);
      });
    });
    const days = available.map(row => row.day).join(", ");
    const calibration = available.length === 1
      ? `1 calibration outcome from target day ${days}.`
      : available.length ? `${available.length} calibration outcomes from target days ${days}.` : "No calibration outcomes released.";
    const result = revised
      ? `Offset ${show(offset)}. Later MAE: original ${show(forecastMetrics(original).mae)}, adjusted ${show(forecastMetrics(revised).mae)}.`
      : "Not enough released data for an adjustment.";
    reading.textContent = `Cutoff day ${cutoff.value}. ${calibration} ${result}`;
  }
  cutoff.addEventListener("change", render);
  regime.addEventListener("change", render);
  render();
}
