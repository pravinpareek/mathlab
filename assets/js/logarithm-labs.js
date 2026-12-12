import { mountCartesianPlot } from "./cartesian-plot.js";
import { exponentialValue } from "./exponential.js";
import { logDistance, logarithm } from "./logarithms.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 4 });
const scientific = new Intl.NumberFormat("en", { notation: "scientific", maximumSignificantDigits: 6 });
const signed = new Intl.NumberFormat("en", { maximumFractionDigits: 3, signDisplay: "exceptZero" });
const compact = new Intl.NumberFormat("en", { notation: "compact" });
const axisLabel = value => value >= 1000 ? compact.format(value) : number.format(value);
const display = value => value > 0 && (value < 0.0001 || value >= 1e6) ? scientific.format(value) : number.format(value);
const guide = { color: "--plot-labels", dash: [4, 3] };
const rulerTicks = [-3, -2, -1, 0, 1, 2, 3];

export function recoverExponent(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Find where a number sits among powers</h3>
      <p>With base 2, try 8, 0.125, and 3. Predict the exponent before checking the marker. Then switch to base ½ and try 0 as an input.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="log-base">Logarithm base</label>
        <select id="log-base" class="lab-select">
          <option value="2">Base 2</option>
          <option value="10">Base 10</option>
          <option value="0.5">Base ½</option>
        </select>
        <label for="log-input">Input value</label>
        <input type="number" id="log-input" class="answer-input" step="any" value="8">
      </div>
      <figure class="lab-drawing">
        <div class="log-ruler" aria-hidden="true">
          <div class="log-ruler-label">Exponent</div>
          <div class="log-ruler-ticks" data-log-exponents></div>
          <div class="log-ruler-track"><span class="log-ruler-marker" data-log-marker></span></div>
          <div class="log-ruler-ticks" data-log-powers></div>
          <div class="log-ruler-label">Input value</div>
        </div>
        <figcaption>Each step to the right multiplies the input value by the base.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const baseInput = container.querySelector("#log-base");
  const valueInput = container.querySelector("#log-input");
  const marker = container.querySelector("[data-log-marker]");
  const powers = container.querySelector("[data-log-powers]");
  const reading = container.querySelector("[data-reading]");
  container.querySelector("[data-log-exponents]").innerHTML = rulerTicks.map(tick => `<span>${number.format(tick)}</span>`).join("");

  function update() {
    const base = Number(baseInput.value);
    const value = valueInput.valueAsNumber;
    const baseLabel = base === 0.5 ? "½" : base;
    powers.innerHTML = rulerTicks.map(tick => `<span>${number.format(base ** tick)}</span>`).join("");

    if (!Number.isFinite(value) || value <= 0) {
      marker.hidden = true;
      reading.textContent = Number.isFinite(value)
        ? "The real logarithm is undefined for zero or negative inputs. Raising a positive base to any real exponent gives a positive value."
        : "Enter a positive number to find its exponent.";
      return;
    }

    const power = logarithm(value, base);
    const outside = power < -3 || power > 3;
    marker.hidden = outside;
    if (!outside) marker.style.left = `${(power + 3) / 6 * 100}%`;
    const rounded = Number(power.toFixed(4));
    const relation = Math.abs(power - rounded) > 1e-10 ? "is approximately" : "is";
    const range = outside ? " The exponent lies outside the ruler’s displayed range of −3 to 3." : "";
    reading.textContent = `The base-${baseLabel} logarithm of ${display(value)} ${relation} ${number.format(rounded)}. Raising ${baseLabel} to that exponent recovers the input.${range}`;
  }

  valueInput.addEventListener("input", update);
  baseInput.addEventListener("change", update);
  update();
}

export function compareLogScales(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Plot the same data on two scales</h3>
      <p>Compare the moves from 100 to 1,000 and from 1,000 to 10,000. Switch to the log scale and compare their vertical distances. Then try a factor below 1.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="log-scale">Quantity axis</label>
        <select id="log-scale" class="lab-select">
          <option value="linear">Linear scale</option>
          <option value="log">Base-10 log scale</option>
        </select>
        <label for="log-growth-factor">Multiplier per period</label>
        <select id="log-growth-factor" class="lab-select">
          <option value="0.1">×0.1</option>
          <option value="0.5">×0.5</option>
          <option value="1">×1</option>
          <option value="2">×2</option>
          <option value="10" selected>×10</option>
        </select>
        <label for="log-period">Elapsed periods <span data-log-period aria-hidden="true"></span></label>
        <input type="range" id="log-period" min="0" max="4" step="1" value="2">
        <p class="lab-assumption">Every series starts at 100. Switching the quantity axis keeps the data values and changes their spacing.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption data-scale-caption></figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const scale = container.querySelector("#log-scale");
  const multiplier = container.querySelector("#log-growth-factor");
  const period = container.querySelector("#log-period");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  const maxX = Number(period.max);

  function update() {
    const logScale = scale.value === "log";
    const factor = Number(multiplier.value);
    const n = period.valueAsNumber;
    const values = Array.from({ length: maxX + 1 }, (_, index) => exponentialValue(100, factor, index));
    const largest = Math.max(...values);
    const smallest = Math.min(...values);
    const position = logScale ? value => logarithm(value, 10) : value => value;
    const logMin = Math.floor(logarithm(smallest, 10));
    const logMax = Math.ceil(logarithm(largest, 10));
    const constant = logMin === logMax;
    const linearUnit = 10 ** Math.floor(logarithm(largest / 4, 10));
    const linearStep = Math.ceil(largest / (4 * linearUnit)) * linearUnit;
    const minY = logScale ? logMin - Number(constant) : 0;
    const maxY = logScale ? logMax + Number(constant) : 4 * linearStep;
    const yStep = logScale ? 1 : linearStep;

    period.setAttribute("aria-valuetext", `${n} ${n === 1 ? "period" : "periods"}`);
    container.querySelector("[data-log-period]").textContent = n;
    container.querySelector("[data-scale-caption]").textContent = logScale
      ? "Each step up multiplies by 10. The tick labels show the original quantities."
      : "Every vertical step adds the same number of units. The tick labels show the original quantities.";

    plot("Elapsed periods", ({ line, point }) => {
      const current = position(values[n]);
      line(n, minY, n, current, guide);
      for (let t = 1; t <= maxX; t++) line(t - 1, position(values[t - 1]), t, position(values[t]), { width: 2 });
      values.forEach((value, t) => point(t, position(value), { radius: 3 }));
      point(n, current, { radius: 5.5, outline: "--base" });
    }, { maxX, minY, maxY, xStep: 1, yStep, yLabel: logScale ? "Quantity (log scale)" : "Quantity (linear scale)",
      formatYTick: tick => axisLabel(logScale ? 10 ** tick : tick) });

    const amount = number.format(values[n]);
    let comparison = "The series is at its starting value.";
    if (n > 0) {
      const change = logScale
        ? `The change in base-10 log position is ${signed.format(logDistance(values[n - 1], values[n], 10))}.`
        : `The vertical change is ${signed.format(values[n] - values[n - 1])} units.`;
      comparison = `From ${number.format(values[n - 1])} to ${amount}, the multiplier is ×${factor}. ${change}`;
    }
    container.querySelector("[data-reading]").textContent = `At period ${n}, the quantity is ${amount} units. ${comparison}`;
  }

  scale.addEventListener("change", update);
  multiplier.addEventListener("change", update);
  period.addEventListener("input", update);
  update();
}
