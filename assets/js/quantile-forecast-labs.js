import { meanOf } from "./bootstrap.js";
import { mountCartesianPlot } from "./cartesian-plot.js";
import { asymmetricDecisionCost, meanPinballLoss, minimizingQuantiles } from "./quantile-forecast.js";

const observations = [2, 4, 4, 6, 9];
const show = value => Number(value.toFixed(4));

export function explorePinballMinimum(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Find the minimum of mean pinball loss</h3>
      <p>Use the five outcomes 2, 4, 4, 6, and 9. Slide a candidate forecast across them. At level 0.6, look for more than one candidate that attains the minimum.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="pinball-level">Quantile level τ</label>
      <select id="pinball-level" class="lab-select"><option>0.2</option><option>0.4</option><option>0.5</option><option selected>0.6</option><option>0.8</option><option>0.9</option></select>
      <label for="pinball-candidate">Candidate forecast <span data-candidate aria-hidden="true"></span></label>
      <input id="pinball-candidate" type="range" min="0" max="10" step="0.5" value="5">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The solid line is mean pinball loss. The guide marks a minimum or the range of forecasts sharing that minimum.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const level = container.querySelector("#pinball-level");
  const candidate = container.querySelector("#pinball-candidate");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"), { maxX: 10, maxY: 6, xStep: 2, yStep: 2, yLabel: "Mean pinball loss" });
  function render() {
    const tau = Number(level.value);
    const q = candidate.valueAsNumber;
    const loss = value => meanPinballLoss(observations, value, tau);
    const { lower, upper } = minimizingQuantiles(observations, tau);
    const less = observations.filter(value => value < q).length;
    const atMost = observations.filter(value => value <= q).length;
    const points = [0, ...new Set(observations), 10];
    container.querySelector("[data-candidate]").textContent = candidate.value;
    plot("Candidate forecast", ({ line, point, rectangle }) => {
      if (lower < upper) rectangle(lower, 0, upper, 6);
      else line(lower, 0, upper, 6, { color: "--good", dash: [5, 3] });
      for (let i = 1; i < points.length; i++) line(points[i - 1], loss(points[i - 1]), points[i], loss(points[i]), { width: 2 });
      point(q, loss(q), { fill: "--good" });
    });
    reading.textContent = `Forecast ${q}, mean loss ${show(loss(q))}. Strictly below: ${less}/5. At or below: ${atMost}/5. Minimizers: ${lower === upper ? lower : `${lower} through ${upper}`}, minimum loss ${show(loss(lower))}.`;
  }
  level.addEventListener("change", render);
  candidate.addEventListener("input", render);
  render();
}

export function chooseCostQuantile(container) {
  container.innerHTML = `
    <div class="lab-intro"><h3>Change shortage and surplus costs</h3>
      <p>Choose the cost per unit short and the cost per unit left over. The same five demand outcomes are equally likely in this example. Compare your order quantity with the range minimizing average cost.</p></div>
    <div class="lab-layout"><div class="lab-controls">
      <label for="quantile-shortage">Shortage cost</label>
      <select id="quantile-shortage" class="lab-select"><option>1</option><option>2</option><option selected>4</option><option>9</option></select>
      <label for="quantile-surplus">Surplus cost</label>
      <select id="quantile-surplus" class="lab-select"><option selected>1</option><option>2</option><option>4</option><option>9</option></select>
      <label for="quantile-order">Order quantity <span data-order aria-hidden="true"></span></label>
      <input id="quantile-order" type="range" min="0" max="10" step="0.5" value="6">
    </div><figure class="lab-drawing"><canvas class="function-plot" aria-hidden="true"></canvas>
      <figcaption>The V shows cost as a function of realized demand at the selected order quantity. Each dot is one possible demand level. Tied demand outcomes overlap.</figcaption>
    </figure></div><p class="lab-reading" role="status" data-reading></p>`;
  const shortage = container.querySelector("#quantile-shortage");
  const surplus = container.querySelector("#quantile-surplus");
  const order = container.querySelector("#quantile-order");
  const reading = container.querySelector("[data-reading]");
  const plot = mountCartesianPlot(container.querySelector("canvas"));
  function render() {
    const cu = Number(shortage.value);
    const co = Number(surplus.value);
    const tau = cu / (cu + co);
    const q = order.valueAsNumber;
    const optimum = minimizingQuantiles(observations, tau);
    const cost = (actual, forecast) => asymmetricDecisionCost(actual, forecast, cu, co);
    const meanCost = forecast => meanOf(observations.map(actual => cost(actual, forecast)));
    const maxY = Math.max(5, Math.ceil(Math.max(cost(0, q), cost(10, q)) / 5) * 5);
    container.querySelector("[data-order]").textContent = order.value;
    plot("Actual demand", ({ line, point }) => {
      line(0, cost(0, q), q, 0, { width: 2 });
      line(q, 0, 10, cost(10, q), { width: 2 });
      for (const value of observations) point(value, cost(value, q), { fill: "--good", radius: 3 });
    }, { maxX: 10, maxY, xStep: 2, yStep: maxY, yLabel: "Decision cost" });
    const best = optimum.lower === optimum.upper ? optimum.lower : `${optimum.lower} through ${optimum.upper}`;
    reading.textContent = `Cost-based quantile ${show(tau)}. Order ${q}: mean cost ${show(meanCost(q))}. Minimum at ${best}, mean cost ${show(meanCost(optimum.lower))}.`;
  }
  shortage.addEventListener("change", render);
  surplus.addEventListener("change", render);
  order.addEventListener("input", render);
  render();
}
