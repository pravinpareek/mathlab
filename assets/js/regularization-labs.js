import { mountCartesianPlot } from "./cartesian-plot.js";
import { quadraticLoss } from "./gradient-descent.js";
import { softThreshold, scaledRidgeFit } from "./regularization-tradeoffs.js";
import { ridgeMode } from "./ridge.js";

const show = value => Number(value.toFixed(5));

export function comparePenaltyPaths(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>See when shrinkage becomes an exact zero</h3>
      <p>Fit coefficient w to target a using half squared error. Trace the optimizer as λ increases under an absolute penalty and a squared penalty. Try a negative target and check which penalty can switch the coefficient off at a finite λ.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="penalty-target">Unpenalized coefficient a</label>
      <select id="penalty-target" class="lab-select"><option>-4</option><option>0</option><option>2</option><option selected>4</option></select>
      <label for="penalty-strength">Penalty λ <span data-strength aria-hidden="true"></span></label>
      <input id="penalty-strength" type="range" min="0" max="6" step="0.5" value="2">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid path uses an absolute penalty. The dashed path uses a squared penalty. The vertical guide shows the selected strength.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const target = container.querySelector("#penalty-target");
  const strength = container.querySelector("#penalty-strength");
  const label = container.querySelector("[data-strength]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 6, minY: -4.5, maxY: 4.5, xStep: 1, yStep: 1.5, yLabel: "Fitted coefficient" });
  function render() {
    const a = Number(target.value);
    const lambda = strength.valueAsNumber;
    const absolute = softThreshold(a, lambda);
    const squared = ridgeMode(1, a, lambda).coefficient;
    label.textContent = strength.value;
    plot("Penalty strength", ({ line, point }) => {
      line(lambda, -4.5, lambda, 4.5, { color: "--plot-labels", dash: [2, 3] });
      for (let i = 0; i < 60; i++) {
        const u = i / 10;
        const v = (i + 1) / 10;
        line(u, softThreshold(a, u), v, softThreshold(a, v), { width: 2 });
        line(u, ridgeMode(1, a, u).coefficient, v, ridgeMode(1, a, v).coefficient, { color: "--plot-comparison", dash: [3, 2], width: 2 });
      }
      point(lambda, absolute);
      point(lambda, squared, { fill: "--plot-comparison", radius: 3 });
    });
    reading.textContent = `L1 coefficient ${show(absolute)}, data loss ${show(quadraticLoss(absolute - a, 1))}. L2 coefficient ${show(squared)}, data loss ${show(quadraticLoss(squared - a, 1))}.`;
  }
  target.addEventListener("change", render);
  strength.addEventListener("input", render);
  render();
}

export function compareScaledPenalties(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Change feature units and compare predictions</h3>
      <p>Fit prediction p = s·w to target 4. The baseline has s = 1 and uses λ = 1 on w²/2. Change s, then adjust the coefficient penalty to preserve the same cost for each prediction p.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="penalty-scale">Feature value s</label>
      <select id="penalty-scale" class="lab-select"><option>0.25</option><option>0.5</option><option>1</option><option selected>2</option><option>4</option></select>
      <label for="penalty-convention">L2 strength on w</label>
      <select id="penalty-convention" class="lab-select"><option value="fixed">Keep λ = 1</option><option value="adjusted">Use λ = s²</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid curve is the chosen objective plotted against prediction p. The dashed curve is the baseline at s = 1. The dots mark their minima.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const scale = container.querySelector("#penalty-scale");
  const convention = container.querySelector("#penalty-convention");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const s = Number(scale.value);
    const fit = scaledRidgeFit(4, s, 1, convention.value === "adjusted");
    const baseline = scaledRidgeFit(4, 1, 1);
    const objective = (p, strength) => quadraticLoss(p - 4, 1) + quadraticLoss(p, strength);
    const height = Math.ceil(Math.max(objective(0, 1), objective(4, fit.effectiveStrength), objective(4, 1)) / 4) * 4;
    const view = { maxX: 4, maxY: height, xStep: 1, yStep: height / 2, yLabel: "Penalized objective" };
    plot("Prediction", ({ line, point }) => {
      for (let i = 0; i < 80; i++) {
        const a = i / 20;
        const b = (i + 1) / 20;
        line(a, objective(a, fit.effectiveStrength), b, objective(b, fit.effectiveStrength), { width: 2 });
        line(a, objective(a, 1), b, objective(b, 1), { color: "--plot-comparison", dash: [3, 2], width: 2 });
      }
      point(fit.prediction, objective(fit.prediction, fit.effectiveStrength));
      point(baseline.prediction, objective(baseline.prediction, 1), { fill: "--plot-comparison", radius: 3 });
    }, view);
    reading.textContent = `Coefficient ${show(fit.coefficient)}, prediction ${show(fit.prediction)}. Penalty strength on w: ${show(fit.appliedStrength)}. Effective strength on p: ${show(fit.effectiveStrength)}. Baseline prediction ${baseline.prediction}.`;
  }
  scale.addEventListener("change", render);
  convention.addEventListener("change", render);
  render();
}
