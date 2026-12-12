import { coordinatePair } from "./matrix-diagram.js";
import { rankVectors, unitVector } from "./vector-search.js";
import { scaleVector } from "./vector-combinations.js";
import { mountVectorPlot } from "./vector-plot.js";

const queries = { both: [1, 1], pay: [1, 0], access: [0, 1], empty: [0, 0] };
const documents = [
  { id: "guide", title: "Refunds and account access", vector: [1, 1] },
  { id: "billing", title: "Billing policy handbook", vector: [3, 1] },
  { id: "signin", title: "Sign-in troubleshooting", vector: [0, 2] },
  { id: "empty", title: "Unencoded record", vector: [0, 0] },
];
const display = value => Number(value.toFixed(4));

export function rankToyDocuments(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Rank the same documents three ways</h3>
      <p>The two toy coordinates represent payment and account themes. Pick a query and a scoring rule. Keep the query fixed while switching rules and predict which document will move first.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="search-query">Query</label>
      <select id="search-query" class="lab-select"><option value="both">Refund and account access</option><option value="pay">Payment help</option><option value="access">Sign-in help</option><option value="empty">No usable features</option></select>
      <label for="search-score">Scoring rule</label>
      <select id="search-score" class="lab-select"><option value="dot">Dot product</option><option value="cosine">Cosine similarity</option><option value="distance">Euclidean distance</option></select>
    </div><figure class="lab-drawing">
      <table class="logic-table" aria-label="Toy search ranks"><thead><tr><th scope="col">Document and vector</th><th scope="col">Score</th></tr></thead><tbody></tbody></table>
      <figcaption>Scored results are listed in rank order. Tied scores keep the original document order.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const select = container.querySelector("#search-query");
  const metric = container.querySelector("#search-score");
  const table = container.querySelector("tbody");
  const reading = container.querySelector("[data-reading]");
  function update() {
    const q = queries[select.value];
    const ranked = rankVectors(q, documents, metric.value);
    table.innerHTML = ranked.map(result => `<tr><th scope="row">${result.title} ${coordinatePair(result.vector)}</th>
      <td>${result.score === null ? "Undefined" : display(result.score)}</td></tr>`).join("");
    const top = ranked.find(result => result.score !== null);
    reading.textContent = `Query ${coordinatePair(q)}. ${top ? "First result: " + top.title + "." : "No cosine ranking is defined for this zero query."} ${metric.value === "distance" ? "Smaller distances come first." : "Larger scores come first when defined."}`;
  }
  select.addEventListener("change", update);
  metric.addEventListener("change", update);
  update();
}

export function compareNormalizedSearch(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Compare length with direction</h3>
      <p>Use the fixed query (1, 1). Shorten or lengthen the handbook vector, then put all vectors on the unit circle. Compare which score changes when only length changes.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="search-handbook-scale">Handbook multiplier <span data-handbook-scale aria-hidden="true"></span></label>
      <input id="search-handbook-scale" type="range" min="0.25" max="2" step="0.25" value="1">
      <label for="search-normalized"><span>Show unit-normalized vectors</span><input id="search-normalized" type="checkbox"></label>
    </div><figure class="lab-drawing"><canvas class="vector-plane" aria-hidden="true"></canvas>
      <figcaption>Q is the query, H the handbook, and R the refunds and access guide. The dashed outline marks unit length.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const weight = container.querySelector("#search-handbook-scale");
  const checkbox = container.querySelector("#search-normalized");
  const label = container.querySelector("[data-handbook-scale]");
  const plot = mountVectorPlot(container.querySelector("canvas"), 7);
  const reading = container.querySelector("[data-reading]");
  const circle = Array.from({ length: 49 }, (_, i) => [Math.cos(i * Math.PI / 24), Math.sin(i * Math.PI / 24)]);
  const guides = circle.slice(1).map((to, i) => ({ from: circle[i], to, color: "--plot-labels" }));
  function update() {
    const q = queries.both;
    const comparison = [documents[0], { ...documents[1], vector: scaleVector(documents[1].vector, weight.valueAsNumber) }];
    const rawDot = rankVectors(q, comparison, "dot");
    const cosine = rankVectors(q, comparison, "cosine");
    const unitDocs = comparison.map(doc => ({ ...doc, vector: unitVector(doc.vector) }));
    const normalized = rankVectors(unitVector(q), unitDocs, "distance");
    const [guide, handbook] = checkbox.checked ? unitDocs : comparison;
    label.textContent = weight.value;
    plot({
      guides,
      arrows: [
        { to: checkbox.checked ? unitVector(q) : q, label: "Q", offset: [-13, -8] },
        { to: guide.vector, label: "R", color: "--plot-labels", dashed: true, offset: [7, -10] },
        { to: handbook.vector, label: "H", color: "--good", offset: [6, 11] },
      ],
    });
    reading.textContent = `Handbook raw dot product ${display(rawDot.find(doc => doc.id === "billing").score)}. Handbook cosine ${display(cosine.find(doc => doc.id === "billing").score)}. Raw dot first: ${rawDot[0].title}. On unit vectors, nearest by Euclidean distance: ${normalized[0].title}.`;
  }
  weight.addEventListener("input", update);
  checkbox.addEventListener("change", update);
  update();
}
