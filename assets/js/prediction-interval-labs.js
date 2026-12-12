import { mountCartesianPlot } from "./cartesian-plot.js";
import { calibrateSymmetricRadius, intervalSummary } from "./prediction-intervals.js";

const shortErrors = [-3, -2, -1, 1, 2, 3];
const longErrors = [-6, -4, -2, 2, 4, 7];
const calibrationErrors = [1, -4, 2, -3, 2, -1, 5, 4, -6, 2];
const stableErrors = [-2, -1, 3, -4, 2, 0, 4, -5, 1, 2];
const shiftedErrors = stableErrors.map(error => error + 4);
const widerErrors = [-3, -2, 6, -8, 5, 0, 8, -10, 2, 4];
const bands = (errors, lower, upper) => errors.map(actual => ({ actual, lower, upper }));
const show = value => Number(value.toFixed(2));
const percent = value => `${show(value * 100)}%`;

export function compareCoverageAndWidth(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Count interval hits at short and long horizons</h3>
      <p>These held-out forecast errors are in target units. Move or widen the prediction band relative to the point forecast. Look at each horizon separately and compare average width with coverage.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="interval-width">Half-width <span data-span aria-hidden="true"></span></label>
      <input id="interval-width" type="range" min="0" max="7" step="1" value="3">
      <label for="interval-center">Center offset</label>
      <select id="interval-center" class="lab-select"><option>-2</option><option>-1</option><option selected>0</option><option>1</option><option>2</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The band shows acceptable errors. Filled dots are hits, including the endpoints. The first six dots are short-horizon forecasts and the last six are long-horizon forecasts.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const span = container.querySelector("#interval-width");
  const center = container.querySelector("#interval-center");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 0.5, maxX: 12.5, minY: -10, maxY: 10, xStep: 0.5, yStep: 5, yLabel: "Outcome minus forecast", formatXTick: tick => Number.isInteger(tick) && tick % 2 === 0 ? tick : "" });
  function render() {
    const midpoint = Number(center.value);
    const width = span.valueAsNumber;
    const lower = midpoint - width;
    const upper = midpoint + width;
    const short = bands(shortErrors, lower, upper);
    const long = bands(longErrors, lower, upper);
    const all = [...short, ...long];
    const metrics = intervalSummary(all);
    container.querySelector("[data-span]").textContent = span.value;
    plot("Forecast case", ({ line, point, rectangle }) => {
      rectangle(0.5, lower, 12.5, upper);
      line(0.5, midpoint, 12.5, midpoint, { color: "--plot-comparison", dash: [4, 3] });
      line(6.5, -10, 6.5, 10, { color: "--plot-labels", dash: [2, 3] });
      all.forEach(({ actual }, index) => {
        const style = actual >= lower && actual <= upper ? { fill: "--good" } : { fill: "--plot-shade", outline: "--plot-comparison" };
        point(index + 1, actual, { ...style, radius: 4 });
      });
    });
    reading.textContent = `Band ${lower} to ${upper}. Coverage ${metrics.covered}/12 (${percent(metrics.coverage)}). Short: ${intervalSummary(short).covered}/6. Long: ${intervalSummary(long).covered}/6. Below ${metrics.below}, above ${metrics.above}. Mean width ${metrics.meanWidth}.`;
  }
  span.addEventListener("input", render);
  center.addEventListener("change", render);
  render();
}

export function replayIntervalCalibration(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Calibrate a band on earlier errors, then test it</h3>
      <p>Pick a nominal coverage level. The ten calibration errors set a fixed symmetric band. Switch the later evaluation series to see whether coverage holds when misses become larger or systematically positive.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="interval-nominal">Nominal coverage</label>
      <select id="interval-nominal" class="lab-select"><option>50</option><option selected>80</option><option>90</option><option>100</option></select>
      <label for="interval-period">Later test period</label>
      <select id="interval-period" class="lab-select"><option value="stable">Similar errors</option><option value="wider">Larger misses</option><option value="shifted">Positive bias</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The fixed band is learned from calibration errors. The dots are errors from the selected later period. Hollow dots miss the frozen band.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const nominal = container.querySelector("#interval-nominal");
  const period = container.querySelector("#interval-period");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 0.5, maxX: 10.5, minY: -10, maxY: 10, xStep: 0.5, yStep: 5, yLabel: "Held-out error", formatXTick: tick => Number.isInteger(tick) && tick % 2 === 0 ? tick : "" });
  function render() {
    const { rank, radius } = calibrateSymmetricRadius(calibrationErrors, Number(nominal.value) / 100);
    const errors = { stable: stableErrors, wider: widerErrors, shifted: shiftedErrors }[period.value];
    const trained = intervalSummary(bands(calibrationErrors, -radius, radius));
    const tested = intervalSummary(bands(errors, -radius, radius));
    plot("Test case", ({ line, point, rectangle }) => {
      rectangle(0.5, -radius, 10.5, radius);
      line(0.5, 0, 10.5, 0, { color: "--plot-comparison", dash: [4, 3] });
      errors.forEach((error, index) => {
        const style = Math.abs(error) <= radius ? { fill: "--good" } : { fill: "--plot-shade", outline: "--plot-comparison" };
        point(index + 1, error, { ...style, radius: 4 });
      });
    });
    reading.textContent = `Calibration rank ${rank} of 10, half-width ${radius}. Calibration coverage ${trained.covered}/10. Test coverage ${tested.covered}/10 (${percent(tested.coverage)}). Test misses: ${tested.below} below, ${tested.above} above. Fixed width ${tested.meanWidth}.`;
  }
  nominal.addEventListener("change", render);
  period.addEventListener("change", render);
  render();
}
