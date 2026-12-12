import { mountCartesianPlot } from "./cartesian-plot.js";
import { arPath } from "./ar-paths.js";
import { lagProducts } from "./autocorrelation.js";
import { seededRandom } from "./simulation-random.js";
import { differenceSeries } from "./stationarity.js";

const show = value => value === null ? "undefined" : Number(value.toFixed(5));
const samples = {
  rising: [1, 2, 3, 4, 5, 6, 7, 8],
  alternating: [2, 0, 2, 0, 2, 0, 2, 0],
  cycle: [4, 1, 0, 1, 4, 1, 0, 1, 4, 1, 0, 1],
  constant: Array(8).fill(5),
};

export function inspectLagProducts(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Build autocorrelation from lagged pairs</h3>
      <p>Center the observations using a single mean. Choose a lag to pair observations that many steps apart. A product is positive when both centered values have the same sign and negative when they have opposite signs.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="acf-sample">Sample</label>
      <select id="acf-sample" class="lab-select"><option value="alternating">Alternating</option><option value="rising">Rising</option><option value="cycle">Four-step cycle</option><option value="constant">Constant</option></select>
      <label for="acf-pair-lag">Lag <span data-lag aria-hidden="true"></span></label>
      <input id="acf-pair-lag" type="range" min="0" max="5" step="1" value="1">
      <label for="acf-pair">Inspect pair <span data-pair aria-hidden="true"></span></label>
      <input id="acf-pair" type="range" min="1" max="7" step="1" value="1">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Earlier and later centered values form the coordinates of each point. Repeated pairs overlap. The highlighted point is the selected pair.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const sample = container.querySelector("#acf-sample");
  const lag = container.querySelector("#acf-pair-lag");
  const choice = container.querySelector("#acf-pair");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -4, maxX: 4, minY: -4, maxY: 4, xStep: 2, yStep: 2, yLabel: "Centered later value" });
  function render() {
    const k = lag.valueAsNumber;
    const { mean, pairs, numerator, denominator, correlation } = lagProducts(samples[sample.value], k);
    choice.max = pairs.length;
    const selected = choice.valueAsNumber - 1;
    const [first, second] = pairs[selected];
    container.querySelector("[data-lag]").textContent = lag.value;
    container.querySelector("[data-pair]").textContent = choice.value;
    plot("Centered earlier value", ({ line, point }) => {
      line(-4, 0, 4, 0, { color: "--plot-labels", dash: [3, 3] });
      line(0, -4, 0, 4, { color: "--plot-labels", dash: [3, 3] });
      pairs.forEach(([x, y]) => point(x, y, { radius: 3 }));
      point(first, second, { fill: "--good", outline: "--plot-labels", radius: 5 });
    });
    reading.textContent = `Lag ${k}: ${pairs.length} pairs, full-sample mean ${show(mean)}. Times ${selected + 1} and ${selected + k + 1}: (${show(first)}, ${show(second)}), product ${show(first * second)}. Numerator ${show(numerator)}, denominator ${show(denominator)}. Sample ACF ${show(correlation)}.`;
  }
  sample.addEventListener("change", render);
  lag.addEventListener("input", render);
  choice.addEventListener("input", render);
  render();
}

export function compareLagPatterns(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Look for slow decay and seasonal peaks</h3>
      <p>Compare reproducible samples of independent noise, persistent movement, a four-step cycle, and a trend. Change the sample or difference it first. Bars show the sample autocorrelation at each lag.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="acf-scenario">Series</label>
      <select id="acf-scenario" class="lab-select"><option value="noise">Independent noise</option><option value="persistent" selected>Persistent series</option><option value="cycle">Four-step cycle plus noise</option><option value="trend">Trend plus noise</option></select>
      <label for="acf-transform">Transformation</label>
      <select id="acf-transform" class="lab-select"><option value="0">Levels</option><option value="1">First differences</option><option value="4">Four-step differences</option></select>
      <label for="acf-inspect">Inspect lag <span data-lag aria-hidden="true"></span></label>
      <input id="acf-inspect" type="range" min="0" max="12" step="1" value="4">
      <button class="button quiet" type="button" data-new-acf-sample>Draw another sample</button>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Lag zero compares the series with itself. A recurring peak suggests a cycle. The highlighted bar shows the selected lag.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const scenario = container.querySelector("#acf-scenario");
  const transform = container.querySelector("#acf-transform");
  const lag = container.querySelector("#acf-inspect");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -0.5, maxX: 12.5, minY: -1, maxY: 1, xStep: 0.5, yStep: 0.5, yLabel: "Sample ACF", formatXTick: tick => Number.isInteger(tick) && tick % 2 === 0 ? tick : "" });
  let seed = 418;
  function render() {
    const random = seededRandom(seed);
    const innovations = Array.from({ length: 136 }, () => 2 * random() - 1);
    let values = innovations.slice(-96);
    if (scenario.value === "persistent") values = arPath(0, 0, 0.8, innovations).slice(-96);
    if (scenario.value === "cycle") values = values.map((noise, i) => [2, 0, -2, 0][i % 4] + noise);
    if (scenario.value === "trend") values = values.map((noise, i) => i / 8 + noise);
    const difference = Number(transform.value);
    if (difference) values = differenceSeries(values, difference).slice(difference);
    const acf = Array.from({ length: 13 }, (_, i) => lagProducts(values, i).correlation);
    const selected = lag.valueAsNumber;
    container.querySelector("[data-lag]").textContent = lag.value;
    plot("Lag", ({ line, rectangle }) => {
      line(-0.5, 0, 12.5, 0, { color: "--plot-labels", dash: [3, 3] });
      acf.forEach((value, i) => {
        if (value === null) return;
        const fill = i === selected ? "--good" : "--plot-shade";
        rectangle(i - 0.32, 0, i + 0.32, value, { fill });
      });
    });
    reading.textContent = `Sample ${seed}, ${values.length} values. Lag ${selected}: ${show(acf[selected])}. Lag 1: ${show(acf[1])}, lag 4: ${show(acf[4])}, lag 8: ${show(acf[8])}.`;
  }
  scenario.addEventListener("change", render);
  transform.addEventListener("change", render);
  lag.addEventListener("input", render);
  container.querySelector("[data-new-acf-sample]").addEventListener("click", () => { seed++; render(); });
  render();
}
