import { meanOf } from "./bootstrap.js";
import { mountCartesianPlot } from "./cartesian-plot.js";
import { differenceSeries, relativeChanges, transformationExample } from "./stationarity.js";

const show = value => Number(value.toFixed(5));

function drawObservedTrace(values, drawLine, drawPoint) {
  for (let i = 0; i < values.length; i++) {
    if (values[i] === null) continue;
    if (i > 0 && values[i - 1] !== null) drawLine(i, values[i - 1], i + 1, values[i], { width: 2 });
    drawPoint(i + 1, values[i], { radius: 3 });
  }
}

export function compareDifferenceTransforms(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Test what differencing removes</h3>
      <p>Switch between a changing level, a sudden shift, and a four-day cycle. Compare levels, one-day differences, and four-day differences. See which patterns remain.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="stationarity-pattern">Added pattern</label>
      <select id="stationarity-pattern" class="lab-select"><option value="steady">None</option><option value="trend" selected>Rising trend</option><option value="shift">Level shift</option><option value="seasonal">Four-day cycle</option></select>
      <label for="stationarity-view">Display</label>
      <select id="stationarity-view" class="lab-select"><option value="0">Levels</option><option value="1">One-day differences</option><option value="4">Four-day differences</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Differences are plotted on the later day of each pair. The first and last four visible points are summarized below.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const pattern = container.querySelector("#stationarity-pattern");
  const view = container.querySelector("#stationarity-view");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const sample = transformationExample(pattern.value);
    const lag = Number(view.value);
    const values = lag ? differenceSeries(sample, lag) : sample;
    const visible = values.filter(value => value !== null);
    const first = show(meanOf(visible.slice(0, 4)));
    const last = show(meanOf(visible.slice(-4)));
    const max = Math.max(...visible.map(Math.abs));
    const ceiling = Math.ceil(max / 4) * 4;
    const maxY = lag ? Math.max(4, ceiling) : Math.max(24, ceiling);
    plot("Day", ({ line, point }) => {
      if (lag) line(1, 0, 16, 0, { color: "--plot-labels", dash: [4, 3] });
      drawObservedTrace(values, line, point);
    }, { minX: 1, maxX: 16, minY: lag ? -maxY : 0, maxY, xStep: 3, yStep: maxY / 2, yLabel: lag ? "Change in units" : "Observed level" });
    reading.textContent = `${visible.length} plotted values. First four mean ${first}, last four mean ${last}. Observed range ${Math.min(...visible)} to ${Math.max(...visible)}.`;
  }
  pattern.addEventListener("change", render);
  view.addEventListener("change", render);
  render();
}

export function inspectGrowthTransforms(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare growth in units, percentages, and logs</h3>
      <p>Try a constant 25% increase, a constant increase of 5 units, or a series that contains a zero. Select a day and inspect whether each kind of change is defined.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="growth-pattern">Series</label>
      <select id="growth-pattern" class="lab-select"><option value="compound">25% each day</option><option value="additive">Add 5 units each day</option><option value="zero">25% growth with one zero observation</option></select>
      <label for="growth-scale">Starting level</label>
      <select id="growth-scale" class="lab-select"><option>20</option><option>100</option><option>200</option></select>
      <label for="growth-view">Plot measure</label>
      <select id="growth-view" class="lab-select"><option value="units">Change in units</option><option value="percent">Simple percent change</option><option value="logs">100 × log change</option></select>
      <label for="growth-day">Day <span data-day aria-hidden="true"></span></label>
      <input id="growth-day" type="range" min="2" max="8" step="1" value="4">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>A missing point means the chosen transformation is undefined for that pair. Log changes use only positive levels.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const pattern = container.querySelector("#growth-pattern");
  const scale = container.querySelector("#growth-scale");
  const view = container.querySelector("#growth-view");
  const day = container.querySelector("#growth-day");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const start = Number(scale.value);
    const values = Array.from({ length: 8 }, (_, i) =>
      pattern.value === "additive" ? start + 5 * i : pattern.value === "zero" && i === 4 ? 0 : start * 1.25 ** i);
    const absolute = differenceSeries(values);
    const percent = relativeChanges(values).map(value => value === null ? null : 100 * value);
    const logs = relativeChanges(values, true).map(value => value === null ? null : 100 * value);
    const series = view.value === "units" ? absolute : view.value === "percent" ? percent : logs;
    const visible = series.filter(value => value !== null);
    const extent = Math.max(1, ...visible.map(Math.abs));
    const magnitude = 10 ** Math.floor(Math.log10(extent));
    const height = Math.ceil(extent / magnitude) * magnitude;
    const index = day.valueAsNumber - 1;
    const describe = (value, suffix = "") => value === null ? "undefined" : `${show(value)}${suffix}`;
    container.querySelector("[data-day]").textContent = day.value;
    plot("Day", ({ line, point }) => {
      line(1, 0, 8, 0, { color: "--plot-labels", dash: [4, 3] });
      drawObservedTrace(series, line, point);
      if (series[index] !== null) point(index + 1, series[index], { fill: "--good" });
    }, { minX: 1, maxX: 8, minY: -height, maxY: height, xStep: 1, yStep: height, yLabel: view.selectedOptions[0].textContent });
    reading.textContent = `Day ${day.value}: ${show(values[index - 1])} to ${show(values[index])}. Change in units ${describe(absolute[index])}. Simple change ${describe(percent[index], "%")}. 100 × log change ${describe(logs[index])}.`;
  }
  pattern.addEventListener("change", render);
  scale.addEventListener("change", render);
  view.addEventListener("change", render);
  day.addEventListener("input", render);
  render();
}
