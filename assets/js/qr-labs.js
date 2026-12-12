import { coordinatePair } from "./matrix-diagram.js";
import { qrLeastSquares } from "./matrix-qr.js";
import { dotProduct } from "./vector-alignment.js";
import { vectorNorm } from "./vector-distances.js";
import { mountVectorPlot } from "./vector-plot.js";
import { projectOnto } from "./vector-projections.js";

export function buildOrthogonalBasis(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Remove the part that overlaps the first direction</h3>
      <p>Keep a₁ = (1, 1) and change a₂. Observe the residual a₂ − p, then move a₂ onto the line through a₁.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="qr-x">a₂ horizontal <span data-qr-x aria-hidden="true"></span></label>
      <input id="qr-x" type="range" min="-3" max="3" value="2">
      <label for="qr-y">a₂ vertical <span data-qr-y aria-hidden="true"></span></label>
      <input id="qr-y" type="range" min="-3" max="3" value="0">
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>p is the projection of a₂ onto a₁. The arrow from p to a₂ is the residual that provides the new direction.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const x = container.querySelector("#qr-x");
  const y = container.querySelector("#qr-y");
  const labels = [container.querySelector("[data-qr-x]"), container.querySelector("[data-qr-y]")];
  const plot = mountVectorPlot(container.querySelector("canvas"), 4);
  const reading = container.querySelector("[data-reading]");
  const first = [1, 1];
  function update() {
    const second = [x.valueAsNumber, y.valueAsNumber];
    labels.forEach((label, i) => { label.textContent = second[i]; });
    const { projection, residual } = projectOnto(second, first);
    const length = vectorNorm(residual);
    plot({
      guides: [{ from: [-3.5, -3.5], to: [3.5, 3.5], color: "--plot-labels" }],
      arrows: [
        { to: second, label: "a₂" },
        { to: projection, label: "p", color: "--plot-labels", offset: [-12, 10] },
        { from: projection, to: second, color: "--good" },
      ],
    });
    const text = length === 0 ? "The residual is zero. These columns cannot supply a second orthonormal direction."
      : `Normalize the residual to get q₂ = ${coordinatePair(residual.map(value => value / length))}.`;
    reading.textContent = `a₂ = ${coordinatePair(second)}. Projection ${coordinatePair(projection)}, residual ${coordinatePair(residual)}. Its dot product with a₁ is ${dotProduct(first, residual)}. ${text}`;
  }
  x.addEventListener("input", update);
  y.addEventListener("input", update);
  update();
}

export function fitWithQR(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Fit a line by resolving coordinates</h3>
      <p>The three inputs are 0, 1, and 2. Change the middle observation while the endpoints stay fixed. Watch the fit coordinates Qᵀy, slope, and squared error.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="qr-middle">Middle observation <span data-qr-middle aria-hidden="true"></span></label>
      <input id="qr-middle" type="range" min="0" max="5" step="0.5" value="1">
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The dots are observations. The solid line is the fit and the dashed vertical segments are residuals.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const slider = container.querySelector("#qr-middle");
  const label = container.querySelector("[data-qr-middle]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 6);
  const design = [[1, 0], [1, 1], [1, 2]];
  const format = value => Number(value.toFixed(4));
  function update() {
    const middle = slider.valueAsNumber;
    const y = [1, middle, 4];
    const { coordinates, coefficients, fitted, residual } = qrLeastSquares(design, y);
    label.textContent = middle;
    plot({
      guides: [
        { from: [0, fitted[0]], to: [2, fitted[2]], color: "--good", weight: 2.5, dashed: false },
        ...y.map((value, i) => ({ from: [i, fitted[i]], to: [i, value], color: "--plot-comparison" })),
      ],
      points: y.map((value, i) => ({ at: [i, value], label: "( " + i + ", " + value + " )" })),
    });
    reading.textContent = `Qᵀy = ${coordinatePair(coordinates)}. Intercept ${format(coefficients[0])}, slope ${format(coefficients[1])}. Fitted values ${coordinatePair(fitted)}. Squared residual length ${format(dotProduct(residual, residual))}.`;
  }
  slider.addEventListener("input", update);
  update();
}
