import { mountCartesianPlot } from "./cartesian-plot.js";
import { mountVectorPlot } from "./vector-plot.js";
import { cubicModels, cubicValue, mixedCubicModels, mixedCubicValue } from "./taylor-models.js";

const show = value => Number(value.toFixed(6));

export function compareTaylorCurves(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare the tangent and the curvature correction</h3>
      <p>Approximate f(x) = 1 + 2x + x² + x³ near a chosen base a. Move left and right of the base. Compare signed errors, then halve the step.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="taylor-base">Base a <span data-taylor-base aria-hidden="true"></span></label>
      <input id="taylor-base" type="range" min="-0.5" max="0.5" step="0.25" value="0">
      <label for="taylor-step">Signed step h</label>
      <select id="taylor-step" class="lab-select"><option>-1</option><option>-0.5</option><option>-0.25</option><option>0</option><option>0.125</option><option>0.25</option><option selected>0.5</option><option>1</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Solid is the actual curve, dashed is the tangent prediction, and dotted is the quadratic prediction. All three meet at the base.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const base = container.querySelector("#taylor-base");
  const step = container.querySelector("#taylor-step");
  const label = container.querySelector("[data-taylor-base]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -1.5, maxX: 1.5, minY: -6, maxY: 12, xStep: 0.5, yStep: 4, yLabel: "Function value" });
  function update() {
    const a = base.valueAsNumber;
    const h = Number(step.value);
    const actual = cubicValue(a + h);
    const model = cubicModels(a, h);
    label.textContent = a;
    plot("x", ({ line, point }) => {
      for (let i = 0; i < 48; i++) {
        const left = -1.5 + i / 16;
        const right = -1.5 + (i + 1) / 16;
        line(left, cubicValue(left), right, cubicValue(right), { width: 2 });
        line(left, cubicModels(a, left - a).second, right, cubicModels(a, right - a).second, { color: "--good", dash: [1, 3] });
      }
      line(-1.5, cubicModels(a, -1.5 - a).first, 1.5, cubicModels(a, 1.5 - a).first, { color: "--plot-comparison", dash: [5, 3], width: 2 });
      point(a, cubicValue(a));
      point(a + h, actual);
      point(a + h, model.first, { fill: "--plot-comparison", radius: 3 });
      point(a + h, model.second, { fill: "--good", radius: 3 });
    });
    reading.textContent = `Actual ${show(actual)}. Linear ${show(model.first)}, signed error ${show(actual - model.first)}. Quadratic ${show(model.second)}, signed error ${show(actual - model.second)}. Each error is actual minus prediction.`;
  }
  base.addEventListener("input", update);
  step.addEventListener("change", update);
  update();
}

export function exploreMixedTaylorTerms(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Build a two-input approximation term by term</h3>
      <p>Start at (0, 0) on f(x, y) = 1 + 2x − y + x² + xy + 2y² + x²y. Move in one coordinate and then both. Notice which terms only appear when both coordinates move.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="taylor-dx">Horizontal step <span data-taylor-dx aria-hidden="true"></span></label>
      <input id="taylor-dx" type="range" min="-1" max="1" step="0.25" value="0.5">
      <label for="taylor-dy">Vertical step <span data-taylor-dy aria-hidden="true"></span></label>
      <input id="taylor-dy" type="range" min="-1" max="1" step="0.25" value="0.5">
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The arrow shows the displacement from the expansion point in input coordinates.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const x = container.querySelector("#taylor-dx");
  const y = container.querySelector("#taylor-dy");
  const labels = [container.querySelector("[data-taylor-dx]"), container.querySelector("[data-taylor-dy]")];
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 2);
  function update() {
    const dx = x.valueAsNumber;
    const dy = y.valueAsNumber;
    const model = mixedCubicModels(dx, dy);
    const actual = mixedCubicValue(dx, dy);
    labels[0].textContent = dx;
    labels[1].textContent = dy;
    plot({
      arrows: [{ to: [dx, dy], label: "Step" }],
      guides: [{ from: [dx, 0], to: [dx, dy] }, { from: [0, dy], to: [dx, dy] }],
    });
    reading.textContent = `Linear prediction ${show(model.first)}. Curvature correction ${show(model.quadraticChange)}, including mixed term ${show(dx * dy)}. Quadratic prediction ${show(model.second)}. Actual ${show(actual)}. Remaining signed error ${show(actual - model.second)}.`;
  }
  x.addEventListener("input", update);
  y.addEventListener("input", update);
  update();
}
