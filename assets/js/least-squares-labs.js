import { fitDiagnostics } from "./least-squares.js";
import { coordinatePair } from "./matrix-diagram.js";
import { qrLeastSquares } from "./matrix-qr.js";
import { mountVectorPlot } from "./vector-plot.js";

export function exploreConstantProjection(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Fit a constant to two observations</h3>
      <p>Observations are y = (2, 4). A constant model predicts the same value c at both positions, so its prediction lies on the diagonal. Slide c and find where the residual meets this diagonal at a right angle.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="ls-constant">Trial constant <span data-ls-constant aria-hidden="true"></span></label>
      <input id="ls-constant" type="range" min="0" max="5" step="0.5" value="1.5">
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The diagonal is the space of constant predictions. The segment from the trial prediction to y is the residual.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const slider = container.querySelector("#ls-constant");
  const label = container.querySelector("[data-ls-constant]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 6);
  const observed = [2, 4];
  function update() {
    const c = slider.valueAsNumber;
    const { fitted, residual, dotProducts, sse } = fitDiagnostics([[1], [1]], observed, [c]);
    label.textContent = c;
    plot({
      guides: [
        { from: [-5, -5], to: [5, 5], color: "--plot-labels" },
        { from: fitted, to: observed, color: "--good", dashed: false, weight: 2 },
      ],
      points: [{ at: fitted, label: "Trial", color: "--plot-comparison" }, { at: observed, label: "y" }],
    });
    const result = dotProducts[0] === 0 ? "This is the closest constant prediction." : "The residual has a component along the diagonal.";
    reading.textContent = `Prediction ${coordinatePair(fitted)}. Residual ${coordinatePair(residual)}. Residual dot (1, 1) = ${dotProducts[0]}. Squared error ${sse}. ${result}`;
  }
  slider.addEventListener("input", update);
  update();
}

export function exploreResidualChecks(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Make both residual dot products vanish</h3>
      <p>Adjust the line for observations (0, 1), (1, 3), and (2, 2). Track the residual dotted with the constant column and with the input column. Then compare your trial with the best fit.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="ls-intercept">Intercept <span data-ls-intercept aria-hidden="true"></span></label>
      <input id="ls-intercept" type="range" min="-1" max="4" step="0.5" value="0">
      <label for="ls-slope">Slope <span data-ls-slope aria-hidden="true"></span></label>
      <input id="ls-slope" type="range" min="-1.5" max="2" step="0.5" value="1">
      <button class="button quiet" type="button" data-best-fit>Use least-squares fit</button>
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>Dots are observations, the solid line is your prediction, and vertical dashed segments represent residuals.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const intercept = container.querySelector("#ls-intercept");
  const slope = container.querySelector("#ls-slope");
  const labels = [container.querySelector("[data-ls-intercept]"), container.querySelector("[data-ls-slope]")];
  const plot = mountVectorPlot(container.querySelector("canvas"), 8);
  const reading = container.querySelector("[data-reading]");
  const design = [[1, 0], [1, 1], [1, 2]];
  const observed = [1, 3, 2];
  function update() {
    const coefficients = [intercept.valueAsNumber, slope.valueAsNumber];
    const { fitted, residual, dotProducts, sse } = fitDiagnostics(design, observed, coefficients);
    labels.forEach((label, i) => { label.textContent = coefficients[i]; });
    plot({
      guides: [
        { from: [0, fitted[0]], to: [2, fitted[2]], color: "--good", dashed: false, weight: 2 },
        ...observed.map((value, i) => ({ from: [i, fitted[i]], to: [i, value], color: "--plot-comparison" })),
      ],
      points: observed.map((value, i) => ({ at: [i, value], label: coordinatePair([i, value]) })),
    });
    const best = dotProducts.every(value => value === 0) ? " Both dot products are zero. This is the least-squares fit." : "";
    reading.textContent = `Residual ${coordinatePair(residual)}. Dot with constant column ${dotProducts[0]}. Dot with input column ${dotProducts[1]}. Squared error ${sse}.${best}`;
  }
  intercept.addEventListener("input", update);
  slope.addEventListener("input", update);
  container.querySelector("[data-best-fit]").addEventListener("click", () => {
    const [b0, b1] = qrLeastSquares(design, observed).coefficients;
    intercept.value = b0;
    slope.value = b1;
    update();
  });
  update();
}
