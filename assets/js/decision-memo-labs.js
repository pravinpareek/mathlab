import { mountCartesianPlot } from "./cartesian-plot.js";
import { assessMemoGate, replayMemoMonitor } from "./decision-memo.js";

const fmt = value => Number(value.toFixed(3));

export function buildDecisionReadout(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Turn cost evidence and staffing into a recommendation</h3>
      <p>Compare a model-backed route with the existing workflow. Choose a matched evaluation packet and set the minimum useful saving before deciding. Full eligibility requires both the lower saving bound and the stress workload to pass.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="memo-evidence">Evaluation packet</label>
      <select id="memo-evidence" class="lab-select"><option value="small">12-case replay</option><option value="large">120-case follow-up</option></select>
      <label for="memo-hurdle">Minimum saving per case <span data-hurdle aria-hidden="true"></span></label>
      <input id="memo-hurdle" type="range" min="0" max="0.5" step="0.05" value="0.15">
      <label for="memo-capacity">Review slots <span data-slots aria-hidden="true"></span></label>
      <input id="memo-capacity" type="range" min="30" max="100" step="5" value="60">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The bar shows the 90% interval for savings per case, the dot is the estimate, and the dashed line is your minimum useful saving.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const packet = container.querySelector("#memo-evidence");
  const hurdle = container.querySelector("#memo-hurdle");
  const capacity = container.querySelector("#memo-capacity");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: -1, maxX: 1.25, maxY: 1, xStep: 0.5, yStep: 0.5, yLabel: "Saving estimate",
    formatYTick: () => "",
  });
  const recommendations = { hold: "Keep the incumbent.", pilot: "Limit the candidate to a staffed pilot.", stage: "Eligible for staged rollout." };
  function render() {
    const slots = capacity.valueAsNumber;
    const threshold = hurdle.valueAsNumber;
    const { evidence, evidencePass, capacityPass, recommendation, normalReviews, stressedReviews } = assessMemoGate(packet.value, threshold, slots);
    container.querySelector("[data-hurdle]").textContent = hurdle.value;
    container.querySelector("[data-slots]").textContent = slots;
    plot("Savings per case", ({ line, point }) => {
      line(0, 0, 0, 1, { color: "--plot-grid" });
      line(threshold, 0, threshold, 1, { color: "--plot-comparison", dash: [5, 4], width: 2 });
      line(evidence.lower, 0.5, evidence.upper, 0.5, { width: 4 });
      point(evidence.estimate, 0.5, { radius: 6, fill: "--plot-trace", outline: "--plot-labels" });
    });
    container.querySelector("[data-reading]").textContent =
      `${recommendations[recommendation]} Savings ${fmt(evidence.estimate)} per case, 90% interval [${fmt(evidence.lower)}, ${fmt(evidence.upper)}] from ${evidence.count} paired cases (${evidence.method}). Evidence gate ${evidencePass ? "passes" : "fails"}. Normal ${normalReviews} and stressed ${stressedReviews} reviews, ${slots} slots. Stress capacity ${capacityPass ? "passes" : "fails"}.`;
  }
  packet.addEventListener("change", render);
  for (const input of [hurdle, capacity]) input.addEventListener("input", render);
  render();
}

export function replayMonitoringBrief(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Write a pause rule that can be applied on time</h3>
      <p>Pause if today's queue exceeds staffing or two consecutive released cohorts show negative mean savings. Workload arrives immediately. Outcome audits are delayed. Advance the report day to see when each trigger becomes visible.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="memo-monitor-day">Report day <span data-day aria-hidden="true"></span></label>
      <input id="memo-monitor-day" type="range" min="1" max="9" value="4">
      <label for="memo-monitor-delay">Audit delay, days <span data-delay aria-hidden="true"></span></label>
      <input id="memo-monitor-delay" type="range" min="0" max="3" value="2">
      <label for="memo-monitor-slots">Review slots <span data-slots aria-hidden="true"></span></label>
      <input id="memo-monitor-slots" type="range" min="35" max="70" step="5" value="60">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Bars show observed review queues. The dashed line is staffing. Each bar's top dot appears when its cohort's label audit has been released.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const day = container.querySelector("#memo-monitor-day");
  const delay = container.querySelector("#memo-monitor-delay");
  const slots = container.querySelector("#memo-monitor-slots");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    maxX: 7, maxY: 75, xStep: 1, yStep: 15, yLabel: "Review workload",
  });
  function render() {
    const limit = slots.valueAsNumber;
    const report = replayMemoMonitor(day.valueAsNumber, delay.valueAsNumber, limit);
    for (const [name, input] of [["day", day], ["delay", delay], ["slots", slots]]) {
      container.querySelector("[data-" + name + "]").textContent = input.value;
    }
    plot("Cohort day", ({ rectangle, line, point }) => {
      for (const row of report.rows) {
        rectangle(row.day - 0.28, 0, row.day + 0.28, row.reviews);
        if (row.savings !== null) point(row.day, row.reviews, { radius: 4 });
      }
      line(0, limit, 7, limit, { color: "--plot-comparison", dash: [5, 4], width: 2 });
    });
    const queue = report.overloadDay === null ? "No workload trigger." : `Workload trigger on day ${report.overloadDay}.`;
    const audit = report.evidenceAlertDay === null ? "No mature savings trigger." : `Savings trigger released on day ${report.evidenceAlertDay}.`;
    container.querySelector("[data-reading]").textContent =
      `${report.pause ? "Pause the pilot." : "Continue monitored pilot."} ${queue} ${audit} ${report.pending} cohort audits pending.`;
  }
  for (const input of [day, delay, slots]) input.addEventListener("input", render);
  render();
}
