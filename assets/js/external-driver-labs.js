import { mountCartesianPlot } from "./cartesian-plot.js";
import { conditionalDriverPath, driverReplay } from "./external-drivers.js";
import { forecastMetrics } from "./naive-forecasts.js";

const show = value => Number(value.toFixed(4));

export function auditDriverVintages(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Use the driver version that was available</h3>
      <p>Demand is forecast as 40 + 2 times a predicted driver. Driver estimates arrive two days ahead and are revised one day ahead. The measured driver arrives one day after the target. Compare what a replay could have predicted with the hindsight score.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="driver-horizon">Horizon in days</label>
      <select id="driver-horizon" class="lab-select"><option selected>1</option><option>2</option><option>3</option></select>
      <label for="driver-target">Inspect target day <span data-target aria-hidden="true"></span></label>
      <input id="driver-target" type="range" min="4" max="9" step="1" value="5">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid trace shows demand outcomes. The dashed trace uses the available driver forecast and the dotted trace uses measured values after the fact.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const horizon = container.querySelector("#driver-horizon");
  const target = container.querySelector("#driver-target");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 4, maxX: 9, minY: 54, maxY: 74, xStep: 1, yStep: 5, yLabel: "Demand" });
  function render() {
    const rows = driverReplay(Number(horizon.value));
    const selected = rows[target.valueAsNumber - 4];
    const matched = rows.filter(row => row.forecast !== null);
    container.querySelector("[data-target]").textContent = target.value;
    plot("Target day", ({ line, point }) => {
      line(selected.target, 54, selected.target, 74, { color: "--plot-labels", dash: [2, 3] });
      for (const [key, color, dash] of [
        ["actual", "--plot-trace", []], ["forecast", "--plot-comparison", [5, 3]], ["hindsight", "--good", [1, 3]],
      ]) {
        for (let i = 1; i < rows.length; i++) {
          if (rows[i - 1][key] === null || rows[i][key] === null) continue;
          line(rows[i - 1].target, rows[i - 1][key], rows[i].target, rows[i][key], { color, dash, width: 2 });
        }
        if (selected[key] !== null) point(selected.target, selected[key], { fill: color, radius: 3 });
      }
    });
    const snapshot = selected.snapshot ? `Driver ${selected.snapshot.value} issued on day ${selected.snapshot.available}, demand forecast ${selected.forecast}.` : "No driver forecast available at this origin.";
    const mae = key => show(forecastMetrics(matched.map(row => row.actual - row[key])).mae);
    const scores = matched.length
      ? `Matched MAE: baseline ${mae("baseline")}, as-of driver ${mae("forecast")}, hindsight ${mae("hindsight")} (invalid for deployment).`
      : "No matched driver forecasts to score at this horizon.";
    reading.textContent = `Origin ${selected.origin}, target ${selected.target}. ${snapshot} The measured driver, ${selected.observedDriver}, arrives on day ${selected.target + 1}. ${matched.length} of ${rows.length} targets covered. ${scores}`;
  }
  horizon.addEventListener("change", render);
  target.addEventListener("input", render);
  render();
}

export function compareDriverScenarios(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Propagate alternative driver paths</h3>
      <p>Demand starts at its reference of 40. Compare a neutral driver with a one-time, sustained, or delayed change of three driver units. Past effects can persist through the lag term even after the driver returns to zero.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="driver-scenario">Future driver path</label>
      <select id="driver-scenario" class="lab-select"><option value="pulse">One-step change</option><option value="sustained">Sustained change</option><option value="delayed">Change at step three</option></select>
      <label for="driver-effect">Driver coefficient β</label>
      <select id="driver-effect" class="lab-select"><option>-2</option><option>0</option><option selected>2</option></select>
      <label for="driver-memory">Lag coefficient φ</label>
      <select id="driver-memory" class="lab-select"><option>0</option><option selected>0.5</option><option>0.8</option></select>
      <label for="driver-step">Inspect horizon <span data-step aria-hidden="true"></span></label>
      <input id="driver-step" type="range" min="1" max="8" step="1" value="3">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line shows the scenario forecast. The dashed line assumes a neutral driver at every step. These lines condition on paths you specify.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const scenario = container.querySelector("#driver-scenario");
  const coefficient = container.querySelector("#driver-effect");
  const memory = container.querySelector("#driver-memory");
  const step = container.querySelector("#driver-step");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 8, minY: 10, maxY: 70, xStep: 2, yStep: 15, yLabel: "Conditional demand" });
  function render() {
    const h = step.valueAsNumber;
    const beta = Number(coefficient.value);
    const phi = Number(memory.value);
    const drivers = Array.from({ length: 8 }, (_, index) => {
      if (scenario.value === "sustained" || index === (scenario.value === "delayed" ? 2 : 0)) return 3;
      return 0;
    });
    const path = conditionalDriverPath(40, 40, phi, beta, drivers);
    const current = beta * drivers[h - 1];
    const retained = phi * (path[h - 1] - 40);
    container.querySelector("[data-step]").textContent = step.value;
    plot("Horizon", ({ line, point }) => {
      line(0, 40, 8, 40, { color: "--plot-comparison", dash: [5, 3], width: 2 });
      for (let i = 1; i < path.length; i++) line(i - 1, path[i - 1], i, path[i], { width: 2 });
      point(h, path[h], { fill: "--good" });
    });
    reading.textContent = `Horizon ${h}: driver change ${drivers[h - 1]}, direct effect ${show(current)}, retained effect ${show(retained)}. Scenario forecast ${show(path[h])}, neutral forecast 40.`;
  }
  scenario.addEventListener("change", render);
  coefficient.addEventListener("change", render);
  memory.addEventListener("change", render);
  step.addEventListener("input", render);
  render();
}
