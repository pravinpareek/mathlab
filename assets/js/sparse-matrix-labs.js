import { coordinatePair } from "./matrix-diagram.js";
import { applyCSR, storageBytes, toCSR } from "./sparse-matrices.js";
import { scaledDifference, vectorNorm } from "./vector-distances.js";
import { mountVectorPlot } from "./vector-plot.js";

export function exploreCSRStorage(container) {
  const height = 4;
  const width = 5;
  container.innerHTML = `
    <div class="lab-intro"><h3>Store each nonzero and the position needed to find it</h3>
      <p>Toggle cells of the four-row matrix. Compare dense bytes with compressed sparse row (CSR) bytes. Index entries and row offsets use four bytes each.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="sparse-fill">Set up the matrix</label>
      <select id="sparse-fill" class="lab-select"><option value="three">Three nonzeros</option><option value="empty">All zeros</option><option value="full">All ones</option><option value="custom" disabled>Edited entries</option></select>
      <label for="sparse-value-bytes">Bytes per number</label>
      <select id="sparse-value-bytes" class="lab-select"><option>4</option><option>8</option></select>
      <p data-sparse-arrays></p>
    </div><figure class="lab-drawing">
      <table class="logic-table sparse-cells" aria-label="Toggle matrix entries">
        <thead><tr><td></td>${Array.from({ length: width }, (_, j) => `<th scope="col">${j}</th>`).join("")}</tr></thead>
        <tbody>${Array.from({ length: height }, (_, i) => `<tr><th scope="row">${i}</th>${Array.from({ length: width }, (_, j) =>
          `<td><button type="button" data-sparse-cell aria-label="Row ${i}, column ${j}"></button></td>`).join("")}</tr>`).join("")}</tbody>
      </table>
      <figcaption>Indices start at zero. An equal pair of successive row offsets marks an empty row.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const fill = container.querySelector("#sparse-fill");
  const valueBytes = container.querySelector("#sparse-value-bytes");
  const arrays = container.querySelector("[data-sparse-arrays]");
  const buttons = [...container.querySelectorAll("[data-sparse-cell]")];
  const reading = container.querySelector("[data-reading]");
  let entries;
  function update() {
    buttons.forEach((button, i) => {
      button.textContent = entries[i];
      button.setAttribute("aria-pressed", entries[i] === 1);
    });
    const denseRows = Array.from({ length: height }, (_, i) => entries.slice(i * width, (i + 1) * width));
    const sparse = toCSR(denseRows);
    const { dense, csr } = storageBytes(height, width, sparse.values.length, Number(valueBytes.value));
    arrays.textContent = `Column indices [${sparse.columns.join(", ")}]. Row offsets [${sparse.offsets.join(", ")}].`;
    const comparison = csr < dense ? "CSR uses fewer bytes." : csr === dense ? "The counts tie." : "Dense storage uses fewer bytes.";
    reading.textContent = `${sparse.values.length} nonzeros. Dense ${dense} bytes. CSR ${csr} bytes. ${comparison} Times an all-ones vector, the result is ${coordinatePair(applyCSR(sparse, Array(width).fill(1)))}.`;
  }
  function reset() {
    entries = buttons.map((_, i) => Number(fill.value === "full" || (fill.value === "three" && [1, 10, 19].includes(i))));
    update();
  }
  buttons.forEach((button, i) => button.addEventListener("click", () => {
    entries[i] = 1 - entries[i];
    fill.value = "custom";
    update();
  }));
  fill.addEventListener("change", reset);
  valueBytes.addEventListener("change", update);
  reset();
}

export function exploreSparseFeatureScales(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Change what one unit of difference means</h3>
      <p>A target request is (100 ms, 2 MB). A is (120 ms, 2 MB) and B is (110 ms, 5 MB). Divide each feature difference by its reference size before measuring distance.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="sparse-latency-ref">Latency reference</label>
      <select id="sparse-latency-ref" class="lab-select"><option value="5">5 ms</option><option value="10" selected>10 ms</option><option value="20">20 ms</option></select>
      <label for="sparse-payload-ref">Payload reference</label>
      <select id="sparse-payload-ref" class="lab-select"><option value="0.5">0.5 MB</option><option value="1" selected>1 MB</option><option value="2">2 MB</option><option value="4">4 MB</option></select>
      <label for="sparse-convert-unit"><span>Convert latency and its reference to seconds</span><input id="sparse-convert-unit" type="checkbox"></label>
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>The origin is the target. Axes are measured in reference steps, so distances can change when the reference sizes change.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const latency = container.querySelector("#sparse-latency-ref");
  const payload = container.querySelector("#sparse-payload-ref");
  const units = container.querySelector("#sparse-convert-unit");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 7);
  function update() {
    const unit = units.checked ? 1000 : 1;
    const scales = [Number(latency.value) / unit, Number(payload.value)];
    const origin = [0, 0];
    const target = [100 / unit, 2];
    const candidates = [[120 / unit, 2], [110 / unit, 5]].map(row => scaledDifference(row, target, scales));
    const [a, b] = candidates.map(row => vectorNorm(row));
    const format = value => Number(value.toFixed(3));
    const nearest = Math.abs(a - b) < 1e-10 ? "The distances tie." : a < b ? "A is nearer." : "B is nearer.";
    plot({
      points: [{ at: origin, label: "Target" }, ...candidates.map((at, i) => ({ at, label: i === 0 ? "A" : "B", color: "--good" }))],
      guides: candidates.map(to => ({ from: origin, to, color: "--plot-comparison" })),
    });
    reading.textContent = `References ${scales[0]} ${units.checked ? "s" : "ms"} and ${scales[1]} MB. Distances: A ${format(a)}, B ${format(b)} reference steps. ${nearest}`;
  }
  for (const control of [latency, payload, units]) control.addEventListener("change", update);
  update();
}
