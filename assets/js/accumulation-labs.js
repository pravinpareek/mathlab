import { mountCartesianPlot } from "./cartesian-plot.js";
import { riemannRectangles, twoStageFlow } from "./accumulated-change.js";

const number = value => Number(value.toFixed(5));

export function compareRectangleSums(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Approximate a changing rate with rectangles</h3>
      <p>Over the first two minutes, sample each subinterval at its left edge, midpoint, or right edge. Compare the sums as you add more rectangles.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="rectangle-rate">Rate in liters per minute</label>
      <select id="rectangle-rate" class="lab-select"><option value="square">t²</option><option value="linear">1 + t</option></select>
      <label for="rectangle-rule">Sample position</label>
      <select id="rectangle-rule" class="lab-select"><option value="left">Left edge</option><option value="midpoint">Midpoint</option><option value="right">Right edge</option></select>
      <label for="rectangle-count">Rectangles <span data-rectangle-count aria-hidden="true"></span></label>
      <input id="rectangle-count" type="range" min="1" max="24" value="4">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Each rectangle has a width in minutes and height in liters per minute. The curve shows the actual rate.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const rate = container.querySelector("#rectangle-rate");
  const rule = container.querySelector("#rectangle-rule");
  const count = container.querySelector("#rectangle-count");
  const label = container.querySelector("[data-rectangle-count]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 2, maxY: 4.5, xStep: 0.5, yStep: 1, yLabel: "Rate (L/min)" });
  function update() {
    const n = count.valueAsNumber;
    const fn = rate.value === "square" ? t => t ** 2 : t => 1 + t;
    const exact = rate.value === "square" ? 8 / 3 : 4;
    const { width, rectangles, sum } = riemannRectangles(fn, 0, 2, n, rule.value);
    label.textContent = n;
    plot("Time (min)", ({ line, rectangle }) => {
      for (const { x0, x1, height } of rectangles) rectangle(x0, 0, x1, height);
      for (let i = 0; i < 40; i++) line(i / 20, fn(i / 20), (i + 1) / 20, fn((i + 1) / 20), { width: 2 });
    });
    const exactText = rate.value === "square" ? "8/3" : "4";
    reading.textContent = `Width ${number(width)} min. Estimated accumulation ${number(sum)} L. Exact accumulation ${exactText} L. Estimate minus exact ${number(sum - exact)} L.`;
  }
  count.addEventListener("input", update);
  rate.addEventListener("change", update);
  rule.addEventListener("change", update);
  update();
}

export function compareSignedFlow(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare net change with total movement</h3>
      <p>Water flows in at 2 L/min for two minutes, then flows out at your selected rate. Move the stop time and find a case where the net change is zero even though water moved.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="signed-flow-rate">Outflow magnitude <span data-flow-rate aria-hidden="true"></span></label>
      <input id="signed-flow-rate" type="range" min="0" max="3" step="0.5" value="1">
      <label for="signed-flow-time">Stop time <span data-flow-time aria-hidden="true"></span></label>
      <input id="signed-flow-time" type="range" min="0" max="4" step="0.5" value="4">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Upward and downward rates contribute with different signs to the net change.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const rate = container.querySelector("#signed-flow-rate");
  const time = container.querySelector("#signed-flow-time");
  const labels = [container.querySelector("[data-flow-rate]"), container.querySelector("[data-flow-time]")];
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 4, minY: -3.5, maxY: 2.5, xStep: 1, yStep: 1, yLabel: "Signed rate (L/min)" });
  function update() {
    const out = rate.valueAsNumber;
    const until = time.valueAsNumber;
    const result = twoStageFlow(until, out);
    labels[0].textContent = out + " L/min";
    labels[1].textContent = until + " min";
    plot("Time (min)", ({ line, rectangle }) => {
      rectangle(0, 0, Math.min(until, 2), 2);
      if (until > 2) rectangle(2, 0, until, -out, { fill: "--wrong-bg", outline: "--wrong" });
      line(0, 0, 4, 0, { color: "--plot-labels" });
      line(0, 2, 2, 2, { width: 2 });
      line(2, -out, 4, -out, { width: 2, color: "--wrong" });
    });
    reading.textContent = `Inflow ${result.inflowAmount} L. Outflow ${result.outflowAmount} L. Net change ${result.net} L. Total moved ${result.total} L.`;
  }
  rate.addEventListener("input", update);
  time.addEventListener("input", update);
  update();
}
