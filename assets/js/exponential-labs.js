import { mountCartesianPlot } from "./cartesian-plot.js";
import { exponentialValue, growthFactor, intervalValue } from "./exponential.js";
import { affineValue } from "./functions.js";

const initial = 100;
const format = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const signed = new Intl.NumberFormat("en", { maximumFractionDigits: 2, signDisplay: "exceptZero" });
const guide = { color: "--plot-labels", dash: [4, 3] };
const fixedTrace = { color: "--plot-comparison", width: 2, dash: [6, 3] };

export function compareGrowth(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Start with the same change</h3>
      <p>Compare periods 1 and 5 at +20%. At period 5, predict which model leaves more when the rate is −10%. Try it, then set the rate to 0%.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="growth-rate">Rate per period <span data-growth-rate aria-hidden="true"></span></label>
        <input type="range" id="growth-rate" min="-10" max="20" step="5" value="20">
        <label for="growth-period">Elapsed periods <span data-growth-period aria-hidden="true"></span></label>
        <input type="range" id="growth-period" min="0" max="10" step="1" value="1">
        <p class="lab-assumption">Both models start at 100. The fixed-amount model always applies the rate to 100. The percentage model applies it to the latest total.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption><span class="plot-legend"><span>Fixed amount</span><span>Constant percentage</span></span>Dots mark whole periods. Lines guide the eye.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const rate = container.querySelector("#growth-rate");
  const elapsed = container.querySelector("#growth-period");
  const maxX = Number(elapsed.max);
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX, maxY: 800, yStep: 200, yLabel: "Quantity (units)" });

  function update() {
    const percent = rate.valueAsNumber;
    const period = elapsed.valueAsNumber;
    const fixedChange = initial * percent / 100;
    const factor = growthFactor(percent / 100);
    const linear = n => affineValue(initial, fixedChange, n);
    const compound = n => exponentialValue(initial, factor, n);
    const linearAmount = linear(period);
    const compoundAmount = compound(period);

    rate.setAttribute("aria-valuetext", `${signed.format(percent)} percent`);
    elapsed.setAttribute("aria-valuetext", `${period} whole ${period === 1 ? "period" : "periods"}`);
    container.querySelector("[data-growth-rate]").textContent = `${signed.format(percent)}%`;
    container.querySelector("[data-growth-period]").textContent = period;

    plot("Elapsed periods", ({ line, point }) => {
      line(period, 0, period, Math.max(linearAmount, compoundAmount), guide);
      for (let n = 1; n <= maxX; n++) line(n - 1, compound(n - 1), n, compound(n), { width: 2 });
      line(0, initial, maxX, linear(maxX), fixedTrace);
      for (let n = 0; n <= maxX; n++) point(n, compound(n), { radius: 2.7 });
      point(period, linearAmount, { fill: "--plot-comparison", outline: "--base", radius: 5.5 });
      point(period, compoundAmount, { outline: "--base", radius: period < 2 || percent === 0 ? 3 : 5.5 });
    });

    const intervalChange = period === 0 ? "Both models are at their starting value."
      : `From period ${period - 1} to ${period}, the changes are ${signed.format(fixedChange)} and ${signed.format(compoundAmount - compound(period - 1))} units, respectively.`;
    container.querySelector("[data-reading]").textContent =
      `At period ${period}, the fixed-amount model gives ${format.format(linearAmount)} units and compounding gives ${format.format(compoundAmount)} units. ${intervalChange}`;
  }

  rate.addEventListener("input", update);
  elapsed.addEventListener("input", update);
  update();
}

export function exploreIntervals(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Measure time in halves or doubles</h3>
      <p>With a four-hour half-life, try 4, 6, and 8 elapsed hours. Six hours is one and a half intervals. Switch to doubling to see what that same fraction of an interval does.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="growth-mode">Interval effect</label>
        <select id="growth-mode" class="lab-select">
          <option value="half">Half-life</option>
          <option value="double">Doubling</option>
        </select>
        <label for="growth-duration">Hours per interval <span data-growth-duration aria-hidden="true"></span></label>
        <input type="range" id="growth-duration" min="2" max="6" step="1" value="4">
        <label for="growth-hours">Elapsed hours <span data-growth-hours aria-hidden="true"></span></label>
        <input type="range" id="growth-hours" min="0" max="12" step="1" value="4">
        <p class="lab-assumption">The quantity starts at 100. Equal spans of time use equal multipliers, including fractional intervals.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption>Dots mark full intervals. The highlighted dot marks the elapsed time. The quantity axis adjusts when you switch effects.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const effect = container.querySelector("#growth-mode");
  const duration = container.querySelector("#growth-duration");
  const elapsed = container.querySelector("#growth-hours");
  const plot = mountCartesianPlot(container.querySelector("canvas"));

  function update() {
    const hoursPerInterval = duration.valueAsNumber;
    const maxX = 3 * hoursPerInterval;
    elapsed.max = maxX;
    const hours = elapsed.valueAsNumber;
    const hoursLabel = `${hours} ${hours === 1 ? "hour" : "hours"}`;
    const doubling = effect.value === "double";
    const factor = doubling ? 2 : 0.5;
    const amount = time => intervalValue(initial, factor, time, hoursPerInterval);
    const currentAmount = amount(hours);
    const checkpoints = [1, 2, 3].map(intervals => hoursPerInterval * intervals);

    duration.setAttribute("aria-valuetext", `${hoursPerInterval} hours`);
    elapsed.setAttribute("aria-valuetext", hoursLabel);
    container.querySelector("[data-growth-duration]").textContent = hoursPerInterval;
    container.querySelector("[data-growth-hours]").textContent = hours;

    plot("Elapsed hours", ({ line, point }) => {
      line(hours, 0, hours, currentAmount, guide);
      const segments = 48;
      for (let i = 0; i < segments; i++) {
        const start = i * maxX / segments;
        const end = (i + 1) * maxX / segments;
        line(start, amount(start), end, amount(end), { width: 2 });
      }
      for (const time of [0, ...checkpoints]) point(time, amount(time));
      point(hours, currentAmount, { radius: 5.5, outline: "--base" });
    }, { maxX, xStep: hoursPerInterval, maxY: doubling ? 800 : 100, yLabel: "Quantity (units)" });

    const intervals = hours / hoursPerInterval;
    const description = doubling ? "doubling interval" : "half-life";
    const intervalLabel = intervals === 1 ? description : doubling ? "doubling intervals" : "half-lives";
    const checkpointsLabel = checkpoints.map(time => format.format(amount(time)));
    container.querySelector("[data-reading]").textContent =
      `At ${hoursLabel} (${format.format(intervals)} ${intervalLabel}), the model gives ${format.format(currentAmount)} units. With a ${hoursPerInterval}-hour ${description}, the quantities at ${checkpoints[0]}, ${checkpoints[1]}, and ${checkpoints[2]} hours are ${checkpointsLabel[0]}, ${checkpointsLabel[1]}, and ${checkpointsLabel[2]} units.`;
  }

  effect.addEventListener("change", update);
  duration.addEventListener("input", update);
  elapsed.addEventListener("input", update);
  update();
}
