import { mountCartesianPlot } from "./cartesian-plot.js";
import { mountVectorPlot } from "./vector-plot.js";
import { compareCoordinateMoves, sliceRate, surfacePartials, surfaceSlice } from "./partial-derivatives.js";

const display = value => Number(value.toFixed(4));

export function inspectSurfaceSlice(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Cut a curve through a two-input function</h3>
      <p>For f(x, y) = x² + xy + 2y², choose which input varies. Compare the two slice slopes at the same point and see what happens when you change the fixed input.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="slice-axis">Vary this coordinate</label>
      <select id="slice-axis" class="lab-select"><option>x</option><option>y</option></select>
      <label for="slice-x">Base x <span data-slice-x aria-hidden="true"></span></label>
      <input id="slice-x" type="range" min="-2" max="2" step="0.5" value="1">
      <label for="slice-y">Base y <span data-slice-y aria-hidden="true"></span></label>
      <input id="slice-y" type="range" min="-2" max="2" step="0.5" value="2">
      <label for="slice-step">Secant step</label>
      <select id="slice-step" class="lab-select"><option>0.5</option><option selected>0.1</option><option>0.01</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The curve is the chosen slice. The dashed tangent marks the partial derivative at the base point.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const axis = container.querySelector("#slice-axis");
  const x = container.querySelector("#slice-x");
  const y = container.querySelector("#slice-y");
  const step = container.querySelector("#slice-step");
  const labels = [container.querySelector("[data-slice-x]"), container.querySelector("[data-slice-y]")];
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -3, maxX: 3, minY: -2, maxY: 30, xStep: 1, yStep: 8, yLabel: "Slice value" });
  function update() {
    const a = x.valueAsNumber;
    const b = y.valueAsNumber;
    const varyX = axis.value === "x";
    const center = varyX ? a : b;
    const fixed = varyX ? b : a;
    const fn = surfaceSlice(axis.value, fixed);
    const derivative = surfacePartials(a, b)[varyX ? 0 : 1];
    const h = Number(step.value);
    labels[0].textContent = a;
    labels[1].textContent = b;
    plot(axis.value, ({ line, point }) => {
      for (let i = 0; i < 60; i++) {
        const t = -3 + i / 10;
        const next = -3 + (i + 1) / 10;
        line(t, fn(t), next, fn(next), { width: 2 });
      }
      line(center - 0.5, fn(center) - derivative / 2, center + 0.5, fn(center) + derivative / 2, { width: 2, dash: [4, 3], color: "--good" });
      point(center, fn(center));
      point(center + h, fn(center + h), { fill: "--plot-comparison" });
    });
    reading.textContent = `At (${a}, ${b}), hold ${varyX ? "y" : "x"} = ${fixed} fixed. Slice value ${fn(center)}. Partial with respect to ${axis.value}: ${derivative}. Secant estimate ${display(sliceRate(axis.value, a, b, h))}.`;
  }
  x.addEventListener("input", update);
  y.addEventListener("input", update);
  axis.addEventListener("change", update);
  step.addEventListener("change", update);
  update();
}

export function compareSliceMoves(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare one-coordinate moves with a joint move</h3>
      <p>Start at (1, 1). Change the steps on x and y. Compare adding the two separate changes from the start with moving to the joint endpoint.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="slice-dx">Step on x <span data-slice-dx aria-hidden="true"></span></label>
      <input id="slice-dx" type="range" min="-1" max="1" step="0.25" value="0.5">
      <label for="slice-dy">Step on y <span data-slice-dy aria-hidden="true"></span></label>
      <input id="slice-dy" type="range" min="-1" max="1" step="0.25" value="0.5">
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The view shows input coordinates. X and Y are the separate moves from the start. J is the joint endpoint.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const dx = container.querySelector("#slice-dx");
  const dy = container.querySelector("#slice-dy");
  const labels = [container.querySelector("[data-slice-dx]"), container.querySelector("[data-slice-dy]")];
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 3);
  function update() {
    const h = dx.valueAsNumber;
    const k = dy.valueAsNumber;
    const start = [1, 1];
    const xEnd = [1 + h, 1];
    const yEnd = [1, 1 + k];
    const joint = [1 + h, 1 + k];
    const changes = compareCoordinateMoves(1, 1, h, k);
    labels[0].textContent = h;
    labels[1].textContent = k;
    plot({
      guides: [{ from: xEnd, to: joint }, { from: yEnd, to: joint }],
      arrows: [
        { from: start, to: xEnd, label: "X" },
        { from: start, to: yEnd, label: "Y", color: "--plot-comparison", offset: [-14, -7] },
      ],
      points: [{ at: joint, label: "J", color: "--good", offset: [6, 10] }],
    });
    reading.textContent = `Separate changes: x only ${display(changes.xOnly)}, y only ${display(changes.yOnly)}. Joint change ${display(changes.joint)}. Joint minus separate sum ${display(changes.interaction)}.`;
  }
  dx.addEventListener("input", update);
  dy.addEventListener("input", update);
  update();
}
