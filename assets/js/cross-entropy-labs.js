import { mountCartesianPlot } from "./cartesian-plot.js";
import { codingCosts } from "./cross-entropy.js";

const fmt = value => Number.isFinite(value) ? Number(value.toFixed(3)) : "infinite";

export function inspectCodingPenalty(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Choose probabilities for a two-outcome code</h3>
      <p>Hold the source rate fixed and move the model rate. Compare the average ideal code length using the model with the baseline length using the source. Try assigning zero probability to an outcome the source can produce.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="coding-source">Source event rate <span data-source aria-hidden="true"></span></label>
      <input id="coding-source" type="range" min="0" max="100" step="5" value="75">
      <label for="coding-model">Model event probability <span data-model aria-hidden="true"></span></label>
      <input id="coding-model" type="range" min="0" max="100" step="5" value="50">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid curve is cross-entropy. The dashed baseline is source entropy. Their gap at the dot is KL divergence.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const source = container.querySelector("#coding-source");
  const model = container.querySelector("#coding-model");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    maxX: 1, maxY: 7, xStep: 0.25, yStep: 1, yLabel: "Bits per outcome",
  });
  function render() {
    const p = source.valueAsNumber / 100;
    const q = model.valueAsNumber / 100;
    const cost = guess => codingCosts([p, 1 - p], [guess, 1 - guess]);
    const { crossEntropy, entropy, divergence } = cost(q);
    const curve = Array.from({ length: 101 }, (_, i) => [i / 100, cost(i / 100).crossEntropy])
      .filter(([, value]) => Number.isFinite(value));
    container.querySelector("[data-source]").textContent = source.value + "%";
    container.querySelector("[data-model]").textContent = model.value + "%";
    plot("Model event probability", ({ line, polyline, point }) => {
      polyline(curve, { width: 2 });
      line(0, entropy, 1, entropy, { color: "--plot-labels", dash: [4, 3] });
      if (Number.isFinite(crossEntropy)) point(q, crossEntropy);
    });
    container.querySelector("[data-reading]").textContent =
      `Source entropy ${fmt(entropy)}, cross-entropy ${fmt(crossEntropy)}, excess KL ${fmt(divergence)} (bits per outcome).`;
  }
  source.addEventListener("input", render);
  model.addEventListener("input", render);
  render();
}

export function compareDivergenceDirection(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Swap which distribution supplies the observations</h3>
      <p>Distribution Q assigns 50% to outcome C and divides the rest between A and B in a 3:1 ratio. Change C's mass in P while keeping that same A-to-B ratio. Look at both KL directions, especially when P rules out C.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="kl-third-mass">Probability of C under P <span data-mass aria-hidden="true"></span></label>
      <input id="kl-third-mass" type="range" min="0" max="100" step="5" value="25">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Filled bars are P. Outlined bars are Q. Each pair shows probabilities for one outcome.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const input = container.querySelector("#kl-third-mass");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 3.5, maxY: 1, xStep: 0.5, yStep: 0.25, yLabel: "Probability",
    formatXTick: tick => ["A", "B", "C"][tick - 1] ?? "",
  });
  const q = [0.375, 0.125, 0.5];
  function render() {
    const mass = input.valueAsNumber / 100;
    const p = [0.75 * (1 - mass), 0.25 * (1 - mass), mass];
    container.querySelector("[data-mass]").textContent = input.value + "%";
    const forward = codingCosts(p, q).divergence;
    const reverse = codingCosts(q, p).divergence;
    plot("Outcome", ({ rectangle }) => {
      p.forEach((value, i) => {
        const center = i + 1;
        rectangle(center - 0.32, 0, center - 0.03, value, { fill: "--plot-trace", outline: "--plot-trace" });
        rectangle(center + 0.03, 0, center + 0.32, q[i]);
      });
    });
    container.querySelector("[data-reading]").textContent =
      `P = [${p.map(value => Number(value.toFixed(4))).join(", ")}], Q = [0.375, 0.125, 0.5]. P to Q: ${fmt(forward)}. Q to P: ${fmt(reverse)} (bits per outcome).`;
  }
  input.addEventListener("input", render);
  render();
}
