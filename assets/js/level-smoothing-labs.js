import { mountCartesianPlot } from "./cartesian-plot.js";
import { exponentialLevels, exponentialWeights, movingAverageLevels } from "./level-smoothing.js";

const show = value => Number(value.toFixed(4));
const weightsLabel = '<option>0</option><option selected>0.2</option><option>0.5</option><option>1</option>';
const windowLabel = '<option>1</option><option selected>3</option><option>5</option>';

export function compareSmootherResponses(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare a brief spike with a lasting change</h3>
      <p>Demand starts at 10. On day six it jumps to 18. Compare what happens when the jump lasts only one day or establishes a new level. Adjust the moving window and exponential weight.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="smoothing-shock">Demand pattern</label>
      <select id="smoothing-shock" class="lab-select"><option value="spike">One-day spike</option><option value="step">Lasting step up</option></select>
      <label for="smoothing-window">Moving average window</label>
      <select id="smoothing-window" class="lab-select">${windowLabel}</select>
      <label for="smoothing-alpha">Exponential weight α</label>
      <select id="smoothing-alpha" class="lab-select">${weightsLabel}</select>
      <label for="smoothing-day">Inspect day <span data-day aria-hidden="true"></span></label>
      <input id="smoothing-day" type="range" min="1" max="14" step="1" value="6">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line shows observations. The dashed and dotted lines show the moving average and exponential level after processing that day's observation.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const scenario = container.querySelector("#smoothing-shock");
  const window = container.querySelector("#smoothing-window");
  const alpha = container.querySelector("#smoothing-alpha");
  const day = container.querySelector("#smoothing-day");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 1, maxX: 14, minY: 8, maxY: 20, xStep: 3, yStep: 4, yLabel: "Demand or level" });
  function render() {
    const index = day.valueAsNumber - 1;
    const k = Number(window.value);
    const data = Array.from({ length: 14 }, (_, i) => i === 5 || (i > 5 && scenario.value === "step") ? 18 : 10);
    const moving = movingAverageLevels(data, k);
    const exp = exponentialLevels(data, Number(alpha.value));
    container.querySelector("[data-day]").textContent = day.value;
    plot("Day", ({ line, point }) => {
      const target = index + 1;
      line(target, 8, target, 20, { color: "--plot-labels", dash: [2, 3] });
      for (const [trace, color, dash] of [
        [data, "--plot-trace", []], [moving, "--plot-comparison", [5, 3]], [exp, "--good", [1, 3]],
      ]) {
        for (let i = 1; i < trace.length; i++) {
          if (trace[i - 1] !== null && trace[i] !== null) line(i, trace[i - 1], i + 1, trace[i], { color, dash, width: 2 });
        }
        if (trace[index] !== null) point(target, trace[index], { fill: color, radius: 3 });
      }
    });
    const meanForecast = moving[index] === null ? `unavailable (needs ${k} observations)` : show(moving[index]);
    reading.textContent = `Day ${day.value}: actual ${data[index]}. Forecasts for day ${index + 2}: moving average ${meanForecast}, exponential level ${show(exp[index])}.`;
  }
  scenario.addEventListener("change", render);
  window.addEventListener("change", render);
  alpha.addEventListener("change", render);
  day.addEventListener("input", render);
  render();
}

export function inspectSmoothingWeights(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>See exactly how much each past observation counts</h3>
      <p>The observations are 12, 8, 9, 13, 14, and 11. Move the cutoff to see which values have influence, then change the horizon while keeping the cutoff fixed. Both forecasts repeat the current level at every future horizon.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="weight-cutoff">Observations used <span data-used aria-hidden="true"></span></label>
      <input id="weight-cutoff" type="range" min="1" max="6" step="1" value="6">
      <label for="weight-window">Moving average window</label>
      <select id="weight-window" class="lab-select">${windowLabel}</select>
      <label for="weight-alpha">Exponential weight α</label>
      <select id="weight-alpha" class="lab-select"><option>0</option><option>0.2</option><option selected>0.5</option><option>1</option></select>
      <label for="weight-horizon">Forecast horizon in days</label>
      <select id="weight-horizon" class="lab-select"><option>1</option><option>2</option><option>4</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Solid bars show moving-average weights and outlined bars show exponential weights. A missing moving average has no bars until its window is full.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const data = [12, 8, 9, 13, 14, 11];
  const cutoff = container.querySelector("#weight-cutoff");
  const window = container.querySelector("#weight-window");
  const alpha = container.querySelector("#weight-alpha");
  const horizon = container.querySelector("#weight-horizon");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 0.5, maxX: 6.5, maxY: 1, xStep: 0.5, yStep: 0.25, yLabel: "Weight", formatXTick: tick => Number.isInteger(tick) ? tick : "" });
  function render() {
    const count = cutoff.valueAsNumber;
    const k = Number(window.value);
    const a = Number(alpha.value);
    const observations = data.slice(0, count);
    const weights = exponentialWeights(count, a);
    const moving = movingAverageLevels(observations, k).at(-1);
    const exp = exponentialLevels(observations, a).at(-1);
    container.querySelector("[data-used]").textContent = cutoff.value;
    plot("Observation day", ({ rectangle }) => {
      for (let i = 0; i < count; i++) {
        const day = i + 1;
        if (count >= k && i >= count - k) rectangle(day - 0.35, 0, day - 0.05, 1 / k, { fill: "--plot-trace", outline: "--plot-trace" });
        if (weights[i] > 0) rectangle(day + 0.05, 0, day + 0.35, weights[i], { fill: "--plot-shade" });
      }
    });
    reading.textContent = `Origin day ${count}, target day ${count + Number(horizon.value)}. Moving-average forecast ${moving === null ? "unavailable" : show(moving)}. Exponential forecast ${show(exp)}. Exponential weights from oldest to newest: ${weights.map(show).join(", ")}.`;
  }
  cutoff.addEventListener("input", render);
  window.addEventListener("change", render);
  alpha.addEventListener("change", render);
  horizon.addEventListener("change", render);
  render();
}
