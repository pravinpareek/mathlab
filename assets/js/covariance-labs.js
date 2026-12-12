import { centerRows, covarianceMatrix, varianceOfCombination } from "./covariance.js";
import { coordinatePair } from "./matrix-diagram.js";
import { mountVectorPlot } from "./vector-plot.js";

const display = value => Number(value.toFixed(4));
const pairs = {
  positive: [-2, -1, 0, 1, 2],
  negative: [2, 1, 0, -1, -2],
  zero: [-1, 2, 0, -2, 1],
};

export function explorePairedCovariance(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Rearrange the pairs without changing their values</h3>
      <p>Each arrangement uses the same five x values and the same five y values. Change the pairing, shift every y value up, or set the y scale to zero.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="cov-pairing">Pairing</label>
      <select id="cov-pairing" class="lab-select"><option value="positive">Same order</option><option value="negative">Reverse order</option><option value="zero">Cancel the cross-products</option></select>
      <label for="cov-shift">Shift in y <span data-cov-shift aria-hidden="true"></span></label>
      <input id="cov-shift" type="range" min="-3" max="3" value="0">
      <label for="cov-scale">Scale of y before shifting</label>
      <select id="cov-scale" class="lab-select"><option>0</option><option selected>1</option><option>2</option></select>
      <label for="cov-divisor">Denominator</label>
      <select id="cov-divisor" class="lab-select"><option value="sample">Sample (n − 1)</option><option value="population">Population (n)</option></select>
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The dashed lines cross at the two means. Same-side deviations contribute positively, and opposite-side deviations contribute negatively.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const pair = container.querySelector("#cov-pairing");
  const shift = container.querySelector("#cov-shift");
  const scale = container.querySelector("#cov-scale");
  const divisor = container.querySelector("#cov-divisor");
  const label = container.querySelector("[data-cov-shift]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 8);
  const reading = container.querySelector("[data-reading]");
  function update() {
    const offset = shift.valueAsNumber;
    const k = Number(scale.value);
    const data = pairs.positive.map((x, i) => [x, k * pairs[pair.value][i] + offset]);
    const { means, centered } = centerRows(data);
    const [[varX, cov], [, varY]] = covarianceMatrix(data, divisor.value === "sample");
    const correlation = varX && varY ? display(cov / Math.sqrt(varX * varY)) : "undefined";
    label.textContent = offset;
    plot({
      guides: [
        { from: [-3, means[1]], to: [3, means[1]], color: "--plot-labels" },
        { from: [means[0], -7], to: [means[0], 7], color: "--plot-labels" },
      ],
      points: data.map((at, i) => ({ at, label: String(i + 1), color: centered[i][0] * centered[i][1] < 0 ? "--plot-comparison" : "--plot-trace" })),
    });
    reading.textContent = `Mean point ${coordinatePair(means)}. Covariance ${display(cov)}. Variances ${display(varX)} and ${display(varY)}. Correlation ${correlation}.`;
  }
  shift.addEventListener("input", update);
  for (const control of [pair, scale, divisor]) control.addEventListener("change", update);
  update();
}

const lists = {
  positive: [-1, -1, 1, 1],
  negative: [1, 1, -1, -1],
  zero: [-1, 1, -1, 1],
};

export function exploreCombinationVariance(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>See the covariance term in a weighted sum</h3>
      <p>Each variable has population variance one in four equally weighted scenarios. Choose how the variables move together. Weight X by w and Y by 1 − w.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="cov-combination">Scenario pairing</label>
      <select id="cov-combination" class="lab-select"><option value="positive">Move together</option><option value="negative">Move in opposite directions</option><option value="zero">Zero covariance</option></select>
      <label for="cov-weight">Weight on X <span data-cov-weight aria-hidden="true"></span></label>
      <input id="cov-weight" type="range" min="-1" max="2" step="0.25" value="0.5">
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The four dots show weighted results by scenario number. Their spread around zero gives the resulting variance.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const pairing = container.querySelector("#cov-combination");
  const weight = container.querySelector("#cov-weight");
  const label = container.querySelector("[data-cov-weight]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 5);
  const reading = container.querySelector("[data-reading]");
  function update() {
    const w = weight.valueAsNumber;
    const other = 1 - w;
    const data = lists.positive.map((x, i) => [x, lists[pairing.value][i]]);
    const covariance = covarianceMatrix(data, false);
    const cross = 2 * w * other * covariance[0][1];
    const values = data.map(([x, y]) => w * x + other * y);
    label.textContent = w;
    plot({
      guides: values.map((y, i) => ({ from: [i + 1, 0], to: [i + 1, y], color: "--plot-comparison" })),
      points: values.map((y, i) => ({ at: [i + 1, y], label: String(y), offset: [5, -8] })),
    });
    reading.textContent = `Weights ${coordinatePair([w, other])}. Variance terms ${w ** 2} and ${other ** 2}, covariance term ${display(cross)}. Weighted results ${coordinatePair(values)}. Total variance ${display(varianceOfCombination(covariance, [w, other]))}.`;
  }
  pairing.addEventListener("change", update);
  weight.addEventListener("input", update);
  update();
}
