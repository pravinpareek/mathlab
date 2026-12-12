import { mountCartesianPlot } from "./cartesian-plot.js";
import { differenceQuotient } from "./difference-quotients.js";
import { composedSquareRate, productRate, quotientRate } from "./differentiation-rules.js";

const show = n => Number(n.toFixed(5));

export function inspectRuleContributions(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Follow both changing parts</h3>
      <p>Use u = x + 1 and v = x² + 1. Compare the two slope contributions for a product and for a quotient, then verify the sum with a nearby secant.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="change-rule">Combine u and v</label>
      <select id="change-rule" class="lab-select"><option value="product">Multiply u × v</option><option value="quotient">Divide u ÷ v</option></select>
      <label for="change-base">Input x <span data-rule-base aria-hidden="true"></span></label>
      <input id="change-base" type="range" min="0" max="2" step="0.25" value="1">
      <label for="change-step">Secant step</label>
      <select id="change-step" class="lab-select"><option>0.1</option><option selected>0.01</option><option>0.001</option></select>
    </div><figure class="lab-drawing">
      <table class="logic-table" aria-label="Contributions to the derivative"><thead><tr><th scope="col">Changing part</th><th scope="col">Contribution</th></tr></thead>
      <tbody><tr><th scope="row">u</th><td data-rule-term></td></tr><tr><th scope="row">v</th><td data-rule-term></td></tr></tbody></table>
      <figcaption>Each row holds the other part fixed at the selected input while measuring the local effect.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const kind = container.querySelector("#change-rule");
  const base = container.querySelector("#change-base");
  const step = container.querySelector("#change-step");
  const label = container.querySelector("[data-rule-base]");
  const cells = [...container.querySelectorAll("[data-rule-term]")];
  const reading = container.querySelector("[data-reading]");
  function update() {
    const x = base.valueAsNumber;
    const product = kind.value === "product";
    const rule = product ? productRate : quotientRate;
    const fn = t => product ? (t + 1) * (t * t + 1) : (t + 1) / (t * t + 1);
    const { slope, terms } = rule(x + 1, 1, x * x + 1, 2 * x);
    label.textContent = x;
    cells.forEach((cell, i) => { cell.textContent = show(terms[i]); });
    reading.textContent = `At x = ${x}, the contributions are ${show(terms[0])} and ${show(terms[1])}. Derivative ${show(slope)}. Secant estimate ${show(differenceQuotient(fn, x, Number(step.value)))}.`;
  }
  base.addEventListener("input", update);
  kind.addEventListener("change", update);
  step.addEventListener("change", update);
  update();
}

export function traceChainRate(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Multiply the rates along two stages</h3>
      <p>First compute u = 2 + mx, then square u. Change the inner slope m and the input x. Try a flat inner map and a case where the outer stage has slope zero.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="chain-inner">Inner slope m <span data-chain-m aria-hidden="true"></span></label>
      <input id="chain-inner" type="range" min="-2" max="2" step="0.5" value="1">
      <label for="chain-point">Input x <span data-chain-x aria-hidden="true"></span></label>
      <input id="chain-point" type="range" min="0" max="2" step="0.5" value="1">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The curve shows the composition. The dashed tangent has a slope equal to the product of the two stage rates.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const inner = container.querySelector("#chain-inner");
  const pointControl = container.querySelector("#chain-point");
  const labels = [container.querySelector("[data-chain-m]"), container.querySelector("[data-chain-x]")];
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 2, minY: -2, maxY: 38, xStep: 0.5, yStep: 8, yLabel: "Output u²" });
  function update() {
    const m = inner.valueAsNumber;
    const x = pointControl.valueAsNumber;
    const fit = composedSquareRate(x, m);
    labels[0].textContent = m;
    labels[1].textContent = x;
    plot("Input x", ({ line, point }) => {
      for (let i = 0; i < 40; i++) {
        line(i / 20, composedSquareRate(i / 20, m).value, (i + 1) / 20, composedSquareRate((i + 1) / 20, m).value, { width: 2 });
      }
      const lo = Math.max(0, x - 0.35);
      const hi = Math.min(2, x + 0.35);
      line(lo, fit.value + fit.slope * (lo - x), hi, fit.value + fit.slope * (hi - x), { color: "--good", width: 2, dash: [4, 3] });
      point(x, fit.value);
    });
    reading.textContent = `Inner output u = ${fit.inner}. Inner rate ${m}. Outer rate at u = ${fit.outerSlope}. Composite slope ${fit.slope}.`;
  }
  inner.addEventListener("input", update);
  pointControl.addEventListener("input", update);
  update();
}
