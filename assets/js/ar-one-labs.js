import { mountCartesianPlot } from "./cartesian-plot.js";
import { expectedARLevel, fitLagOne, iterateARForecast } from "./ar-one.js";
import { arPath } from "./ar-paths.js";
import { forecastMetrics } from "./naive-forecasts.js";

const show = value => Number(value.toFixed(5));

export function inspectARForecast(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Follow the expected gap from a reference level</h3>
      <p>Start above or below reference level 10. Each horizon applies the coefficient one more time to the gap. Try a negative coefficient, both boundaries, and a coefficient above one.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="ar-coefficient">Lag coefficient φ</label>
      <select id="ar-coefficient" class="lab-select"><option>-1</option><option>-0.75</option><option>0</option><option>0.5</option><option selected>0.8</option><option>1</option><option>1.2</option></select>
      <label for="ar-latest">Latest value</label>
      <select id="ar-latest" class="lab-select"><option>6</option><option>10</option><option selected>14</option></select>
      <label for="ar-horizon">Inspect horizon <span data-horizon aria-hidden="true"></span></label>
      <input id="ar-horizon" type="range" min="0" max="8" step="1" value="3">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid trace shows conditional point forecasts by horizon. The dashed guide marks reference level 10. The vertical scale adjusts to the forecast path.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const coefficient = container.querySelector("#ar-coefficient");
  const latest = container.querySelector("#ar-latest");
  const horizon = container.querySelector("#ar-horizon");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const phi = Number(coefficient.value);
    const start = Number(latest.value);
    const step = horizon.valueAsNumber;
    const forecasts = Array.from({ length: 9 }, (_, h) => expectedARLevel(start, 10, phi, h));
    const extent = Math.max(5, Math.ceil(Math.max(...forecasts.map(y => Math.abs(y - 10))) / 5) * 5);
    container.querySelector("[data-horizon]").textContent = horizon.value;
    plot("Horizon", ({ line, point }) => {
      line(0, 10, 8, 10, { color: "--plot-comparison", dash: [5, 3] });
      for (let i = 1; i < forecasts.length; i++) line(i - 1, forecasts[i - 1], i, forecasts[i], { width: 2 });
      point(step, forecasts[step], { fill: "--good" });
    }, { maxX: 8, minY: 10 - extent, maxY: 10 + extent, xStep: 2, yStep: extent, yLabel: "Point forecast" });
    let behavior = "Gap grows away from the reference.";
    if (start === 10) behavior = "The starting gap is zero.";
    else if (phi === 0) behavior = "Returns to the reference in one step.";
    else if (phi === 1) behavior = "The gap persists.";
    else if (phi === -1) behavior = "The gap alternates without shrinking.";
    else if (Math.abs(phi) < 1) behavior = phi < 0 ? "The gap alternates and shrinks." : "The gap shrinks without changing sign.";
    reading.textContent = `Horizon ${step}: forecast ${show(forecasts[step])}, gap ${show(forecasts[step] - 10)}. ${behavior}`;
  }
  coefficient.addEventListener("change", render);
  latest.addEventListener("change", render);
  horizon.addEventListener("input", render);
  render();
}

const zeros = Array(17).fill(0);
const histories = {
  return: arPath(18, 10, 0.5, zeros),
  alternating: arPath(18, 10, -0.5, zeros),
  growing: arPath(11, 10, 1.12, zeros),
  noisy: arPath(18, 10, 0.5, [2, -1, 0, 1, -2, 1, 0, -1, 2, 1, -1, 0, 2, -1, -2, 1, 0]),
  constant: Array(18).fill(10),
};

export function fitARHistory(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Fit one lag and forecast from a cutoff</h3>
      <p>Use least squares on consecutive pairs through the selected day. Predict the following four days recursively without refitting. Compare a stable fit with a growing series and a history whose lag values never change.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="ar-history">History</label>
      <select id="ar-history" class="lab-select"><option value="return">Smooth return</option><option value="alternating">Alternating return</option><option value="growing">Growth</option><option value="noisy">Return with shocks</option><option value="constant">Constant</option></select>
      <label for="ar-cutoff">Fit through day <span data-cutoff aria-hidden="true"></span></label>
      <input id="ar-cutoff" type="range" min="4" max="14" step="1" value="8">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line shows training observations. The dashed line shows forecasts after the cutoff. Hollow dots show the later outcomes used for evaluation.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const series = container.querySelector("#ar-history");
  const cutoff = container.querySelector("#ar-cutoff");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const day = cutoff.valueAsNumber;
    const training = histories[series.value].slice(0, day);
    const later = histories[series.value].slice(day, day + 4);
    const fit = fitLagOne(training);
    const predicted = fit ? iterateARForecast(training.at(-1), fit, 4) : [];
    const all = [...training, ...later, ...predicted];
    const high = Math.ceil(Math.max(...all) / 5) * 5 + 1;
    const low = Math.floor(Math.min(...all) / 5) * 5 - 1;
    container.querySelector("[data-cutoff]").textContent = cutoff.value;
    plot("Day", ({ line, point }) => {
      line(day, low, day, high, { color: "--plot-labels", dash: [2, 3] });
      for (let i = 1; i < training.length; i++) line(i, training[i - 1], i + 1, training[i], { width: 2 });
      later.forEach((actual, i) => point(day + i + 1, actual, { fill: "--plot-shade", outline: "--plot-labels", radius: 3 }));
      for (let i = 1; i < predicted.length; i++) line(day + i - 1, predicted[i - 1], day + i, predicted[i], { color: "--plot-comparison", dash: [5, 3], width: 2 });
    }, { minX: 1, maxX: 18, minY: low, maxY: high, xStep: 3, yStep: (high - low) / 2, yLabel: "Value" });
    if (!fit) {
      reading.textContent = "No unique slope. All lagged input values in the training window are equal.";
      return;
    }
    const { intercept, coefficient } = fit;
    const result = Math.abs(coefficient) < 1 ? `Implied mean ${show(intercept / (1 - coefficient))}.` : "No mean-reverting forecast.";
    const { mae } = forecastMetrics(later.map((value, i) => value - predicted[i + 1]));
    reading.textContent = `${day - 1} fitted pairs, intercept ${show(intercept)}, lag coefficient ${show(coefficient)}. ${result} Next forecast ${show(predicted[1])}. MAE over four later days ${show(mae)}.`;
  }
  series.addEventListener("change", render);
  cutoff.addEventListener("input", render);
  render();
}
