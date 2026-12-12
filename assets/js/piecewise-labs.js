import { mountCartesianPlot } from "./cartesian-plot.js";
import { affineValue } from "./functions.js";
import { exampleTier, graduatedPrice, volumePrice } from "./piecewise.js";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 });
const dollars = value => currency.format(value);
const flatPrice = usage => affineValue(15, 4, usage);
const guide = { color: "--plot-labels", dash: [4, 3] };

export function compareTieredPlans(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Find where the two plans cross</h3>
      <p>Compare prices at 10, 20, and 21 units. Then move the tier breakpoint and check whether the crossover moves with it.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="tier-usage">Usage <span data-usage aria-hidden="true"></span></label>
        <input type="range" id="tier-usage" min="0" max="30" step="0.5" value="10">
        <label for="tier-breakpoint">Tier breakpoint <span data-threshold aria-hidden="true"></span></label>
        <input type="range" id="tier-breakpoint" min="5" max="15" step="1" value="10">
        <p class="lab-assumption">The flat plan is $15 plus $4 per unit. The graduated plan is $25 plus $5 per unit through the breakpoint and $2 per additional unit.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption class="plot-legend"><span>Flat plan</span><span>Graduated plan</span></figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const input = container.querySelector("#tier-usage");
  const threshold = container.querySelector("#tier-breakpoint");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 30, maxY: 150, xStep: 5, yStep: 30 });

  function update() {
    const usage = input.valueAsNumber;
    const k = threshold.valueAsNumber;
    const plan = { ...exampleTier, breakpoint: k };
    const flatCost = flatPrice(usage);
    const tierCost = graduatedPrice(usage, plan);
    const breakpointCost = graduatedPrice(k, plan);
    input.setAttribute("aria-valuetext", `${usage} units`);
    threshold.setAttribute("aria-valuetext", `${k} units`);
    container.querySelector("[data-usage]").textContent = usage;
    container.querySelector("[data-threshold]").textContent = k;

    plot("Usage units", ({ line, point }) => {
      line(k, 0, k, 150, { color: "--plot-axis", dash: [3, 4] });
      line(usage, 0, usage, Math.max(flatCost, tierCost), guide);
      line(0, flatPrice(0), 30, flatPrice(30), { color: "--plot-comparison", width: 2, dash: [6, 3] });
      line(0, plan.fixed, k, breakpointCost, { width: 2 });
      line(k, breakpointCost, 30, graduatedPrice(30, plan), { width: 2 });
      point(usage, flatCost, { fill: "--plot-comparison", outline: "--base", radius: 5 });
      point(usage, tierCost, { outline: "--base", radius: flatCost === tierCost ? 3 : 5 });
    });

    const gap = flatCost - tierCost;
    const comparison = gap === 0 ? "Both plans cost the same."
      : `The ${gap < 0 ? "flat" : "graduated"} plan is ${dollars(Math.abs(gap))} cheaper.`;
    const firstUnits = Math.min(usage, k);
    container.querySelector("[data-reading]").textContent =
      `At ${usage} units, the flat plan costs ${dollars(flatCost)} and the graduated plan costs ${dollars(tierCost)}. ${comparison} The graduated plan bills ${firstUnits} units at $5 and ${usage - firstUnits} at $2, plus the fee.`;
  }

  input.addEventListener("input", update);
  threshold.addEventListener("input", update);
  update();
}

export function compareBreakpointRules(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Decide whether the price bends or jumps</h3>
      <p>At exactly 10 units, both policies charge the first rate. Move just above 10 and switch billing rules. Watch what happens to the original units’ charges.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="breakpoint-policy">Billing rule</label>
        <select id="breakpoint-policy" class="lab-select">
          <option value="graduated">Graduated pricing</option>
          <option value="volume">All-units pricing</option>
        </select>
        <label for="breakpoint-usage">Usage <span data-jump-usage aria-hidden="true"></span></label>
        <input type="range" id="breakpoint-usage" min="0" max="20" step="0.5" value="10">
        <p class="lab-assumption">Both rules use a $25 fee and $5 per unit through 10 units. Above 10 units, the lower rate is $2.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption>A filled point counts at the breakpoint. A hollow point shows where the next branch would start if it included the boundary.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const policy = container.querySelector("#breakpoint-policy");
  const input = container.querySelector("#breakpoint-usage");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 20, maxY: 100, xStep: 5 });
  const k = exampleTier.breakpoint;
  const boundary = graduatedPrice(k, exampleTier);

  function update() {
    const usage = input.valueAsNumber;
    const volume = policy.value === "volume";
    const cost = volume ? volumePrice : graduatedPrice;
    const total = cost(usage, exampleTier);
    const nextStart = volume ? affineValue(exampleTier.fixed, exampleTier.nextRate, k) : boundary;
    input.setAttribute("aria-valuetext", `${usage} units`);
    container.querySelector("[data-jump-usage]").textContent = usage;

    plot("Usage units", ({ line, point }) => {
      line(k, 0, k, 100, { color: "--plot-axis", dash: [3, 4] });
      line(usage, 0, usage, total, guide);
      line(0, exampleTier.fixed, k, boundary, { width: 2 });
      line(k, nextStart, 20, cost(20, exampleTier), { width: 2 });
      if (volume) point(k, nextStart, { fill: "--base", outline: "--plot-trace" });
      point(k, boundary);
      point(usage, total, { radius: 5.2, outline: "--base" });
    });

    const explanation = volume
      ? `The filled point at 10 is ${dollars(boundary)}. The branch above 10 approaches ${dollars(nextStart)} at the hollow point, a downward jump of ${dollars(boundary - nextStart)}.`
      : `The two branches meet at ${dollars(boundary)}. Above 10 units, only the extra units are billed at $2.`;
    const label = volume ? "all-units" : "graduated";
    container.querySelector("[data-reading]").textContent = `At ${usage} units, the ${label} total is ${dollars(total)}. ${explanation}`;
  }

  policy.addEventListener("change", update);
  input.addEventListener("input", update);
  update();
}
