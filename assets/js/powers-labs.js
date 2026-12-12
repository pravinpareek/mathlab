import { scalingComparison, scientificValue } from "./powers.js";

const decimal = new Intl.NumberFormat("en", { maximumFractionDigits: 7 });
const signed = value => String(value).replace("-", "−");
const format = value => decimal.format(value);

export function magnitudeLadder(container) {
  const minimum = -6;
  const maximum = 7;
  const position = exponent => 100 * (exponent - minimum) / (maximum - minimum);
  const labels = new Set([-6, -3, 0, 3, 7]);

  container.innerHTML = `
    <div class="lab-intro">
      <h3>Move along the powers-of-ten scale</h3>
      <p>Predict what happens when you increase the exponent by one. Move it one step, then change the leading number and see what happens inside a decade.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="magnitude-coefficient">Leading number <span data-leading aria-hidden="true"></span></label>
        <input id="magnitude-coefficient" type="range" min="1" max="9.9" step="0.1" value="4.2">
        <label for="magnitude-exponent">Exponent of ten <span data-power aria-hidden="true"></span></label>
        <input id="magnitude-exponent" type="range" min="${minimum}" max="${maximum - 1}" value="3">
      </div>
      <figure class="lab-drawing">
        <div class="magnitude-visual" aria-hidden="true">
          <div class="magnitude-expression"><strong data-notation></strong><span data-value></span></div>
          <div class="magnitude-ruler">
            ${Array.from({ length: maximum - minimum + 1 }, (_, index) => index + minimum).map(exponent => `
              <span class="magnitude-tick" style="--tick-position:${position(exponent)}%">
                ${labels.has(exponent) ? `<span>10<sup>${signed(exponent)}</sup></span>` : ""}
              </span>`).join("")}
            <span class="magnitude-marker" data-marker></span>
          </div>
        </div>
        <figcaption>Each tick represents ten times the previous tick.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const coefficient = container.querySelector("#magnitude-coefficient");
  const exponent = container.querySelector("#magnitude-exponent");
  const notation = container.querySelector("[data-notation]");
  const marker = container.querySelector("[data-marker]");

  function update() {
    const a = coefficient.valueAsNumber;
    const k = exponent.valueAsNumber;
    const power = signed(k);
    const value = format(scientificValue(a, k));
    container.querySelector("[data-leading]").textContent = format(a);
    container.querySelector("[data-power]").textContent = power;
    notation.innerHTML = `${format(a)} × 10<sup>${power}</sup>`;
    container.querySelector("[data-value]").textContent = value;
    marker.style.setProperty("--marker-position", `${position(k + Math.log10(a))}%`);

    const lower = format(scientificValue(1, k));
    const upper = format(scientificValue(1, k + 1));
    container.querySelector("[data-reading]").textContent =
      `${format(a)} × 10 to the power ${k} equals ${value}. In decade ${k}, values are at least ${lower} and below ${upper}. Increasing the exponent by one gives ${format(scientificValue(a, k + 1))}.`;
  }

  coefficient.addEventListener("input", update);
  exponent.addEventListener("input", update);
  update();
}

export function workloadScaling(container) {
  const baselineRecords = 1000;
  const baselineTime = 2;
  const options = [1, 2, 5, 10, 20, 50, 100];
  const ticks = [1, 10, 100, 1000, 10_000];

  container.innerHTML = `
    <div class="lab-intro">
      <h3>Scale the same job two ways</h3>
      <p>Both jobs take two seconds for 1,000 records. One processes every record once, and the other compares every ordered pair. Predict what a tenfold input increase does to each job.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="workload-factor">Input multiplier</label>
        <select class="lab-select" id="workload-factor">
          ${options.map(factor => `<option value="${factor}" ${factor === 10 ? "selected" : ""}>${factor}× · ${format(factor * baselineRecords)} records</option>`).join("")}
        </select>
        <details class="lab-check">
          <summary>Read the scale</summary>
          <p>Equal distances are equal ratios. Moving one tick right multiplies time by ten.</p>
        </details>
      </div>
      <figure class="lab-drawing">
        <div class="scaling-chart" aria-hidden="true">
          ${["Linear", "Quadratic"].map(label => `
            <div class="scaling-row">
              <span>${label}</span><strong data-factor></strong>
              <div class="scaling-track"><span class="scaling-bar"></span></div>
            </div>`).join("")}
          <div class="scaling-axis">
            ${ticks.map((factor, index) => `<span style="--tick-position:${25 * index}%">${format(factor)}×</span>`).join("")}
          </div>
        </div>
        <figcaption>Time multipliers on a powers-of-ten scale.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>
    <p class="lab-assumption">The model assumes fixed time per record or per pair and ignores overhead.</p>`;

  const input = container.querySelector("#workload-factor");
  const rows = [...container.querySelectorAll(".scaling-row")];

  function update() {
    const multiplier = Number(input.value);
    const { linear, quadratic } = scalingComparison(multiplier, baselineTime);
    [linear, quadratic].forEach(({ factor }, index) => {
      rows[index].style.setProperty("--scaling-width", `${25 * Math.log10(factor)}%`);
      rows[index].querySelector("[data-factor]").textContent = `${format(factor)}×`;
    });

    container.querySelector("[data-reading]").textContent =
      `The input is ${format(baselineRecords * multiplier)} records (${format(multiplier)}× the ${format(baselineRecords)}-record baseline). Linear time is ${format(linear.time)} s (${format(linear.factor)}×). Quadratic time is ${format(quadratic.time)} s (${format(quadratic.factor)}×).`;
  }

  input.addEventListener("change", update);
  update();
}
