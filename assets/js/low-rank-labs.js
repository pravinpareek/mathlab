import { reconstructFromAxes, singularEnergy } from "./low-rank.js";

const axes = [
  [0.5, 0.5, 0.5, 0.5], [0.5, 0.5, -0.5, -0.5],
  [0.5, -0.5, 0.5, -0.5], [0.5, -0.5, -0.5, 0.5],
];
const spectra = { steep: [8, 4, 2, 1], flat: [4, 4, 4, 4], two: [8, 4, 0, 0] };
const display = value => Number(value.toFixed(3));

function renderMatrix(table, matrix) {
  table.innerHTML = `<tbody>${matrix.map(row => `<tr>${row.map(value =>
    `<td style="--cell-strength: ${Math.min(80, 20 * Math.abs(value))}%" data-sign="${value < 0 ? "negative" : "positive"}">${value}</td>`,
  ).join("")}</tr>`).join("")}</tbody>`;
}

export function compareTruncatedMatrices(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Reconstruct a matrix one pattern at a time</h3>
      <p>This matrix has singular values 8, 4, 2, and 1. Add or remove components and compare the reconstructed entries with the original.</p></div>
    <div class="lab-controls">
      <label for="truncate-rank">Components kept <span data-truncate-rank aria-hidden="true"></span></label>
      <input id="truncate-rank" type="range" min="0" max="4" value="1">
    </div>
    <div class="lab-layout">
      <figure class="lab-drawing"><figcaption id="truncate-original">Original matrix</figcaption><table class="logic-table matrix-tile" aria-labelledby="truncate-original"></table></figure>
      <figure class="lab-drawing"><figcaption id="truncate-rebuilt">Reconstructed matrix</figcaption><table class="logic-table matrix-tile" aria-labelledby="truncate-rebuilt"></table></figure>
    </div><p class="lab-reading" role="status" data-reading></p>`;
  const rank = container.querySelector("#truncate-rank");
  const label = container.querySelector("[data-truncate-rank]");
  const reading = container.querySelector("[data-reading]");
  const [original, rebuilt] = container.querySelectorAll("table");
  const spectrum = spectra.steep;
  renderMatrix(original, reconstructFromAxes(axes, spectrum, axes, 4));
  function update() {
    const k = rank.valueAsNumber;
    const { lost, fraction } = singularEnergy(spectrum, k);
    renderMatrix(rebuilt, reconstructFromAxes(axes, spectrum, axes, k));
    label.textContent = k;
    reading.textContent = `Rank ${k}. Retained squared magnitude ${display(100 * fraction)}%. Squared Frobenius error ${lost}. Frobenius error ${display(Math.sqrt(lost))}.`;
  }
  rank.addEventListener("input", update);
  update();
}

export function chooseRankBudget(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Choose the first rank that meets an error budget</h3>
      <p>Compare three spectra for a 20 × 10 matrix. Any singular values beyond the four listed here are zero. Pick the minimum fraction of squared magnitude to retain.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="rank-spectrum">Singular values</label>
      <select id="rank-spectrum" class="lab-select"><option value="steep">8, 4, 2, 1</option><option value="flat">4, 4, 4, 4</option><option value="two">8, 4, 0, 0</option></select>
      <label for="rank-magnitude">Retention target</label>
      <select id="rank-magnitude" class="lab-select"><option value="0.75">75%</option><option value="0.9" selected>90%</option><option value="0.99">99%</option><option value="1">100%</option></select>
    </div><figure class="lab-drawing" data-rank-chart></figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const select = container.querySelector("#rank-spectrum");
  const target = container.querySelector("#rank-magnitude");
  const reading = container.querySelector("[data-reading]");
  const chart = container.querySelector("[data-rank-chart]");
  function update() {
    const spectrum = spectra[select.value];
    const threshold = Number(target.value);
    const results = spectrum.map((_, i) => singularEnergy(spectrum, i + 1));
    const k = results.findIndex(({ fraction }) => fraction >= threshold) + 1;
    chart.innerHTML = results.map(({ fraction }, i) => `<div class="rank-progress">
      <label for="rank-meter-${i}">Rank ${i + 1}</label><progress id="rank-meter-${i}" value="${fraction}" max="1"></progress>
      <span>${display(fraction * 100)}%</span></div>`).join("");
    reading.textContent = `First qualifying rank ${k}. Squared error ${results[k - 1].lost}. Storing U, singular values, and V separately uses ${31 * k} numbers, compared with 200 in the dense matrix.`;
  }
  select.addEventListener("change", update);
  target.addEventListener("change", update);
  update();
}
