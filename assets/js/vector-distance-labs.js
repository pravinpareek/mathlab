import { scaledDifference, vectorDistance, vectorNorm } from "./vector-distances.js";
import { mountVectorPlot } from "./vector-plot.js";

const printed = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });
const format = value => printed.format(value);
const pair = values => `(${values.map(format).join(", ")})`;

export function compareDistancePaths(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Compare two routes between the same points</h3>
      <p>Start at A = (−1, −1) and move B. Compare the two lengths when both coordinates change, when just one changes, and when the points coincide.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="distance-x">B horizontal <span data-distance-x aria-hidden="true"></span></label>
        <input id="distance-x" type="range" min="-3" max="4" value="2">
        <label for="distance-y">B vertical <span data-distance-y aria-hidden="true"></span></label>
        <input id="distance-y" type="range" min="-3" max="4" value="3">
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The solid route follows the axes. The dashed route goes straight from A to B.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const x = container.querySelector("#distance-x");
  const y = container.querySelector("#distance-y");
  const xLabel = container.querySelector("[data-distance-x]");
  const yLabel = container.querySelector("[data-distance-y]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 5);
  const a = [-1, -1];
  function update() {
    const b = [x.valueAsNumber, y.valueAsNumber];
    const turn = [b[0], a[1]];
    const coincide = b.every((value, i) => value === a[i]);
    xLabel.textContent = b[0];
    yLabel.textContent = b[1];
    plot({
      arrows: [
        { from: a, to: turn, color: "--plot-trace" },
        { from: turn, to: b, color: "--plot-trace" },
        { from: a, to: b, color: "--good", dashed: true },
      ],
      points: [{ at: a, label: coincide ? "A = B" : "A" }, { at: b, label: coincide ? "" : "B" }],
    });
    const l1 = vectorDistance(b, a, "l1");
    const l2 = vectorDistance(b, a);
    reading.textContent = `A ${pair(a)} to B ${pair(b)}. Horizontal change ${b[0] - a[0]}, vertical change ${b[1] - a[1]}. Manhattan length ${format(l1)} units. Euclidean length ${format(l2)} units.`;
  }
  x.addEventListener("input", update);
  y.addEventListener("input", update);
  update();
}

export function compareScaledNeighbors(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Change which request looks closest</h3>
      <p>The target request has latency 100 ms and payload 2 MB. Request A has 130 ms and 2.1 MB. B has 105 ms and 4 MB. Change what counts as one step on either feature, then compare the candidates.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="latency-reference">Latency per reference step</label>
        <select id="latency-reference" class="lab-select"><option value="5">5 ms</option><option value="10">10 ms</option><option value="20" selected>20 ms</option><option value="40">40 ms</option></select>
        <label for="payload-reference">Payload per reference step</label>
        <select id="payload-reference" class="lab-select"><option value="0.5">0.5 MB</option><option value="1" selected>1 MB</option><option value="2">2 MB</option><option value="4">4 MB</option></select>
        <label for="neighbor-metric">Distance rule</label>
        <select id="neighbor-metric" class="lab-select"><option value="l2">Euclidean</option><option value="l1">Manhattan</option></select>
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The target is at the origin. Horizontal and vertical axes measure latency and payload differences in their respective reference steps.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const latency = container.querySelector("#latency-reference");
  const payload = container.querySelector("#payload-reference");
  const metric = container.querySelector("#neighbor-metric");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 7);
  const target = [100, 2];
  function update() {
    const scales = [Number(latency.value), Number(payload.value)];
    const a = scaledDifference([130, 2.1], target, scales);
    const b = scaledDifference([105, 4], target, scales);
    const first = vectorNorm(a, metric.value);
    const second = vectorNorm(b, metric.value);
    const nearest = first < second ? "A is closer." : first > second ? "B is closer." : "The distances tie.";
    plot({
      guides: [{ from: [0, 0], to: a, color: "--plot-trace" }, { from: [0, 0], to: b, color: "--plot-comparison" }],
      points: [{ at: [0, 0], label: "Target" }, { at: a, label: "A", color: "--plot-trace" }, { at: b, label: "B", color: "--plot-comparison" }],
    });
    reading.textContent = `Scaled A ${pair(a)} has distance ${format(first)}. Scaled B ${pair(b)} has distance ${format(second)}. ${nearest}`;
  }
  for (const control of [latency, payload, metric]) control.addEventListener("change", update);
  update();
}
