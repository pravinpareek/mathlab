import { mountCartesianPlot } from "./cartesian-plot.js";
import { endpointIntegral, movingAccumulation } from "./fundamental-calculus.js";

const display = value => Number(value.toFixed(5));

function trace(fn, a, b, count = 40) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const x = a + (i / count) * (b - a);
    return [x, fn(x)];
  });
}

function shadeSigned(shade, fn, a, b) {
  if (a < Math.min(b, 1)) shade(trace(fn, a, Math.min(b, 1)), { baseline: 0, fill: "--wrong-bg" });
  if (Math.max(a, 1) < b) shade(trace(fn, Math.max(a, 1), b), { baseline: 0 });
}

export function followAccumulationSlope(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Read the local rate from accumulated change</h3>
      <p>Let r(t) = t − 1 and accumulate from zero to x. Move x, then shrink the signed probe step h. The average rate over this short window approaches the instantaneous rate at x.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="ftc-stop">Upper endpoint x <span data-ftc-stop aria-hidden="true"></span></label>
      <input id="ftc-stop" type="range" min="0.5" max="3.5" step="0.25" value="2">
      <label for="ftc-probe">Signed probe step h</label>
      <select id="ftc-probe" class="lab-select"><option>-0.5</option><option>-0.1</option><option>-0.01</option><option>0.01</option><option>0.1</option><option selected>0.5</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Shading accumulates the rate from 0 to x. Vertical marks show the narrower interval between x and x + h.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const stop = container.querySelector("#ftc-stop");
  const probe = container.querySelector("#ftc-probe");
  const label = container.querySelector("[data-ftc-stop]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 4, minY: -1.5, maxY: 3.5, xStep: 1, yStep: 1, yLabel: "Rate r(t)" });
  const rate = t => t - 1;
  function update() {
    const x = stop.valueAsNumber;
    const h = Number(probe.value);
    const { value, change, average, rate: local } = movingAccumulation(x, h);
    label.textContent = x;
    plot("t", ({ line, point, shadeToBaseline }) => {
      shadeSigned(shadeToBaseline, rate, 0, x);
      line(0, 0, 4, 0, { color: "--plot-labels" });
      line(0, rate(0), 4, rate(4), { width: 2 });
      line(x, 0, x, rate(x), { color: "--good", width: 2 });
      line(x + h, 0, x + h, rate(x + h), { color: "--plot-comparison", width: 2, dash: [4, 3] });
      point(x, rate(x), { fill: "--good" });
      point(x + h, rate(x + h), { fill: "--plot-comparison" });
    });
    reading.textContent = `Accumulation at x is ${display(value)}. Signed change from x to x + h is ${display(change)}. Change divided by h is ${display(average)}. Local rate at x is ${display(local)}.`;
  }
  stop.addEventListener("input", update);
  probe.addEventListener("change", update);
  update();
}

export function subtractAntiderivativeEndpoints(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Subtract endpoints and change the antiderivative’s constant</h3>
      <p>The rate is r(t) = t² − 1. Set the start and end independently. Then add a constant C to the antiderivative and compare the individual values and their difference.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="ftc-start">Start a <span data-ftc-a aria-hidden="true"></span></label>
      <input id="ftc-start" type="range" min="0" max="3" step="0.5" value="0">
      <label for="ftc-end">End b <span data-ftc-b aria-hidden="true"></span></label>
      <input id="ftc-end" type="range" min="0" max="3" step="0.5" value="2">
      <label for="ftc-offset">Constant C <span data-ftc-c aria-hidden="true"></span></label>
      <input id="ftc-offset" type="range" min="-2" max="3" value="0">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Shading marks the signed rate between the two endpoints. The endpoint calculation supplies the direction of travel.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const controls = ["#ftc-start", "#ftc-end", "#ftc-offset"].map(id => container.querySelector(id));
  const labels = ["[data-ftc-a]", "[data-ftc-b]", "[data-ftc-c]"].map(key => container.querySelector(key));
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 3, minY: -1.5, maxY: 8.5, xStep: 1, yStep: 2, yLabel: "Rate r(t)" });
  const rate = t => t * t - 1;
  function update() {
    const [a, b, offset] = controls.map(input => input.valueAsNumber);
    const primitive = t => t ** 3 / 3 - t + offset;
    const vertices = trace(rate, 0, 3);
    labels.forEach((label, i) => { label.textContent = controls[i].value; });
    plot("t", ({ line, point, shadeToBaseline }) => {
      shadeSigned(shadeToBaseline, rate, Math.min(a, b), Math.max(a, b));
      line(0, 0, 3, 0, { color: "--plot-labels" });
      for (let i = 1; i < vertices.length; i++) line(...vertices[i - 1], ...vertices[i], { width: 2 });
      point(a, rate(a), { fill: "--plot-comparison" });
      point(b, rate(b), { fill: "--good" });
    });
    const order = a === b ? "Equal endpoints give zero." : a > b ? "The endpoints are reversed, so the sign is reversed relative to the forward interval." : "";
    reading.textContent = `F(a) = ${display(primitive(a))}. F(b) = ${display(primitive(b))}. Difference F(b) − F(a) = ${display(endpointIntegral(primitive, a, b))}. ${order}`;
  }
  for (const control of controls) control.addEventListener("input", update);
  update();
}
