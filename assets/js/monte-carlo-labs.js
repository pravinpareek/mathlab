import { distributionMoments } from "./distribution-moments.js";
import { mountCartesianPlot } from "./cartesian-plot.js";
import { anyFailureProbability, monteCarloMean, simulateFailureRates, simulateOutcomeCounts } from "./monte-carlo.js";
import { asymmetricDecisionCost } from "./quantile-forecast.js";
import { standardErrorOfMean } from "./sampling-means.js";
import { seededRandom } from "./simulation-random.js";

const show = value => Number(value.toFixed(4));
const percent = p => `${show(100 * p)}%`;
const demand = [{ value: 80, weight: 1 }, { value: 100, weight: 2 }, { value: 160, weight: 1 }];

export function simulateCompoundEvent(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Estimate the chance that at least one stage fails</h3>
      <p>Each simulated trial runs the same workflow with independent stage failures. Compare the running event fraction with the exact probability. Try a small probability and a short run, then increase the number of simulated trials.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="mc-stages">Stages</label>
      <select id="mc-stages" class="lab-select"><option>1</option><option selected>3</option><option>8</option></select>
      <label for="mc-rate">Failure probability per stage</label>
      <select id="mc-rate" class="lab-select"><option value="0">0%</option><option value="0.01">1%</option><option value="0.05" selected>5%</option><option value="0.2">20%</option><option value="1">100%</option></select>
      <label for="mc-trials">Simulated trials</label>
      <select id="mc-trials" class="lab-select"><option>50</option><option selected>200</option><option>800</option><option>3200</option></select>
      <button class="button quiet" type="button" data-new-event-run>Draw another run</button>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid trace is the running simulated probability. The dashed line is the exact one. Large runs show evenly spaced checkpoints along the trace.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const stages = container.querySelector("#mc-stages");
  const rate = container.querySelector("#mc-rate");
  const trials = container.querySelector("#mc-trials");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  let seed = 619;
  function render() {
    const k = Number(stages.value);
    const p = Number(rate.value);
    const n = Number(trials.value);
    const trace = simulateFailureRates(n, k, p, seededRandom(seed));
    const actual = anyFailureProbability(k, p);
    const estimate = trace.at(-1);
    const se = standardErrorOfMean(Math.sqrt(actual * (1 - actual)), n);
    const maxY = Math.max(0.2, Math.ceil(5 * Math.max(actual, ...trace)) / 5);
    const view = { minX: 0, maxX: n, maxY, xStep: n / 2, yStep: maxY, yLabel: "Failure probability" };
    plot("Trials", ({ line, point }) => {
      line(0, actual, n, actual, { color: "--plot-comparison", dash: [4, 3], width: 2 });
      let previous = 0;
      const stride = Math.max(1, Math.ceil(n / 100));
      for (let index = stride; index < n; index = Math.min(n - 1, index + stride)) {
        line(previous + 1, trace[previous], index + 1, trace[index], { width: 2 });
        previous = index;
        if (index === n - 1) break;
      }
      point(n, estimate, { fill: "--good" });
    }, view);
    reading.textContent = `Run ${seed}: ${Math.round(n * estimate)}/${n} had a failure. Monte Carlo estimate ${percent(estimate)}, exact probability ${percent(actual)}. Theoretical Monte Carlo SE ${show(100 * se)} percentage points.`;
  }
  stages.addEventListener("change", render);
  rate.addEventListener("change", render);
  trials.addEventListener("change", render);
  container.querySelector("[data-new-event-run]").addEventListener("click", () => { seed++; render(); });
  render();
}

export function simulateDecisionCost(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Average the cost of whole outcomes</h3>
      <p>Demand is 80, 100, or 160 units with probabilities 25%, 50%, and 25%. Shortages cost three per unit and surpluses cost one. Simulate demand, compute the cost on each draw, and compare with both the exact expectation and the cost at mean demand.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="mc-stock">Stock quantity</label>
      <select id="mc-stock" class="lab-select"><option>80</option><option selected>100</option><option>110</option><option>120</option><option>160</option></select>
      <label for="mc-cost-trials">Draws</label>
      <select id="mc-cost-trials" class="lab-select"><option>16</option><option selected>64</option><option>256</option><option>1024</option></select>
      <button class="button quiet" type="button" data-new-cost-run>Draw another run</button>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Solid bars show simulated relative frequencies. Outlined bars show the exact distribution. The bar groups correspond to the three demand quantities.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const stock = container.querySelector("#mc-stock");
  const trials = container.querySelector("#mc-cost-trials");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 3.5, maxY: 1, xStep: 0.5, yStep: 0.25, yLabel: "Relative frequency",
    formatXTick: tick => demand[tick - 1]?.value ?? "",
  });
  let seed = 1919;
  function render() {
    const n = Number(trials.value);
    const capacity = Number(stock.value);
    const cost = value => asymmetricDecisionCost(value, capacity, 3, 1);
    const counts = simulateOutcomeCounts(demand, n, seededRandom(seed));
    const draws = demand.flatMap(({ value }) => Array(counts.get(value)).fill(cost(value)));
    const { estimate, standardError } = monteCarloMean(draws);
    const exact = distributionMoments(demand.map(({ value, weight }) => ({ value: cost(value), weight }))).mean;
    const atMean = cost(distributionMoments(demand).mean);
    plot("Demand units", ({ rectangle }) => {
      demand.forEach(({ value, weight }, index) => {
        const x = index + 1;
        rectangle(x - 0.36, 0, x - 0.05, counts.get(value) / n, { fill: "--plot-trace", outline: "--plot-trace" });
        rectangle(x + 0.05, 0, x + 0.36, weight / 4, { fill: "--plot-shade" });
      });
    });
    reading.textContent = `Run ${seed}: demand frequencies ${demand.map(({ value }) => counts.get(value)).join(", ")} out of ${n}. Simulated mean cost ${show(estimate)}, estimated SE ${show(standardError)}. Exact mean cost ${show(exact)}. Cost at mean demand 110: ${show(atMean)}.`;
  }
  stock.addEventListener("change", render);
  trials.addEventListener("change", render);
  container.querySelector("[data-new-cost-run]").addEventListener("click", () => { seed++; render(); });
  render();
}
