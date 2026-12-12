import { distributionMoments } from "./distribution-moments.js";

const money = new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 2, minimumFractionDigits: 0 });
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

function payoffAxis(min, max) {
  const ticks = Array.from({ length: 5 }, (_, i) => min + (max - min) * i / 4);
  return `<div class="payoff-axis" aria-hidden="true">
    <div class="payoff-axis-line">
      <span class="payoff-axis-dot" data-payoff-outcome></span>
      <span class="payoff-axis-dot" data-payoff-outcome></span>
      <span class="payoff-axis-mean" data-payoff-center></span>
    </div>
    <div class="payoff-axis-ticks">${ticks.map((tick, i) => `<span style="left:${i * 25}%">${money.format(tick)}</span>`).join("")}</div>
  </div>`;
}

function placePayoffs(container, outcomes, mean, min, max) {
  const position = value => `${(value - min) * 100 / (max - min)}%`;
  container.querySelectorAll("[data-payoff-outcome]").forEach((dot, i) => {
    dot.style.left = position(outcomes[i].value);
    dot.hidden = outcomes[i].weight === 0;
  });
  container.querySelector("[data-payoff-center]").style.left = position(mean);
}

function momentReading({ mean, variance, standardDeviation }) {
  return `Mean ${money.format(mean)}. Variance ${number.format(variance)} dollars squared. Standard deviation ${money.format(standardDeviation)}.`;
}

export function exploreExpectedPayoff(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Find the balance point of two payoffs</h3>
      <p>With a 25% chance of gaining $40, predict the mean when the other outcome loses $20. Increase the gain chance until the mean crosses zero.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="payoff-win-rate">Chance of a gain <span data-payoff-win-rate aria-hidden="true"></span></label>
        <input id="payoff-win-rate" type="range" min="0" max="100" value="25">
        <label for="payoff-gain">Size of a gain <span data-payoff-gain aria-hidden="true"></span></label>
        <input id="payoff-gain" type="range" min="10" max="60" step="5" value="40">
        <p class="lab-assumption">The only other outcome is a loss of $20.</p>
      </div>
      <figure class="lab-drawing">
        ${payoffAxis(-20, 60)}
        <table class="logic-table" aria-label="Each payoff and its contribution to the mean">
          <thead><tr><th scope="col">Payoff</th><th scope="col">Chance</th><th scope="col">Contribution</th></tr></thead>
          <tbody data-payoff-rows></tbody>
        </table>
        <figcaption>Circles show possible payoffs, and the diamond shows their probability-weighted mean. Each contribution is payoff × probability.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const winRate = container.querySelector("#payoff-win-rate");
  const gain = container.querySelector("#payoff-gain");
  const rows = container.querySelector("[data-payoff-rows]");
  const result = container.querySelector("[data-reading]");
  function update() {
    const rate = winRate.valueAsNumber;
    const gainValue = gain.valueAsNumber;
    const outcomes = [{ value: -20, weight: 100 - rate }, { value: gainValue, weight: rate }];
    const moments = distributionMoments(outcomes);
    winRate.setAttribute("aria-valuetext", rate + "%");
    gain.setAttribute("aria-valuetext", money.format(gainValue));
    container.querySelector("[data-payoff-win-rate]").textContent = rate + "%";
    container.querySelector("[data-payoff-gain]").textContent = money.format(gainValue);
    rows.innerHTML = outcomes.map(({ value, weight }) => `
      <tr><th scope="row">${money.format(value)}</th><td>${weight}%</td><td>${money.format(weight ? value * weight / 100 : 0)}</td></tr>`).join("");
    placePayoffs(container, outcomes, moments.mean, -20, 60);
    result.textContent = momentReading(moments);
  }
  winRate.addEventListener("input", update);
  gain.addEventListener("input", update);
  update();
}

export function explorePayoffTransform(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Move the center or change the spread</h3>
      <p>Start with X equally likely to be −$10 or $10. Shift both values by $10 and check the variance. Then try a scale of −2 and compare the distances from the new mean.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="payoff-scale">Scale a <span data-payoff-scale aria-hidden="true"></span></label>
        <input id="payoff-scale" type="range" min="-3" max="3" value="1">
        <label for="payoff-shift">Shift b <span data-payoff-shift aria-hidden="true"></span></label>
        <input id="payoff-shift" type="range" min="-20" max="20" step="5" value="0">
        <p class="lab-assumption">Apply Y = aX + b to both outcomes and keep their probabilities fixed.</p>
      </div>
      <figure class="lab-drawing">
        ${payoffAxis(-50, 50)}
        <table class="logic-table" aria-label="Original payoffs, transformed payoffs, and signed distances from the new mean">
          <thead><tr><th scope="col">X</th><th scope="col">Y</th><th scope="col">Distance</th></tr></thead>
          <tbody data-transform-rows></tbody>
        </table>
        <figcaption>Each row has probability 50%. The signed distances show why shifting preserves spread.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const scale = container.querySelector("#payoff-scale");
  const shift = container.querySelector("#payoff-shift");
  const rows = container.querySelector("[data-transform-rows]");
  const reading = container.querySelector("[data-reading]");
  const values = [-10, 10];
  function update() {
    const a = scale.valueAsNumber;
    const b = shift.valueAsNumber;
    const transformed = values.map(value => ({ value: a * value + b, weight: 1 }));
    const moments = distributionMoments(transformed);
    container.querySelector("[data-payoff-scale]").textContent = a;
    container.querySelector("[data-payoff-shift]").textContent = money.format(b);
    shift.setAttribute("aria-valuetext", money.format(b));
    rows.innerHTML = transformed.map(({ value }, i) => `
      <tr><th scope="row">${money.format(values[i])}</th><td>${money.format(value)}</td><td>${money.format(value - moments.mean)}</td></tr>`).join("");
    placePayoffs(container, transformed, moments.mean, -50, 50);
    reading.textContent = momentReading(moments);
  }
  scale.addEventListener("input", update);
  shift.addEventListener("input", update);
  update();
}
