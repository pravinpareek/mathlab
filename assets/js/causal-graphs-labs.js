import { mountCartesianPlot } from "./cartesian-plot.js";
import { confoundingExample, selectionOnCommonEffect } from "./causal-graphs.js";

const fmt = value => Number(value.toFixed(2));
const pct = value => fmt(100 * value) + "%";

export function inspectConfoundedMix(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare two workflows on different case mixes</h3>
      <p>Difficulty affects workflow assignment and resolution. The new workflow resolves 90% of easy and 60% of difficult cases. The baseline resolves 80% and 50%. Move the difficulty rates to see when the pooled comparison reverses.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="causal-workflow-hard">Difficult cases in new workflow <span data-workflow aria-hidden="true"></span></label>
      <input id="causal-workflow-hard" type="range" min="5" max="95" step="5" value="80">
      <label for="causal-baseline-hard">Difficult cases in baseline <span data-baseline aria-hidden="true"></span></label>
      <input id="causal-baseline-hard" type="range" min="5" max="95" step="5" value="20">
      <label for="causal-target-hard">Difficult cases in target mix <span data-target aria-hidden="true"></span></label>
      <input id="causal-target-hard" type="range" min="0" max="100" step="5" value="50">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The filled bar is the new workflow. The outlined bar is the baseline. The common-mix comparison gives both workflows the same difficulty distribution.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const work = container.querySelector("#causal-workflow-hard");
  const base = container.querySelector("#causal-baseline-hard");
  const target = container.querySelector("#causal-target-hard");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 2.5, maxY: 1.05, xStep: 0.5, yStep: 0.25, yLabel: "Resolution",
    formatXTick: tick => ({ 1: "Pooled", 2: "Common mix" }[tick] ?? ""),
    formatYTick: pct,
  });
  function render() {
    const [workRate, baseRate, targetRate] = [work, base, target].map(input => input.valueAsNumber / 100);
    const { crude, standardized, crudeDifference, standardizedDifference } = confoundingExample(workRate, baseRate, targetRate);
    for (const [name, rate] of [["workflow", workRate], ["baseline", baseRate], ["target", targetRate]]) {
      container.querySelector("[data-" + name + "]").textContent = pct(rate);
    }
    plot("Comparison", ({ rectangle }) => {
      [crude, standardized].forEach(([first, second], i) => {
        rectangle(i + 0.65, 0, i + 0.95, first, { fill: "--plot-trace", outline: "--plot-trace" });
        rectangle(i + 1.05, 0, i + 1.35, second);
      });
    });
    container.querySelector("[data-reading]").textContent =
      `Pooled rates ${pct(crude[0])} versus ${pct(crude[1])}, difference ${fmt(100 * crudeDifference)} points. Common-mix rates ${pct(standardized[0])} versus ${pct(standardized[1])}, difference ${fmt(100 * standardizedDifference)} points.`;
  }
  for (const input of [work, base, target]) input.addEventListener("input", render);
  render();
}

export function exploreColliderSelection(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Watch selection make independent causes look related</h3>
      <p>Two independent components A and B may trigger alarms. An incident is archived if either alarm fires. Select whether to look at all incidents or just archived ones, then compare the B rates for the two A groups.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="collider-cohort">Cohort</label>
      <select id="collider-cohort" class="lab-select"><option value="all">All incidents</option><option value="or">Archived incidents only</option></select>
      <label for="collider-b-rate">Alarm B base rate <span data-b aria-hidden="true"></span></label>
      <input id="collider-b-rate" type="range" min="5" max="95" step="5" value="50">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>A → Archive ← B. The bars compare B firing when A is off and when A is on. Alarm A has a fixed 50% base rate.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const cohort = container.querySelector("#collider-cohort");
  const input = container.querySelector("#collider-b-rate");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 2.5, maxY: 1.05, xStep: 0.5, yStep: 0.25, yLabel: "B alarm rate",
    formatXTick: tick => ({ 1: "A off", 2: "A on" }[tick] ?? ""), formatYTick: pct,
  });
  function render() {
    const p = input.valueAsNumber / 100;
    const { rows, selected } = selectionOnCommonEffect(0.5, p, cohort.value);
    container.querySelector("[data-b]").textContent = pct(p);
    plot("Alarm A", ({ rectangle }) => rows.forEach(({ bGivenA }, i) =>
      rectangle(i + 0.7, 0, i + 1.3, bGivenA, i === 0 ? { fill: "--plot-trace" } : {})));
    container.querySelector("[data-reading]").textContent =
      `Cohort includes ${pct(selected)} of incidents. B fires in ${pct(rows[0].bGivenA)} when A is off and ${pct(rows[1].bGivenA)} when A is on.`;
  }
  cohort.addEventListener("change", render);
  input.addEventListener("input", render);
  render();
}
