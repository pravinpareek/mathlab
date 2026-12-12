import { mountCartesianPlot } from "./cartesian-plot.js";
import { classificationMetrics, countsAtPrevalence } from "./classification-metrics.js";

const fmt = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 });
const percent = rate => rate === null ? "undefined" : fmt.format(rate);

export function inspectConfusionCounts(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Read the same predictions three ways</h3>
      <p>Keep the actual totals fixed at 40 positives and 160 negatives. Change how many of each the model flags. Compare the share of flags that are right, the share of positive cases caught, and the share of all decisions that are right.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="confusion-tp">True positives <span data-tp-value aria-hidden="true"></span></label>
      <input id="confusion-tp" type="range" min="0" max="40" value="30">
      <label for="confusion-fp">False positives <span data-fp-value aria-hidden="true"></span></label>
      <input id="confusion-fp" type="range" min="0" max="160" value="20">
    </div><figure class="lab-drawing">
      <table class="logic-table contingency-table" aria-label="Confusion counts by actual class and decision">
        <thead><tr><td></td><th scope="col">Flagged</th><th scope="col">Cleared</th></tr></thead>
        <tbody><tr><th scope="row">Actual +</th><td data-tp></td><td data-fn></td></tr>
        <tr><th scope="row">Actual −</th><td data-fp></td><td data-tn></td></tr></tbody>
      </table>
      <figcaption>Read down the flagged column for precision and across the positive row for recall.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const tpInput = container.querySelector("#confusion-tp");
  const fpInput = container.querySelector("#confusion-fp");
  function render() {
    const tp = tpInput.valueAsNumber;
    const fp = fpInput.valueAsNumber;
    const counts = { tp, fp, fn: 40 - tp, tn: 160 - fp };
    for (const [key, value] of Object.entries(counts)) container.querySelector("[data-" + key + "]").textContent = value;
    container.querySelector("[data-tp-value]").textContent = tp;
    container.querySelector("[data-fp-value]").textContent = fp;
    const metrics = classificationMetrics(counts);
    container.querySelector("[data-reading]").textContent =
      `Precision ${percent(metrics.precision)}, recall ${percent(metrics.recall)}, accuracy ${percent(metrics.accuracy)}, F1 ${percent(metrics.f1)}.${tp + fp === 0 ? " Precision has no denominator because nothing is flagged." : ""}`;
  }
  tpInput.addEventListener("input", render);
  fpInput.addEventListener("input", render);
  render();
}

const precisionCurve = Array.from({ length: 101 }, (_, x) =>
  [x, classificationMetrics(countsAtPrevalence(x)).precision * 100]);

export function compareClassPrevalence(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Keep class-wise rates fixed and change who arrives</h3>
      <p>Among 10,000 cases, the model flags 80% of positives and 5% of negatives whenever those classes are present. Compare precision as positives become rarer. Also compare accuracy with a rule that clears every case.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="class-prevalence">Actual positives <span data-prevalence aria-hidden="true"></span></label>
      <input id="class-prevalence" type="range" min="0" max="100" value="1">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid curve shows precision. The dashed line shows recall when the cohort contains actual positives.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const input = container.querySelector("#class-prevalence");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    maxX: 100, maxY: 100, xStep: 25, yStep: 25, yLabel: "Rate (%)",
  });
  function render() {
    const prevalence = input.valueAsNumber;
    const counts = countsAtPrevalence(prevalence);
    const metrics = classificationMetrics(counts);
    container.querySelector("[data-prevalence]").textContent = prevalence + "%";
    plot("Actual positives (%)", ({ line, polyline, point }) => {
      polyline(precisionCurve, { width: 2 });
      line(1, 80, 100, 80, { color: "--plot-comparison", dash: [5, 4], width: 2 });
      point(prevalence, 100 * metrics.precision);
      if (metrics.recall !== null) point(prevalence, 100 * metrics.recall, { fill: "--plot-comparison", radius: 3 });
    });
    container.querySelector("[data-reading]").textContent =
      `${counts.tp} true flags and ${counts.fp} false flags. Precision ${percent(metrics.precision)}, recall ${percent(metrics.recall)}. Model accuracy ${percent(metrics.accuracy)}. Always-clear accuracy ${percent(1 - metrics.prevalence)}.`;
  }
  input.addEventListener("input", render);
  render();
}
