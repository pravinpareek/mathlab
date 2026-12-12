import { mountCartesianPlot } from "./cartesian-plot.js";
import { quantilePosition, sampleSummary } from "./sample-summaries.js";

const latency = [80, 85, 90, 95, 100, 105, 110, 115, 120];
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });
const samples = {
  tail: [60, 65, 68, 70, 74, 80, 84, 125],
  boundary: [90, 92, 92, 93, 95, 96, 96, 102],
  ties: [98, 100, 100, 100, 100, 100, 100, 101],
};

export function exploreSkewedSummary(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Move only the slowest request</h3>
      <p>Keep nine latencies fixed. Raise the last latency from 300 ms to 600 ms and compare the change in the mean, median, and 90th percentile.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="slowest-request">Slowest request <span data-slowest-value aria-hidden="true"></span></label>
        <input id="slowest-request" type="range" min="120" max="900" step="5" value="300">
        <p class="lab-assumption">The other measurements are 80, 85, 90, 95, 100, 105, 110, 115, and 120 ms.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption><span class="plot-legend"><span>Mean</span><span>Median</span></span>Dots are sorted request latencies with a fixed vertical scale.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const slowest = container.querySelector("#slowest-request");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    maxX: 10, xStep: 2, maxY: 900, yStep: 300, yLabel: "Latency (ms)",
  });
  function update() {
    const last = slowest.valueAsNumber;
    const { ordered, mean, median } = sampleSummary([...latency, last]);
    const p90 = quantilePosition(ordered, 0.9).value;
    container.querySelector("[data-slowest-value]").textContent = last + " ms";
    slowest.setAttribute("aria-valuetext", last + " milliseconds");
    plot("Sorted rank", ({ line, point }) => {
      line(0, mean, 10, mean, { width: 2 });
      line(0, median, 10, median, { color: "--plot-comparison", dash: [5, 3], width: 2 });
      for (const [i, value] of ordered.entries()) point(i + 1, value, { fill: "--plot-trace", outline: "--base" });
    });
    container.querySelector("[data-reading]").textContent = `Mean ${number.format(mean)} ms. Median ${number.format(median)} ms. P90 ${number.format(p90)} ms. Maximum ${last} ms.`;
  }
  slowest.addEventListener("input", update);
  update();
}

export function exploreRanksAndFences(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Find the rank and inspect both fences</h3>
      <p>Start at the 25th percentile. The highlighted ranks bracket its position. Change the sample and notice how ties and a value exactly on a fence behave.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="quantile-sample">Sample of latencies</label>
        <select id="quantile-sample" class="lab-select"><option value="tail">One slow observation</option><option value="boundary">Observation exactly on a fence</option><option value="ties">Many tied observations</option></select>
        <label for="quantile-level">Percentile level <span data-quantile-level aria-hidden="true"></span></label>
        <input id="quantile-level" type="range" min="0" max="100" value="25">
      </div>
      <figure class="lab-drawing">
        <ol class="rank-sample" aria-label="Sorted latency by rank" data-quantile-ranks></ol>
        <figcaption>Highlighted cells bracket the percentile. A triangle marks any observed value strictly outside the two fences.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const sample = container.querySelector("#quantile-sample");
  const level = container.querySelector("#quantile-level");
  const ranks = container.querySelector("[data-quantile-ranks]");
  const reading = container.querySelector("[data-reading]");
  function update() {
    const p = level.valueAsNumber;
    const { ordered, q1, q3, iqr, lowFence, highFence } = sampleSummary(samples[sample.value]);
    const { lower, upper, fraction, value } = quantilePosition(ordered, p / 100);
    container.querySelector("[data-quantile-level]").textContent = p + "%";
    level.setAttribute("aria-valuetext", p + " percent");
    const flags = ordered.filter(x => x < lowFence || x > highFence);
    ranks.innerHTML = ordered.map((latency, i) => {
      const selectedRank = i === lower || i === upper;
      const flagged = latency < lowFence || latency > highFence;
      return `<li data-quantile-selected="${selectedRank}" data-outlier="${flagged}" aria-label="Rank ${i + 1}: ${latency} milliseconds${selectedRank ? ", percentile rank" : ""}${flagged ? ", outside a fence" : ""}">
        <span>${i + 1}</span><strong>${latency}${flagged ? " ▴" : ""}</strong>
      </li>`;
    }).join("");
    const position = lower === upper ? `rank ${lower + 1}`
      : `${number.format(fraction * 100)}% of the way from rank ${lower + 1} to ${upper + 1}`;
    reading.textContent = `P${p} is ${number.format(value)} ms, at ${position}. Q1 ${number.format(q1)} ms, Q3 ${number.format(q3)} ms, IQR ${number.format(iqr)} ms. Fences: ${number.format(lowFence)} to ${number.format(highFence)} ms. Flagged: ${flags.length ? flags.join(", ") + " ms" : "none"}.`;
  }
  sample.addEventListener("change", update);
  level.addEventListener("input", update);
  update();
}
