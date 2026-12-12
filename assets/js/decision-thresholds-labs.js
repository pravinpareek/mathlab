import { mountCartesianPlot } from "./cartesian-plot.js";
import { summarizeRanking, sweepThresholds, thresholdCosts, thresholdExamples } from "./decision-thresholds.js";

const points = sweepThresholds(thresholdExamples);
const ranking = summarizeRanking(points);
const format = value => value === null ? "undefined" : Number(value.toFixed(3));
const label = threshold => Number.isFinite(threshold) ? threshold.toFixed(2) : "Flag none";

export function inspectRankingCurves(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>See the same threshold in ROC and precision–recall space</h3>
      <p>The cohort contains four positives and seven negatives. Flag every item at or above the selected score, including ties. Switch views to see how the horizontal axis changes the question.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="curve-view">Curve</label>
      <select id="curve-view" class="lab-select"><option value="roc">ROC</option><option value="pr">Precision–recall</option></select>
      <label for="curve-threshold">Threshold</label>
      <select id="curve-threshold" class="lab-select">${points.map((point, i) =>
        `<option value="${i}"${i === 2 ? " selected" : ""}>${label(point.threshold)}</option>`).join("")}</select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Dots are threshold choices. Connecting lines guide the eye. The dashed guide is the ROC chance diagonal or the PR prevalence line.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const view = container.querySelector("#curve-view");
  const threshold = container.querySelector("#curve-threshold");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const roc = view.value === "roc";
    const selected = points[Number(threshold.value)];
    const position = row => roc ? [row.falsePositiveRate, row.recall] : [row.recall, row.precision];
    const coords = (roc ? points : points.slice(1)).map(position);
    plot(roc ? "False-positive rate" : "Recall", ({ line, polyline, point }) => {
      const baseline = roc ? 0 : selected.prevalence;
      line(0, baseline, 1, roc ? 1 : baseline, { color: "--plot-labels", dash: [5, 4] });
      polyline(coords, { width: 2 });
      for (const [x, y] of coords) point(x, y, { radius: 3 });
      const [x, y] = position(selected);
      if (y !== null) point(x, y, { fill: "--plot-comparison", radius: 6 });
    }, { maxX: 1, maxY: 1, xStep: 0.25, yStep: 0.25, yLabel: roc ? "Recall" : "Precision" });
    const summary = roc ? `ROC AUC ${format(ranking.rocArea)}.` : `Average precision ${format(ranking.averagePrecision)}. Prevalence ${format(selected.prevalence)}.`;
    container.querySelector("[data-reading]").textContent =
      `${selected.flagged} flagged: TP ${selected.tp}, FP ${selected.fp}. Recall ${format(selected.recall)}, false-positive rate ${format(selected.falsePositiveRate)}, precision ${format(selected.precision)}. ${summary}`;
  }
  view.addEventListener("change", render);
  threshold.addEventListener("change", render);
  render();
}

export function chooseThresholdUnderCapacity(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Find the lowest-cost queue you can staff</h3>
      <p>Each false flag costs one unit. Use the slider to price missed positives. The selected threshold minimizes total error cost among queues within capacity. When costs tie, it chooses the smaller queue.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="review-queue-capacity">Review capacity <span data-capacity aria-hidden="true"></span></label>
      <input id="review-queue-capacity" type="range" min="0" max="11" value="5">
      <label for="missed-positive-cost">Cost of one miss <span data-cost aria-hidden="true"></span></label>
      <input id="missed-positive-cost" type="range" min="1" max="10" value="4">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Dots are feasible queues. Outlined dots exceed capacity. The larger dot marks the lowest-cost feasible queue.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const capacity = container.querySelector("#review-queue-capacity");
  const missCost = container.querySelector("#missed-positive-cost");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 0, maxX: 12, maxY: 42, xStep: 3, yStep: 10, yLabel: "Cost units" });
  function render() {
    const limit = capacity.valueAsNumber;
    const c = missCost.valueAsNumber;
    const { evaluated, best } = thresholdCosts(points, limit, c);
    container.querySelector("[data-capacity]").textContent = limit;
    container.querySelector("[data-cost]").textContent = c;
    plot("Items flagged", ({ line, point }) => {
      line(limit, 0, limit, 42, { color: "--plot-labels", dash: [4, 3] });
      for (const row of evaluated) {
        point(row.flagged, row.cost, row.feasible ? {} : { fill: "--plot-shade", outline: "--plot-comparison" });
      }
      point(best.flagged, best.cost, { radius: 6, fill: "--plot-comparison" });
    });
    container.querySelector("[data-reading]").textContent =
      `Best threshold: ${label(best.threshold)}. Queue ${best.flagged}/${limit}, false flags ${best.fp}, misses ${best.fn}, total cost ${best.cost}.`;
  }
  capacity.addEventListener("input", render);
  missCost.addEventListener("input", render);
  render();
}
