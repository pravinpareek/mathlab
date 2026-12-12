import { mountCartesianPlot } from "./cartesian-plot.js";
import { attend, dimensionDuel } from "./scaled-attention.js";

const fmt = value => Number(value.toFixed(4));
const names = ["A", "B", "C"];
const keys = [[1, 0], [0, 1], [1, 1]];
const values = [[6, 0], [0, 6], [3, 3]];

export function traceAttentionMix(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Trace a query from dot products to a value mixture</h3>
      <p>The keys A, B, and C are (1, 0), (0, 1), and (1, 1). Change the two query coordinates. Then restrict which keys are visible using a prefix mask that admits only the current and previous positions.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="attention-qx">First query coordinate <span data-qx aria-hidden="true"></span></label>
      <input id="attention-qx" type="range" min="-2" max="3" step="0.5" value="2">
      <label for="attention-qy">Second query coordinate <span data-qy aria-hidden="true"></span></label>
      <input id="attention-qy" type="range" min="-2" max="3" step="0.5" value="1">
      <label for="attention-prefix">Visible positions</label>
      <select id="attention-prefix" class="lab-select"><option value="1">A only</option><option value="2">A and B</option><option value="3" selected>A, B, and C</option></select>
    </div><figure class="lab-drawing">
      <table class="logic-table" aria-label="Attention dot products, scaled logits, and weights">
        <thead><tr><th scope="col">Key</th><th scope="col">Dot</th><th scope="col">Scaled</th><th scope="col">Weight</th></tr></thead>
        <tbody data-keys></tbody>
      </table>
      <figcaption>Value vectors in key order are (6, 0), (0, 6), and (3, 3). The output weights those vectors by the final column.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const x = container.querySelector("#attention-qx");
  const y = container.querySelector("#attention-qy");
  const prefix = container.querySelector("#attention-prefix");
  function render() {
    const query = [x.valueAsNumber, y.valueAsNumber];
    const visible = Number(prefix.value);
    const { dots, logits, weights, output } = attend(query, keys, values, keys.map((_, i) => i < visible));
    container.querySelector("[data-qx]").textContent = x.value;
    container.querySelector("[data-qy]").textContent = y.value;
    container.querySelector("[data-keys]").innerHTML = names.map((name, i) =>
      `<tr><th scope="row">${name}</th><td>${fmt(dots[i])}</td><td>${i < visible ? fmt(logits[i]) : "Masked"}</td><td>${fmt(weights[i])}</td></tr>`).join("");
    container.querySelector("[data-reading]").textContent =
      `Dots [${dots.map(fmt).join(", ")}]. Weights [${weights.map(fmt).join(", ")}]. Output (${output.map(fmt).join(", ")}). ${3 - visible} masked.`;
  }
  x.addEventListener("input", render);
  y.addEventListener("input", render);
  prefix.addEventListener("change", render);
  render();
}

const dimensions = [1, 4, 16, 64, 256, 1024];
const weightLabel = value => value.toFixed(6);

export function compareAttentionScaling(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare weights when the raw gap grows with dimension</h3>
      <p>This controlled example has two keys. Their raw score gap is the multiplier times the square root of the key dimension. Change dimension and gap. Compare the first key's weight with and without standard scaling.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="attention-dimension">Key dimension</label>
      <select id="attention-dimension" class="lab-select">${dimensions.map((d, i) =>
        `<option value="${i}"${d === 64 ? " selected" : ""}>${d}</option>`).join("")}</select>
      <label for="attention-gap-multiplier">Gap multiplier <span data-multiplier aria-hidden="true"></span></label>
      <input id="attention-gap-multiplier" type="range" min="0" max="2" step="0.25" value="1">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid curve uses raw scores. The dashed curve uses scaled scores. Dimensions are on a logarithmic axis.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const dimension = container.querySelector("#attention-dimension");
  const multiplier = container.querySelector("#attention-gap-multiplier");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0, maxX: 5, minY: 0.45, maxY: 1.03, xStep: 1, yStep: 0.1, yLabel: "First key weight",
    formatXTick: tick => dimensions[tick], formatYTick: tick => Number(tick.toFixed(2)),
  });
  function render() {
    const i = Number(dimension.value);
    const c = multiplier.valueAsNumber;
    const d = dimensions[i];
    const rows = dimensions.map(size => dimensionDuel(size, c));
    const { gap, scaledGap, rawWeight, scaledWeight } = rows[i];
    container.querySelector("[data-multiplier]").textContent = c;
    plot("Key dimension", ({ polyline, point }) => {
      polyline(rows.map((row, j) => [j, row.rawWeight]), { width: 2 });
      polyline(rows.map((row, j) => [j, row.scaledWeight]), { color: "--plot-comparison", dash: [5, 4], width: 2 });
      point(i, rawWeight);
      point(i, scaledWeight, { radius: 3, fill: "--plot-comparison" });
    });
    container.querySelector("[data-reading]").textContent =
      `Dimension ${d}. Raw gap ${gap}, scaled gap ${scaledGap}. First key weight ${weightLabel(rawWeight)} raw, ${weightLabel(scaledWeight)} scaled.`;
  }
  dimension.addEventListener("change", render);
  multiplier.addEventListener("input", render);
  render();
}
