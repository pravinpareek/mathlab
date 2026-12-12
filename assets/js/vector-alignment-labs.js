import { angleDegrees, cosineSimilarity, dotProduct } from "./vector-alignment.js";
import { scaleVector } from "./vector-combinations.js";
import { mountVectorPlot } from "./vector-plot.js";

const printed = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });
const format = value => printed.format(value);
const pair = ([x, y]) => `(${x}, ${y})`;

function angleGuides(v) {
  const turn = Math.atan2(v[1], v[0]);
  const radius = Math.min(1.2, Math.hypot(...v) * 0.65);
  const points = Array.from({ length: 25 }, (_, i) => [
    radius * Math.cos(turn * i / 24),
    radius * Math.sin(turn * i / 24),
  ]);
  return points.slice(1).map((to, i) => ({ from: points[i], to, color: "--good", dashed: false, weight: 2 }));
}

export function exploreVectorAngles(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Turn a vector through a right angle</h3>
      <p>Keep u = (3, 0) fixed. Change the components of v and watch the dot product as v crosses the vertical axis. Then set both components to zero.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="angle-x">v horizontal <span data-angle-x aria-hidden="true"></span></label>
        <input id="angle-x" type="range" min="-4" max="4" value="3">
        <label for="angle-y">v vertical <span data-angle-y aria-hidden="true"></span></label>
        <input id="angle-y" type="range" min="-4" max="4" value="4">
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>The arc marks the smaller angle from u to v when both vectors have direction.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const x = container.querySelector("#angle-x");
  const y = container.querySelector("#angle-y");
  const xLabel = container.querySelector("[data-angle-x]");
  const yLabel = container.querySelector("[data-angle-y]");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 5);
  const u = [3, 0];
  function update() {
    const v = [x.valueAsNumber, y.valueAsNumber];
    xLabel.textContent = v[0];
    yLabel.textContent = v[1];
    const cosine = cosineSimilarity(u, v);
    const angle = angleDegrees(u, v);
    plot({
      guides: angle === null ? [] : angleGuides(v),
      arrows: [{ to: u, label: "u" }, { to: v, label: "v", color: "--plot-comparison", dashed: true, offset: [7, 8] }],
    });
    const geometry = angle === null ? "The zero vector has no direction. Cosine and angle are undefined."
      : `Cosine ${format(cosine)}. Angle ${format(angle)} degrees.`;
    reading.textContent = `u ${pair(u)} and v ${pair(v)}. Dot product ${dotProduct(u, v)}. ${geometry}`;
  }
  x.addEventListener("input", update);
  y.addEventListener("input", update);
  update();
}

export function compareAlignmentScores(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Rank candidates by length and direction</h3>
      <p>The query is q = (2, 0), candidate A is (1, 0), and B starts from (1, 1). Scale B to compare how the two scores react to positive, zero, and negative multiples.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="alignment-scale">Multiplier on B <span data-alignment-scale aria-hidden="true"></span></label>
        <input id="alignment-scale" type="range" min="-4" max="4" value="3">
        <label for="alignment-score">Ranking score</label>
        <select id="alignment-score" class="lab-select"><option value="dot">Dot product</option><option value="cosine">Cosine similarity</option></select>
      </div>
      <figure class="lab-drawing">
        <canvas class="vector-plane" aria-hidden="true"></canvas>
        <figcaption>Both scores compare each candidate with the query q. A and q point in the same direction.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const multiplier = container.querySelector("#alignment-scale");
  const label = container.querySelector("[data-alignment-scale]");
  const method = container.querySelector("#alignment-score");
  const reading = container.querySelector("[data-reading]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 5);
  const q = [2, 0];
  const a = [1, 0];
  function update() {
    const scale = multiplier.valueAsNumber;
    const b = scaleVector([1, 1], scale);
    label.textContent = scale;
    const cosine = method.value === "cosine";
    const score = cosine ? cosineSimilarity : dotProduct;
    const first = score(q, a);
    const second = score(q, b);
    const ranking = second === null ? "B has no cosine score because its direction is undefined."
      : first === second ? "The scores tie." : first > second ? "A ranks first." : "B ranks first.";
    plot({ arrows: [
      { to: q, label: "q" },
      { to: a, label: "A", color: "--plot-comparison", dashed: true, offset: [-8, 12] },
      { to: b, label: "B", color: "--good" },
    ] });
    reading.textContent = `B = ${pair(b)}. ${cosine ? "Cosine" : "Dot product"} scores: A = ${format(first)}, B = ${second === null ? "undefined" : format(second)}. ${ranking}`;
  }
  multiplier.addEventListener("input", update);
  method.addEventListener("change", update);
  update();
}
