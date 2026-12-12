import { mountCartesianPlot } from "./cartesian-plot.js";
import { capacityStressCases, evaluateCapacityStress, mixtureDistribution, summarizeModelMixture } from "./model-uncertainty.js";

const show = value => Number(value.toFixed(4));

export function compareModelMixtures(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Separate forecast spread from model disagreement</h3>
      <p>Model A predicts a mean of 50. Model B's mean is higher by a selectable gap. Within either model, the actual outcome is equally likely to fall above or below its mean by the chosen spread. Explore illustrative model weights and see how both sources of uncertainty enter the mixture.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="mixture-weight">Weight on model B</label>
      <select id="mixture-weight" class="lab-select"><option value="0">0%</option><option value="0.25">25%</option><option value="0.5" selected>50%</option><option value="0.75">75%</option><option value="1">100%</option></select>
      <label for="mixture-mean-gap">Gap between model means</label>
      <select id="mixture-mean-gap" class="lab-select"><option>0</option><option>10</option><option selected>30</option></select>
      <label for="mixture-spread">Spread within each model</label>
      <select id="mixture-spread" class="lab-select"><option>0</option><option selected>10</option><option>20</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The bars show the combined probability at each outcome. The dashed line shows the mixture mean, which can lie between outcomes.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const weight = container.querySelector("#mixture-weight");
  const gap = container.querySelector("#mixture-mean-gap");
  const spread = container.querySelector("#mixture-spread");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: 20, maxX: 110, maxY: 1, xStep: 15, yStep: 0.25, yLabel: "Probability" });
  function render() {
    const wb = Number(weight.value);
    const bMean = 50 + Number(gap.value);
    const half = Number(spread.value);
    const outcomes = mean => [mean - half, mean + half].map(value => ({ value, weight: 1 }));
    const models = [{ weight: 1 - wb, outcomes: outcomes(50) }, { weight: wb, outcomes: outcomes(bMean) }];
    const { mean, within, between, variance } = summarizeModelMixture(models);
    const masses = mixtureDistribution(models);
    plot("Outcome", ({ line, rectangle }) => {
      for (const row of masses) rectangle(row.value - 1.6, 0, row.value + 1.6, row.weight);
      line(mean, 0, mean, 1, { color: "--good", dash: [5, 3], width: 2 });
    });
    reading.textContent = `Mixture mean ${show(mean)}. Within-model variance ${show(within)}, between-model variance ${show(between)}, total variance ${show(variance)}. Standard deviation ${show(Math.sqrt(variance))}.`;
  }
  weight.addEventListener("change", render);
  gap.addEventListener("change", render);
  spread.addEventListener("change", render);
  render();
}

export function inspectCapacityStress(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Test a capacity choice against two models</h3>
      <p>Model A forecasts demand of 100 in the baseline and 120 in a surge. Model B forecasts 108 and 138. A disruption removes 20 units of capacity. Check when the same capacity choice can cover both models under an isolated or combined stress.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="stress-capacity">Planned capacity</label>
      <select id="stress-capacity" class="lab-select"><option>100</option><option selected>120</option><option>140</option><option>160</option></select>
      <label for="stress-case">Inspect scenario</label>
      <select id="stress-case" class="lab-select">${capacityStressCases.map(row => `<option value="${row.id}">${row.title}</option>`).join("")}</select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Solid bars use Model A, outlined bars use Model B. Negative headroom means capacity falls short. The numbers below each group label the scenarios in menu order.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const capacity = container.querySelector("#stress-capacity");
  const scenario = container.querySelector("#stress-case");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 4.5, minY: -60, maxY: 60, xStep: 0.5, yStep: 20, yLabel: "Headroom (units)",
    formatXTick: tick => Number.isInteger(tick) ? tick : "",
  });
  function render() {
    const rows = evaluateCapacityStress(Number(capacity.value));
    const index = rows.findIndex(row => row.id === scenario.value);
    const selected = rows[index];
    plot("Scenario", ({ line, rectangle }) => {
      rectangle(index + 0.52, -60, index + 1.48, 60, { fill: "--plot-shade", outline: "--plot-labels" });
      line(0.5, 0, 4.5, 0, { color: "--plot-labels", dash: [4, 3] });
      for (const [i, row] of rows.entries()) {
        const x = i + 1;
        rectangle(x - 0.35, 0, x - 0.05, row.aHeadroom, { fill: "--plot-trace", outline: "--plot-trace" });
        rectangle(x + 0.05, 0, x + 0.35, row.bHeadroom, { fill: "--plot-shade" });
      }
    });
    const covered = rows.filter(row => row.aHeadroom >= 0 && row.bHeadroom >= 0).length;
    const minimum = Math.min(...rows.flatMap(row => [row.aHeadroom, row.bHeadroom]));
    reading.textContent = `${selected.title}: available capacity ${selected.available}. Model A demand ${selected.demandA}, headroom ${selected.aHeadroom}. Model B demand ${selected.demandB}, headroom ${selected.bHeadroom}. Both models meet demand in ${covered} of 4 named scenarios. Worst tested headroom ${minimum}.`;
  }
  capacity.addEventListener("change", render);
  scenario.addEventListener("change", render);
  render();
}
