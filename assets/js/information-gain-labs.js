import { mountCartesianPlot } from "./cartesian-plot.js";
import { binaryEntropy, informationBits, splitBounds, splitEntropy } from "./information-gain.js";

const entropyCurve = Array.from({ length: 101 }, (_, i) => [i / 100, binaryEntropy(i / 100)]);
const fmt = value => Number.isFinite(value) ? Number(value.toFixed(3)) : "infinite";
const bits = value => {
  const rounded = fmt(value);
  return `${rounded} ${rounded === 1 ? "bit" : "bits"}`;
};

export function exploreBinaryEntropy(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Separate a surprising outcome from an uncertain process</h3>
      <p>Move the event probability from 50% toward certainty. Think about how surprising an event would be if it happened, then compare that with average uncertainty across both outcomes.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="entropy-probability">Event probability <span data-probability aria-hidden="true"></span></label>
      <input id="entropy-probability" type="range" min="0" max="100" value="50">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The curve is average surprisal, or entropy, in bits. The dot marks the selected event probability.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const input = container.querySelector("#entropy-probability");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    maxX: 1, maxY: 1.1, xStep: 0.25, yStep: 0.25, yLabel: "Entropy (bits)",
  });
  function render() {
    const p = input.valueAsNumber / 100;
    const entropy = binaryEntropy(p);
    container.querySelector("[data-probability]").textContent = input.value + "%";
    plot("Event probability", ({ polyline, point }) => {
      polyline(entropyCurve, { width: 2 });
      point(p, entropy);
    });
    container.querySelector("[data-reading]").textContent =
      `Event surprisal ${bits(informationBits(p))}. No-event surprisal ${bits(informationBits(1 - p))}. Average entropy ${bits(entropy)}.`;
  }
  input.addEventListener("input", render);
  render();
}

export function compareTreeSplits(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>See what a split removes from the parent uncertainty</h3>
      <p>Start with eight positives and eight negatives. Choose how many observations go left and how many of those are positive. Compare a small pure child with a split that makes both children pure.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="tree-left-size">Left child size <span data-size aria-hidden="true"></span></label>
      <input id="tree-left-size" type="range" min="1" max="15" value="4">
      <label for="tree-left-positive">Positives in left child <span data-positive aria-hidden="true"></span></label>
      <input id="tree-left-positive" type="range" min="0" max="4" value="4">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The parent bar is its entropy. The two middle bars show each child's contribution weighted by its size. The last bar is the gain.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const size = container.querySelector("#tree-left-size");
  const positives = container.querySelector("#tree-left-positive");
  const plot = mountCartesianPlot(container.querySelector("canvas"), {
    minX: 0.5, maxX: 4.5, maxY: 1.05, xStep: 0.5, yStep: 0.25, yLabel: "Bits",
    formatXTick: tick => ["Parent", "Left", "Right", "Gain"][tick - 1] ?? "",
  });
  function render() {
    const leftSize = size.valueAsNumber;
    const [min, max] = splitBounds(8, 8, leftSize);
    const leftPositive = Math.max(min, Math.min(max, positives.valueAsNumber));
    positives.min = min;
    positives.max = max;
    positives.value = leftPositive;
    container.querySelector("[data-size]").textContent = leftSize;
    container.querySelector("[data-positive]").textContent = leftPositive;
    const { parent, left, right, remaining, gain, rightSize, rightPositive } = splitEntropy(8, 8, leftSize, leftPositive);
    const bars = [parent, leftSize * left / 16, rightSize * right / 16, gain];
    plot("Entropy contributions", ({ rectangle }) => {
      bars.forEach((height, index) => rectangle(index + 0.7, 0, index + 1.3, height,
        index === 3 ? { fill: "--plot-comparison" } : {}));
    });
    container.querySelector("[data-reading]").textContent =
      `Left ${leftPositive}/${leftSize} positives, entropy ${bits(left)}. Right ${rightPositive}/${rightSize} positives, entropy ${bits(right)}. Remaining ${bits(remaining)}. Gain ${bits(gain)}.`;
  }
  size.addEventListener("input", render);
  positives.addEventListener("input", render);
  render();
}
