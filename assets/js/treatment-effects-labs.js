import { mountCartesianPlot } from "./cartesian-plot.js";
import { completeCounterfactuals, treatmentStandardization } from "./treatment-effects.js";

const fmt = value => Number(value.toFixed(3));

export function revealPotentialOutcomes(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Reveal different missing outcomes behind the same data</h3>
      <p>Two units received treatment and two were controls. Switch between three possible worlds that agree on all observed outcomes. Reveal the missing outcomes to compare their true effects.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="causal-world">Counterfactual world</label>
      <select id="causal-world" class="lab-select"><option value="gain">World 1</option><option value="none">World 2</option><option value="harm">World 3</option></select>
      <label class="checklist-label"><input id="causal-reveal" type="checkbox"> Reveal missing outcomes</label>
    </div><figure class="lab-drawing">
      <table class="logic-table" aria-label="Observed and hypothetical potential outcomes">
        <thead><tr><th scope="col">Unit</th><th scope="col">Arm</th><th scope="col">Y(0)</th><th scope="col">Y(1)</th></tr></thead>
        <tbody data-world-rows></tbody>
      </table><figcaption>Y(0) is the outcome under control and Y(1) is the outcome under treatment. A star marks the observed outcome.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const world = container.querySelector("#causal-world");
  const reveal = container.querySelector("#causal-reveal");
  function render() {
    const { rows, ate, observedContrast } = completeCounterfactuals(world.value);
    container.querySelector("[data-world-rows]").innerHTML = rows.map(row => {
      const entry = a => row.treatment === a ? `${row.observed} *` : reveal.checked ? row.potential[a] : "—";
      return `<tr><th scope="row">${row.id}</th><td>${row.treatment === 1 ? "Treat" : "Control"}</td><td>${entry(0)}</td><td>${entry(1)}</td></tr>`;
    }).join("");
    const message = reveal.checked ? `Average effect in this world: ${ate}.` : "Missing potential outcomes are hidden.";
    container.querySelector("[data-reading]").textContent = `Observed treated minus control: ${observedContrast}. ${message}`;
  }
  world.addEventListener("change", render);
  reveal.addEventListener("change", render);
  render();
}

export function inspectTreatmentOverlap(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Check whether the target has both treatment arms</h3>
      <p>The effect is four points in easy cases and one in hard cases when both arms are observed and comparable. Change the target weights, then remove the hard control group. See which target populations the remaining data can support.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="effect-target-hard">Hard cases in target <span data-target aria-hidden="true"></span></label>
      <input id="effect-target-hard" type="range" min="0" max="100" step="5" value="50">
      <label for="effect-overlap">Observed arms</label>
      <select id="effect-overlap" class="lab-select"><option value="both">Both arms in both groups</option><option value="gap">No controls in the hard group</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Bars show observed mean outcomes. Filled bars are treated. Outlined bars are controls. A missing control bar means that cell has no observed outcomes.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const target = container.querySelector("#effect-target-hard");
  const overlap = container.querySelector("#effect-overlap");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 2.5, maxY: 16, xStep: 0.5, yStep: 4, yLabel: "Outcome points",
    formatXTick: tick => ({ 1: "Easy", 2: "Hard" }[tick] ?? ""),
  });
  function render() {
    const { rows, crude, adjusted, supported } = treatmentStandardization(target.valueAsNumber / 100, overlap.value === "gap");
    container.querySelector("[data-target]").textContent = target.value + "%";
    plot("Difficulty", ({ rectangle }) => rows.forEach((row, i) => {
      rectangle(i + 0.65, 0, i + 0.95, row.treatedMean, { fill: "--plot-trace", outline: "--plot-trace" });
      if (row.control) rectangle(i + 1.05, 0, i + 1.35, row.controlMean);
    }));
    const counts = rows.map(row => `${row.name}: ${row.treated} treated, ${row.control} control.`).join(" ");
    const message = supported ? `Standardized contrast: ${fmt(adjusted)} points.`
      : "Standardization unavailable: the target includes hard cases without observed controls.";
    container.querySelector("[data-reading]").textContent =
      `${counts} Pooled contrast: ${fmt(crude)} points. ${message}`;
  }
  target.addEventListener("input", render);
  overlap.addEventListener("change", render);
  render();
}
