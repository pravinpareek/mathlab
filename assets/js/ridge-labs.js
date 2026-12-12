import { mountCartesianPlot } from "./cartesian-plot.js";
import { ridgeDemonstration, ridgeMode } from "./ridge.js";

const number = value => Number(value.toFixed(4));

export function compareRidgeDirections(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Shrink a weak coefficient more than a strong one</h3>
      <p>The target has coordinates (4, 1) in the left singular directions. The strong singular value is 2. Change the weak value and the penalty, then compare each coefficient with its unpenalized value.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="ridge-weak">Weak singular value</label>
      <select id="ridge-weak" class="lab-select"><option>0</option><option>0.1</option><option selected>0.5</option><option>1</option></select>
      <label for="ridge-lambda">Penalty λ</label>
      <select id="ridge-lambda" class="lab-select"><option selected>0</option><option>0.25</option><option>1</option><option>4</option></select>
    </div><figure class="lab-drawing">
      <div class="rank-progress"><label for="ridge-retain-strong">Strong</label><progress id="ridge-retain-strong" max="1"></progress><span data-ridge-strong></span></div>
      <div class="rank-progress"><label for="ridge-retain-weak">Weak</label><progress id="ridge-retain-weak" max="1"></progress><span data-ridge-retention></span></div>
      <figcaption>The bars show the fractions of the unpenalized coefficients that ridge retains when a direction is identifiable.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const weak = container.querySelector("#ridge-weak");
  const penalty = container.querySelector("#ridge-lambda");
  const reading = container.querySelector("[data-reading]");
  const meters = [...container.querySelectorAll("progress")];
  const labels = [container.querySelector("[data-ridge-strong]"), container.querySelector("[data-ridge-retention]")];
  function update() {
    const sigma = Number(weak.value);
    const lambda = Number(penalty.value);
    const results = [ridgeMode(2, 4, lambda), ridgeMode(sigma, 1, lambda)];
    results.forEach(({ retention }, i) => {
      meters[i].hidden = retention === null;
      meters[i].value = retention ?? 0;
      labels[i].textContent = retention === null ? "No fit direction" : number(100 * retention) + "%";
    });
    const special = sigma !== 0 ? "" : lambda === 0
      ? " The weak coefficient is unconstrained by least squares. Zero is the minimum-norm choice."
      : " The weak coefficient cannot help the fit, so the penalty sets it to zero.";
    reading.textContent = `Strong coefficient ${number(results[0].coefficient)}. Weak coefficient ${number(results[1].coefficient)}.${special}`;
  }
  weak.addEventListener("change", update);
  penalty.addEventListener("change", update);
  update();
}

export function compareRidgeErrors(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare training error with a held-out check</h3>
      <p>Training inputs are −1 and 1. Their observed slope is 2 plus a chosen error. The intercept stays 3. A held-out point at x = 2 has true value 7. Try the error-free case as well as both directions of slope error.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="ridge-data-error">Error added to training slope</label>
      <select id="ridge-data-error" class="lab-select"><option value="2">+2</option><option value="0">0</option><option value="-2">−2</option></select>
      <label for="ridge-trial-penalty">Penalty λ <span data-ridge-trial aria-hidden="true"></span></label>
      <input id="ridge-trial-penalty" type="range" min="0" max="4" step="0.5" value="0">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The dashed curve shows training squared error. The solid curve shows held-out squared error. Dots mark the selected penalty.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const noise = container.querySelector("#ridge-data-error");
  const penalty = container.querySelector("#ridge-trial-penalty");
  const label = container.querySelector("[data-ridge-trial]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 4, xStep: 1, maxY: 16, yStep: 4, yLabel: "Squared error" });
  function update() {
    const lambda = penalty.valueAsNumber;
    const error = Number(noise.value);
    const fit = ridgeDemonstration(lambda, error);
    label.textContent = lambda;
    const curve = Array.from({ length: 41 }, (_, i) => ridgeDemonstration(i / 10, error));
    plot("Penalty λ", ({ line, point }) => {
      for (let i = 1; i < curve.length; i++) {
        line((i - 1) / 10, curve[i - 1].trainingError, i / 10, curve[i].trainingError, { color: "--plot-comparison", width: 2, dash: [3, 2] });
        line((i - 1) / 10, curve[i - 1].heldOutError, i / 10, curve[i].heldOutError, { width: 2 });
      }
      point(lambda, fit.trainingError, { fill: "--plot-comparison" });
      point(lambda, fit.heldOutError);
    });
    reading.textContent = `Intercept 3, fitted slope ${number(fit.slope)}. Training squared error ${number(fit.trainingError)}. Held-out squared error ${number(fit.heldOutError)}.`;
  }
  noise.addEventListener("change", update);
  penalty.addEventListener("input", update);
  update();
}
