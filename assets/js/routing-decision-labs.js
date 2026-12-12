import { mountCartesianPlot } from "./cartesian-plot.js";
import { compareRouting, routingCases } from "./routing-decision.js";

const fmt = value => Number(value.toFixed(3));

export function compareRoutingBaseline(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare a score rule with the current workflow</h3>
      <p>The current workflow reviews every complex case. The candidate reviews scores at or above your cutoff. Each review costs one and each cleared error costs six. A batch holds 12 cases, with room to review at most six.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="baseline-policy-threshold">Candidate score cutoff <span data-threshold aria-hidden="true"></span></label>
      <input id="baseline-policy-threshold" type="range" min="0" max="1" step="0.05" value="0.70">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Filled bars show review spend. Outlined bars stacked above them show miss costs. Read workload separately from the total height.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const slider = container.querySelector("#baseline-policy-threshold");
  const chart = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 2.5, maxY: 34, xStep: 0.5, yStep: 8, yLabel: "Batch cost",
    formatXTick: n => ({ 1: "Current", 2: "Candidate" }[n] ?? ""),
  });
  function render() {
    const report = compareRouting(routingCases, { threshold: slider.valueAsNumber });
    container.querySelector("[data-threshold]").textContent = slider.value;
    chart("Policy", ({ rectangle }) => [report.baseline, report.candidate].forEach(({ reviews, cost }, i) => {
      rectangle(i + 0.7, 0, i + 1.3, reviews, { fill: "--plot-trace", outline: "--plot-trace" });
      rectangle(i + 0.7, reviews, i + 1.3, cost);
    }));
    const { baseline, candidate, savings } = report;
    container.querySelector("[data-reading]").textContent =
      `Current: ${baseline.reviews} reviews, ${baseline.misses} misses, cost ${baseline.cost}. Candidate: ${candidate.reviews} reviews, ${candidate.misses} misses, cost ${candidate.cost}. Savings ${savings}. ${candidate.reviews <= 6 ? "Within capacity." : "Over capacity."}`;
  }
  slider.addEventListener("input", render);
  render();
}

export function inspectMaturedOutcomes(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Score only cases whose outcomes have arrived</h3>
      <p>Use the same fixed routes for all 12 cases. Labels report whether the original output contained an error. Move the reporting cutoff to see how a common, fully observed cohort forms over time.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="baseline-report-day">Report cutoff, day <span data-day aria-hidden="true"></span></label>
      <input id="baseline-report-day" type="range" min="1" max="14" value="7">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid step line counts released labels. The marked cutoff determines which shared cases contribute to both loss averages.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const slider = container.querySelector("#baseline-report-day");
  const chart = mountCartesianPlot(container.querySelector("canvas"), {
    maxX: 14, maxY: 13, xStep: 2, yStep: 3, yLabel: "Released outcomes",
  });
  const timeline = [[0, 0]];
  for (let day = 1; day <= 14; day++) {
    timeline.push([day, timeline.at(-1)[1]], [day, routingCases.filter(row => row.releaseDay <= day).length]);
  }
  function render() {
    const day = slider.valueAsNumber;
    const { baseline, candidate, rows, pending, savings } = compareRouting(routingCases, { cutoff: day });
    container.querySelector("[data-day]").textContent = slider.value;
    chart("Reporting day", ({ polyline, point }) => {
      polyline(timeline, { width: 2 });
      point(day, rows.length);
    });
    const means = rows.length ? `Current mean cost ${fmt(baseline.cost / rows.length)}, candidate mean ${fmt(candidate.cost / rows.length)}. Mean savings ${fmt(savings / rows.length)} per scored case.`
      : "Cost comparison unavailable until a label arrives.";
    container.querySelector("[data-reading]").textContent =
      `${rows.length} scored, ${pending} pending. Committed reviews: current ${baseline.reviews}, candidate ${candidate.reviews}. ${means}`;
  }
  slider.addEventListener("input", render);
  render();
}
