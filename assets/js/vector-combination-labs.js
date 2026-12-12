import { addVectors } from "./vector-coordinates.js";
import { linearCombination, scaleVector } from "./vector-combinations.js";
import { mountVectorPlot } from "./vector-plot.js";

const numeric = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const pair = values => `(${values.map(value => numeric.format(value)).join(", ")})`;
const colors = { u: "--plot-trace", v: "--plot-comparison", sum: "--good" };
const legend = '<span class="vector-key"><span>u or scaled u</span><span>v or scaled v</span><span>Result</span></span>';

export function exploreHeadToTail(container) {
  const controls = [["u-x", "u horizontal", 2], ["u-y", "u vertical", 1], ["v-x", "v horizontal", -1], ["v-y", "v vertical", 2]];
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Follow two moves to one endpoint</h3>
      <p>Follow u and then v. Swap the order and compare the endpoint. Try setting v to the opposite of u.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        ${controls.map(([id, label, value]) => `<label for="${id}">${label} <span data-combination-value aria-hidden="true"></span></label>
          <input id="${id}" type="range" min="-3" max="3" value="${value}">`).join("")}
        <label for="addition-order">Arrow to draw first</label>
        <select id="addition-order" class="lab-select"><option value="u">u, then v</option><option value="v">v, then u</option></select>
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>${legend}The second arrow begins at the tip of the first. The result begins at the origin.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const inputs = controls.map(([id]) => container.querySelector("#" + id));
  const labels = [...container.querySelectorAll("[data-combination-value]")];
  const order = container.querySelector("#addition-order");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 7);
  function update() {
    const coordinates = inputs.map(input => input.valueAsNumber);
    const u = coordinates.slice(0, 2);
    const v = coordinates.slice(2);
    const sum = addVectors(u, v);
    const first = order.value === "u" ? u : v;
    const second = order.value === "u" ? "v" : "u";
    labels.forEach((label, i) => { label.textContent = coordinates[i]; });
    plot({ arrows: [
      { to: sum, color: colors.sum, dashed: true },
      { to: first, color: colors[order.value] },
      { from: first, to: sum, color: colors[second] },
    ] });
    const zero = sum.every(value => value === 0) ? " The moves cancel." : "";
    reading.textContent = `First ${order.value} to ${pair(first)}, then ${second} to ${pair(sum)}. The net move u + v is ${pair(sum)}.${zero}`;
  }
  for (const input of inputs) input.addEventListener("input", update);
  order.addEventListener("change", update);
  update();
}

export function exploreVectorMixtures(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Stay between two vectors or leave the segment</h3>
      <p>Blend u = (2, 0) and v = (0, 3). Then switch to independent weights. Try a negative weight and see which component reverses.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="mixture-mode">Weight rule</label>
        <select id="mixture-mode" class="lab-select"><option value="blend">Blend with nonnegative weights adding to 1</option><option value="signed">Choose both weights independently</option></select>
        <label for="mixture-a">Weight a on u <span data-mixture-a aria-hidden="true"></span></label>
        <input id="mixture-a" type="range" min="0" max="1" step="0.25" value="0.25">
        <label for="mixture-b">Weight b on v <span data-mixture-b aria-hidden="true"></span></label>
        <input id="mixture-b" type="range" min="-1" max="2" step="0.25" value="0.75" disabled>
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>${legend}The dashed line between the original tips marks the possible blends.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const mode = container.querySelector("#mixture-mode");
  const aInput = container.querySelector("#mixture-a");
  const bInput = container.querySelector("#mixture-b");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 7);
  const u = [2, 0];
  const v = [0, 3];
  function update() {
    const blend = mode.value === "blend";
    const a = blend ? Math.max(0, Math.min(1, aInput.valueAsNumber)) : aInput.valueAsNumber;
    aInput.min = blend ? 0 : -1;
    aInput.max = blend ? 1 : 2;
    aInput.value = a;
    bInput.disabled = blend;
    if (blend) bInput.value = 1 - a;
    const b = bInput.valueAsNumber;
    const first = scaleVector(u, a);
    const result = linearCombination(u, a, v, b);
    const total = a + b;
    const interpretation = total !== 1 ? "The weights do not sum to one."
      : a >= 0 && b >= 0 ? "The result lies on the segment between the two tips." : "The result extends the line beyond that segment.";
    container.querySelector("[data-mixture-a]").textContent = numeric.format(a);
    container.querySelector("[data-mixture-b]").textContent = numeric.format(b);
    plot({
      guides: [{ from: u, to: v, color: "--plot-labels" }],
      arrows: [{ to: first, color: colors.u }, { from: first, to: result, color: colors.v }, { to: result, color: colors.sum, dashed: true }],
      points: [{ at: u, color: "--plot-trace", label: "u" }, { at: v, color: "--plot-comparison", label: "v" }],
    });
    reading.textContent = `a u + b v = ${pair(result)}. The weights sum to ${numeric.format(total)}. ${interpretation}`;
  }
  mode.addEventListener("change", update);
  aInput.addEventListener("input", update);
  bInput.addEventListener("input", update);
  update();
}
