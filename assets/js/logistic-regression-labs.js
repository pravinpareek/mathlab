import { mountCartesianPlot } from "./cartesian-plot.js";
import { binaryLogitGradient, binaryLogLoss, sigmoid } from "./logistic-regression.js";

const show = value => Number(value.toFixed(5));

export function exploreLogisticCurve(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Turn a score into a probability</h3>
      <p>Move x and change the intercept or slope in z = b + wx. Find a point with probability one half. Reverse the slope to see how the direction of the relationship changes.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="logistic-input">Feature x <span data-x aria-hidden="true"></span></label>
      <input id="logistic-input" type="range" min="-3" max="3" step="0.5" value="1">
      <label for="logistic-intercept">Intercept b <span data-b aria-hidden="true"></span></label>
      <input id="logistic-intercept" type="range" min="-3" max="3" step="0.5" value="0">
      <label for="logistic-slope">Slope w</label>
      <select id="logistic-slope" class="lab-select"><option>-2</option><option>-1</option><option>0</option><option selected>1</option><option>2</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid curve is the predicted probability of class one. The dashed guide marks probability 0.5.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const field = container.querySelector("#logistic-input");
  const intercept = container.querySelector("#logistic-intercept");
  const slope = container.querySelector("#logistic-slope");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -3, maxX: 3, maxY: 1, xStep: 1, yStep: 0.25, yLabel: "Probability" });
  function render() {
    const x = field.valueAsNumber;
    const b = intercept.valueAsNumber;
    const w = Number(slope.value);
    const logit = b + w * x;
    const probability = sigmoid(logit);
    container.querySelector("[data-x]").textContent = field.value;
    container.querySelector("[data-b]").textContent = intercept.value;
    plot("Feature x", ({ line, point }) => {
      line(-3, 0.5, 3, 0.5, { color: "--plot-comparison", dash: [5, 3] });
      for (let i = 0; i < 60; i++) {
        const a = -3 + i / 10;
        const next = -3 + (i + 1) / 10;
        line(a, sigmoid(b + w * a), next, sigmoid(b + w * next), { width: 2 });
      }
      point(x, probability, { fill: "--good" });
    });
    reading.textContent = `Score ${logit}. Class-one probability ${show(probability)}. Odds for class one ${show(Math.exp(logit))} to 1.`;
  }
  field.addEventListener("input", render);
  intercept.addEventListener("input", render);
  slope.addEventListener("change", render);
  render();
}

export function inspectCrossEntropy(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Flip the label and compare the loss</h3>
      <p>Choose a score and a true class. Keep the score fixed while flipping the label. Compare the slope on confident correct and confident incorrect examples.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="entropy-logit">Score z <span data-z aria-hidden="true"></span></label>
      <input id="entropy-logit" type="range" min="-6" max="6" step="0.5" value="2">
      <label for="entropy-label">True label y</label>
      <select id="entropy-label" class="lab-select"><option>0</option><option selected>1</option></select>
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid curve is the loss for the selected label. The dashed tangent indicates the direction and rate of local change.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const field = container.querySelector("#entropy-logit");
  const choice = container.querySelector("#entropy-label");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { minX: -6, maxX: 6, maxY: 7, xStep: 2, yStep: 1, yLabel: "Log loss (nats)" });
  function render() {
    const z = field.valueAsNumber;
    const y = Number(choice.value);
    const loss = binaryLogLoss(z, y);
    const rate = binaryLogitGradient(z, y);
    container.querySelector("[data-z]").textContent = field.value;
    plot("Score z", ({ line, point }) => {
      for (let i = 0; i < 72; i++) {
        const a = -6 + i / 6;
        const b = -6 + (i + 1) / 6;
        line(a, binaryLogLoss(a, y), b, binaryLogLoss(b, y), { width: 2 });
      }
      const a = Math.max(-6, z - 0.9);
      const b = Math.min(6, z + 0.9);
      line(a, loss + rate * (a - z), b, loss + rate * (b - z), { color: "--plot-comparison", dash: [4, 3], width: 2 });
      point(z, loss, { fill: "--good" });
    });
    reading.textContent = `Class-one probability ${show(sigmoid(z))}. Cross-entropy ${show(loss)} nats. Slope p − y = ${show(rate)}.`;
  }
  field.addEventListener("input", render);
  choice.addEventListener("change", render);
  render();
}
