import { addVectors, featureCoordinates } from "./vector-coordinates.js";
import { mountVectorPlot } from "./vector-plot.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });
const pair = coordinates => "(" + coordinates.join(", ") + ")";

export function exploreVectorCoordinates(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Move an arrow by its signed components</h3>
      <p>Set the horizontal and vertical components. Then move the tail away from the origin and compare the new endpoint with the original displacement.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="vector-x">Horizontal component <span data-vector-component aria-hidden="true"></span></label>
        <input id="vector-x" type="range" min="-4" max="4" value="3">
        <label for="vector-y">Vertical component <span data-vector-component aria-hidden="true"></span></label>
        <input id="vector-y" type="range" min="-4" max="4" value="-2">
        <label for="vector-tail">Starting point</label>
        <select id="vector-tail" class="lab-select"><option value="origin">Origin (0, 0)</option><option value="shifted">Shifted (−1, 1)</option></select>
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The dashed steps show the signed coordinate changes. The solid arrow starts at the selected point and ends at B.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const horizontal = container.querySelector("#vector-x");
  const vertical = container.querySelector("#vector-y");
  const origin = container.querySelector("#vector-tail");
  const values = [...container.querySelectorAll("[data-vector-component]")];
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 6);
  function update() {
    const vector = [horizontal.valueAsNumber, vertical.valueAsNumber];
    const from = origin.value === "origin" ? [0, 0] : [-1, 1];
    const to = addVectors(from, vector);
    const turn = addVectors(from, [vector[0], 0]);
    values.forEach((value, i) => { value.textContent = vector[i]; });
    plot({
      guides: [{ from, to: turn }, { from: turn, to }],
      arrows: [{ from, to, label: "B" }],
      points: [{ at: from, color: "--plot-comparison", label: "A", offset: [5, 10] }],
    });
    reading.textContent = `Start A ${pair(from)}. Displacement ${pair(vector)}. Endpoint B ${pair(to)}.${vector.every(value => value === 0) ? " The zero vector leaves the endpoint at A." : ""}`;
  }
  horizontal.addEventListener("input", update);
  vertical.addEventListener("input", update);
  origin.addEventListener("change", update);
  update();
}

const requestA = { time: 0.12, payload: 2000, retries: 1 };
const requestB = { time: 0.15, payload: 1800, retries: 2 };
const retries = { key: "retries", label: "Retries", unit: "count", factor: 1 };
const schemes = {
  milliseconds: [{ key: "time", label: "Latency", unit: "ms", factor: 1000 }, { key: "payload", label: "Payload", unit: "MB", factor: 0.001 }, retries],
  seconds: [{ key: "time", label: "Latency", unit: "s", factor: 1 }, { key: "payload", label: "Payload", unit: "kB", factor: 1 }, retries],
};

export function alignFeatureCoordinates(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Align the coordinate order and units</h3>
      <p>Request A is recorded as 120 ms, 2 MB, and 1 retry. Request B is recorded as 0.15 s, 1,800 kB, and 2 retries. Choose a common representation, then switch the order for both requests.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="coordinate-order">Coordinate order</label>
        <select id="coordinate-order" class="lab-select"><option value="time">Latency, payload, retries</option><option value="payload">Payload, latency, retries</option></select>
        <label for="coordinate-units">Units for both requests</label>
        <select id="coordinate-units" class="lab-select"><option value="milliseconds">Milliseconds and megabytes</option><option value="seconds">Seconds and kilobytes</option></select>
        <p class="lab-assumption">File sizes here use decimal units. One megabyte equals 1,000 kilobytes.</p>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table" aria-label="Aligned feature vectors for two requests">
          <thead><tr><th scope="col">Coordinate</th><th scope="col">A</th><th scope="col">B</th></tr></thead>
          <tbody data-coordinate-rows></tbody>
        </table>
        <figcaption>Compare values within a row. Each row uses the same feature and unit for A and B.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const order = container.querySelector("#coordinate-order");
  const units = container.querySelector("#coordinate-units");
  const rows = container.querySelector("[data-coordinate-rows]");
  const reading = container.querySelector("[data-reading]");
  function update() {
    const original = schemes[units.value];
    const schema = order.value === "time" ? original : [original[1], original[0], original[2]];
    const a = featureCoordinates(requestA, schema);
    const b = featureCoordinates(requestB, schema);
    rows.innerHTML = schema.map(({ label, unit }, i) => `
      <tr><th scope="row">${label} (${unit})</th><td>${number.format(a[i])}</td><td>${number.format(b[i])}</td></tr>`).join("");
    const display = vector => pair(vector.map((value, i) => number.format(value) + (schema[i].unit === "count" ? "" : " " + schema[i].unit)));
    reading.textContent = `A = ${display(a)}. B = ${display(b)}. B is slower, has a smaller payload, and retried once more than A.`;
  }
  order.addEventListener("change", update);
  units.addEventListener("change", update);
  update();
}
