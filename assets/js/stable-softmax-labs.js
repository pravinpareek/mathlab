import { mountCartesianPlot } from "./cartesian-plot.js";
import { compareSoftmax, logSoftmax, softmax } from "./stable-softmax.js";

const names = ["A", "B", "C"];
const shown = value => Number(value.toFixed(3));
const shownRate = value => {
  if (value > 0 && value < 0.001) return value.toExponential(2);
  return shown(value);
};
const distribution = values => "[" + values.map(shownRate).join(", ") + "]";
const axes = {
  minX: 0.5, maxX: 3.5, maxY: 1.05, xStep: 0.5, yStep: 0.25, yLabel: "Probability",
  formatXTick: tick => names[tick - 1] ?? "",
};

export function compareSoftmaxComputations(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Shift every score and compare both computations</h3>
      <p>Start with logits [2, 1, 0]. Add the same offset to all three. Look for the far ends where direct exponentiation fails, then return to offset zero.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="softmax-offset">Common offset <span data-offset aria-hidden="true"></span></label>
      <input id="softmax-offset" type="range" min="-1000" max="1000" step="50" value="0">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Filled bars use shifted softmax. Outlined bars show the direct calculation when it produces a valid distribution.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const input = container.querySelector("#softmax-offset");
  const plot = mountCartesianPlot(container.querySelector("canvas"), axes);
  function render() {
    const offset = input.valueAsNumber;
    const logits = [2, 1, 0].map(value => value + offset);
    const { stable, direct, directSum } = compareSoftmax(logits);
    container.querySelector("[data-offset]").textContent = offset;
    plot("Class", ({ rectangle }) => {
      stable.forEach((value, i) => {
        const x = i + 1;
        rectangle(x - 0.35, 0, x - 0.05, value, { fill: "--plot-trace", outline: "--plot-trace" });
        if (direct) rectangle(x + 0.05, 0, x + 0.35, direct[i]);
      });
    });
    const directStatus = direct ? `Direct ${distribution(direct)}.`
      : directSum === 0 ? "Direct denominator is zero from underflow."
        : "Direct denominator is infinite from overflow.";
    container.querySelector("[data-reading]").textContent =
      `Logits [${logits.join(", ")}]. Shifted softmax ${distribution(stable)}. ${directStatus}`;
  }
  input.addEventListener("input", render);
  render();
}

export function inspectStableLogLoss(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Track a low-probability target in log space</h3>
      <p>The logits are [gap, 0, −gap]. Divide them by a positive temperature, then apply softmax. Pick the observed target. With a wide gap, its displayed probability can underflow to zero while stable log loss remains finite.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="softmax-gap">Logit gap</label>
      <select id="softmax-gap" class="lab-select"><option value="0">0</option><option value="1" selected>1</option><option value="5">5</option><option value="400">400</option></select>
      <label for="softmax-temperature">Temperature <span data-temperature aria-hidden="true"></span></label>
      <input id="softmax-temperature" type="range" min="0.25" max="4" step="0.25" value="1">
      <label for="softmax-target">Observed class</label>
      <select id="softmax-target" class="lab-select"><option value="0">A</option><option value="1">B</option><option value="2" selected>C</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>Bar heights show predicted probabilities. A dot marks the observed class, including when its numerical probability is zero.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const gap = container.querySelector("#softmax-gap");
  const temperature = container.querySelector("#softmax-temperature");
  const target = container.querySelector("#softmax-target");
  const plot = mountCartesianPlot(container.querySelector("canvas"), axes);
  function render() {
    const g = Number(gap.value);
    const t = temperature.valueAsNumber;
    const logits = [g / t, 0, -g / t];
    const index = Number(target.value);
    const probabilities = softmax(logits);
    const loss = -logSoftmax(logits)[index];
    container.querySelector("[data-temperature]").textContent = t;
    plot("Class", ({ rectangle, point }) => {
      probabilities.forEach((p, i) => rectangle(i + 0.7, 0, i + 1.3, p));
      point(index + 1, probabilities[index], { radius: 6, fill: "--plot-comparison" });
    });
    const explanation = probabilities[index] === 0 ? " The target probability underflowed to zero." : "";
    container.querySelector("[data-reading]").textContent =
      `Probabilities ${distribution(probabilities)}. Target ${names[index]}, log loss ${shown(loss)} nats.${explanation}`;
  }
  gap.addEventListener("change", render);
  temperature.addEventListener("input", render);
  target.addEventListener("change", render);
  render();
}
