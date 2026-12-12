import { mountCartesianPlot } from "./cartesian-plot.js";
import { calibratedBands, reviewDecisionSystem, stressDecisionSystem } from "./decision-system-review.js";

const fmt = value => Number(value.toFixed(3));
const pct = value => fmt(value * 100) + "%";
const thresholdText = threshold => threshold === Infinity ? "review none" : pct(threshold);

export function auditCapstonePolicy(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Freeze a rule before opening the held-out comparison</h3>
      <p>An earlier cohort estimates three band risks. Validation chooses a feasible threshold with the lowest cost. Change the validation capacity, then inspect the chosen queue on validation or view its evidence on the later held-out batch.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="capstone-validation-slots">Validation review slots <span data-slots aria-hidden="true"></span></label>
      <input id="capstone-validation-slots" type="range" min="10" max="65" step="5" value="45">
      <label for="capstone-review-view">Evidence view</label>
      <select id="capstone-review-view" class="lab-select"><option value="validation">Threshold selection</option><option value="test">Held-out calibration</option></select>
    </div><figure class="lab-drawing">
      <table class="logic-table" aria-label="Decision system evidence"><thead data-table-head></thead><tbody data-table-body></tbody></table>
      <figcaption data-caption></figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const slots = container.querySelector("#capstone-validation-slots");
  const view = container.querySelector("#capstone-review-view");
  const head = container.querySelector("[data-table-head]");
  const body = container.querySelector("[data-table-body]");
  const caption = container.querySelector("[data-caption]");
  let result;
  function render() {
    const limit = slots.valueAsNumber;
    const { threshold, choices, candidate, baseline, savings, uncertainty, calibration, brier, constantBrier } = result;
    container.querySelector("[data-slots]").textContent = slots.value;
    let details;
    if (view.value === "validation") {
      head.innerHTML = '<tr><th scope="col">Cutoff</th><th scope="col">Reviews</th><th scope="col">Cost</th><th scope="col">Fits</th></tr>';
      body.innerHTML = choices.map(choice =>
        `<tr><th scope="row">${thresholdText(choice.threshold)}</th><td>${choice.reviews}</td><td>${choice.cost}</td>
          <td>${choice.reviews <= limit ? "Yes" : "No"}</td></tr>`).join("");
      caption.textContent = "Each option uses validation labels only. Select the cheapest feasible queue, favoring fewer reviews if costs tie.";
      details = `Validation chose ${thresholdText(threshold)}.`;
    } else {
      head.innerHTML = '<tr><th scope="col">Band</th><th scope="col">Predicted</th><th scope="col">Errors</th><th scope="col">Rate</th></tr>';
      body.innerHTML = calibration.map((bin, i) =>
        `<tr><th scope="row">${["Low", "Middle", "High"][i]}</th><td>${pct(calibratedBands[i])}</td>
          <td>${bin.positives}/${bin.count}</td><td>${pct(bin.eventRate)}</td></tr>`).join("");
      caption.textContent = "The probabilities come from the earlier calibration cohort. The observed error rate comes from later test outcomes.";
      details = `Frozen cutoff: ${thresholdText(threshold)}. Held-out current cost ${baseline.cost}, candidate cost ${candidate.cost}, reviews ${candidate.reviews}/${limit}. Savings ${fmt(savings / 100)} per case, 90% interval [${fmt(uncertainty.lower)}, ${fmt(uncertainty.upper)}]. Brier ${brier.toFixed(4)} versus constant ${constantBrier.toFixed(4)}.`;
    }
    container.querySelector("[data-reading]").textContent = details;
  }
  function update() {
    result = reviewDecisionSystem(slots.valueAsNumber);
    render();
  }
  slots.addEventListener("input", update);
  view.addEventListener("change", render);
  update();
}

export function stressCapstonePolicy(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Stress the cost and staffing case for a fixed policy</h3>
      <p>Hold the validated 70% cutoff fixed. Compare normal conditions, higher volume, doubled misses in cleared complex cases, and those two stresses with more complex cases. Change cost or staffing without retuning the cutoff.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="capstone-stress">Operating scenario</label>
      <select id="capstone-stress" class="lab-select"><option value="nominal">Normal</option><option value="volume">Volume surge</option><option value="error">Complex error shift</option><option value="combined">Combined stress</option></select>
      <label for="capstone-stress-slots">Review slots <span data-slots aria-hidden="true"></span></label>
      <input id="capstone-stress-slots" type="range" min="15" max="65" step="1" value="45">
      <label for="capstone-miss-cost">Cost of a miss <span data-miss aria-hidden="true"></span></label>
      <input id="capstone-miss-cost" type="range" min="1" max="12" value="6">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Bars show projected review queues. The dashed line shows available slots. The readout reports cost separately.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const scenario = container.querySelector("#capstone-stress");
  const slots = container.querySelector("#capstone-stress-slots");
  const miss = container.querySelector("#capstone-miss-cost");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 2.5, maxY: 165, xStep: 0.5, yStep: 40, yLabel: "Projected reviews",
    formatXTick: value => ({ 1: "Current", 2: "Candidate" }[value] ?? ""),
  });
  function render() {
    const available = slots.valueAsNumber;
    const result = stressDecisionSystem(scenario.value, available, miss.valueAsNumber);
    container.querySelector("[data-slots]").textContent = slots.value;
    container.querySelector("[data-miss]").textContent = miss.value;
    plot("Policy", ({ line, rectangle }) => {
      rectangle(0.7, 0, 1.3, result.baselineReviews);
      rectangle(1.7, 0, 2.3, result.candidateReviews, { fill: "--plot-trace", outline: "--plot-trace" });
      line(0.5, available, 2.5, available, { color: "--plot-labels", dash: [5, 4], width: 2 });
    });
    const fits = result.headroom >= -1e-9 ? "Candidate fits." : "Candidate exceeds capacity.";
    const incumbent = result.baselineReviews > available ? " Current queue also exceeds capacity." : "";
    container.querySelector("[data-reading]").textContent =
      `${result.volume} cases. Current: ${fmt(result.baselineReviews)} reviews, cost ${fmt(result.baselineCost)}. Candidate: ${fmt(result.candidateReviews)} reviews, cost ${fmt(result.candidateCost)}. Savings ${fmt(result.savings)}. ${fits}${incumbent}`;
  }
  scenario.addEventListener("change", render);
  for (const control of [slots, miss]) control.addEventListener("input", render);
  render();
}
