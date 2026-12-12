import { bitsPerByte, convertUnits, megasPerGiga, transferSeconds } from "./units.js";

const quantity = new Intl.NumberFormat("en", { maximumFractionDigits: 8 });
const chartNumber = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const cases = {
  time: { from: "s", to: "ms", factor: 1000, start: 0.35, leftover: "s²/ms" },
  data: { from: "MB", to: "Mbit", factor: bitsPerByte, start: 2, leftover: "MB²/Mbit" },
  area: { from: "km²", to: "m²", factor: 1000 ** 2, start: 0.04, leftover: "km⁴/m²" },
};

export function conversionFactor(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Build a conversion factor</h3>
      <p>Predict which orientation will cancel the starting unit. Flip the fraction to test your prediction, then try the area conversion.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="conversion-kind">Quantity to convert</label>
        <select class="lab-select" id="conversion-kind">
          <option value="time">Time · s to ms</option>
          <option value="data">Data · MB to Mbit</option>
          <option value="area">Area · km² to m²</option>
        </select>
        <label for="conversion-value">Starting value <span data-value aria-hidden="true"></span></label>
        <input type="range" id="conversion-value" min="0.01" max="5" step="0.01" value="0.35">
        <button type="button" class="button quiet" data-flip aria-pressed="false">Flip the factor</button>
      </div>
      <figure class="lab-drawing factor-drawing">
        <div class="factor-expression" aria-hidden="true">
          <div class="factor-term"><span data-start></span> <span class="factor-unit" data-start-unit></span></div>
          <span>×</span>
          <div class="factor-fraction">
            <div><span data-top></span> <span class="factor-unit" data-top-unit></span></div>
            <div><span data-bottom></span> <span class="factor-unit" data-bottom-unit></span></div>
          </div>
          <div class="factor-result">= <strong data-result></strong> <span data-result-unit></span></div>
        </div>
        <figcaption>Matching units cancel across the fraction bar.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const kind = container.querySelector("#conversion-kind");
  const startInput = container.querySelector("#conversion-value");
  const flip = container.querySelector("[data-flip]");
  const feedback = container.querySelector("[data-reading]");
  const inputUnit = container.querySelector("[data-start-unit]");
  const denominatorUnit = container.querySelector("[data-bottom-unit]");

  function update() {
    const { from, to, factor, leftover } = cases[kind.value];
    const flipped = flip.getAttribute("aria-pressed") === "true";
    const start = startInput.valueAsNumber;
    const result = convertUnits(start, flipped ? 1 / factor : factor);
    const resultUnit = flipped ? leftover : to;
    const top = flipped ? 1 : factor;
    const bottom = flipped ? factor : 1;
    const topUnit = flipped ? from : to;
    const bottomUnit = flipped ? to : from;
    const startingQuantity = `${quantity.format(start)} ${from}`;

    startInput.setAttribute("aria-valuetext", startingQuantity);
    const text = {
      value: startingQuantity,
      start: quantity.format(start),
      "start-unit": from,
      top: quantity.format(top),
      "top-unit": topUnit,
      bottom: quantity.format(bottom),
      "bottom-unit": bottomUnit,
      result: quantity.format(result),
      "result-unit": resultUnit,
    };
    for (const [key, value] of Object.entries(text)) {
      container.querySelector(`[data-${key}]`).textContent = value;
    }
    inputUnit.dataset.cancelled = String(!flipped);
    denominatorUnit.dataset.cancelled = String(!flipped);

    const expression = `${startingQuantity} × (${quantity.format(top)} ${topUnit} ÷ ${quantity.format(bottom)} ${bottomUnit}) = ${quantity.format(result)} ${resultUnit}.`;
    const detail = flipped ? `Flip the factor to cancel ${from} and leave ${to}.` : `The ${from} units cancel.`;
    feedback.textContent = `${expression} ${detail}`;
    feedback.dataset.flipped = String(flipped);
  }

  kind.addEventListener("change", () => {
    startInput.value = cases[kind.value].start;
    update();
  });
  startInput.addEventListener("input", update);
  flip.addEventListener("click", () => {
    flip.setAttribute("aria-pressed", String(flip.getAttribute("aria-pressed") === "false"));
    update();
  });
  update();
}

export function transferRate(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Estimate a model download</h3>
      <p>Predict how long the same file will take when throughput doubles. Then switch the calculation between megabits and megabytes and compare the result.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="transfer-size">Model size <span data-size aria-hidden="true"></span></label>
        <input type="range" id="transfer-size" min="0.2" max="4" step="0.2" value="2.4">
        <label for="transfer-speed">Sustained throughput <span data-speed aria-hidden="true"></span></label>
        <input type="range" id="transfer-speed" min="200" max="1200" step="100" value="800">
        <label for="transfer-unit">Show arithmetic in</label>
        <select class="lab-select" id="transfer-unit">
          <option value="Mbit">Megabits</option>
          <option value="MB">Megabytes</option>
        </select>
      </div>
      <figure class="lab-drawing">
        <div class="transfer-chart" aria-hidden="true">
          ${["Half rate", "Selected rate", "Double rate"].map(label => `
            <div class="transfer-row">
              <span class="transfer-name">${label} <small data-rate></small></span>
              <span class="transfer-track"><span class="transfer-bar"></span></span>
              <strong data-seconds></strong>
            </div>`).join("")}
        </div>
        <figcaption data-transfer-scale></figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>
    <p class="lab-assumption">The estimate assumes constant throughput available to the file transfer and ignores setup delays.</p>`;

  const size = container.querySelector("#transfer-size");
  const speed = container.querySelector("#transfer-speed");
  const unit = container.querySelector("#transfer-unit");
  const rows = [...container.querySelectorAll(".transfer-row")];

  function update() {
    const fileGB = size.valueAsNumber;
    const rate = speed.valueAsNumber;
    const rates = [rate / 2, rate, rate * 2];
    const times = rates.map(candidate => transferSeconds(fileGB, candidate));
    const scale = Math.ceil(times[0] / 60) * 60;
    const megabitMode = unit.value === "Mbit";
    const bitsFactor = megabitMode ? bitsPerByte : 1;
    const dataSize = convertUnits(fileGB, megasPerGiga) * bitsFactor;
    const dataRate = rate / bitsPerByte * bitsFactor;

    const sizeLabel = `${chartNumber.format(fileGB)} GB`;
    const speedLabel = `${chartNumber.format(rate)} Mbit/s`;
    size.setAttribute("aria-valuetext", sizeLabel);
    speed.setAttribute("aria-valuetext", speedLabel);
    container.querySelector("[data-size]").textContent = sizeLabel;
    container.querySelector("[data-speed]").textContent = speedLabel;
    rows.forEach((row, index) => {
      row.style.setProperty("--bar-width", `${100 * times[index] / scale}%`);
      row.querySelector("[data-rate]").textContent = `${chartNumber.format(rates[index])} Mbit/s`;
      row.querySelector("[data-seconds]").textContent = `${chartNumber.format(times[index])} s`;
    });
    container.querySelector("[data-transfer-scale]").textContent = `All three bars use a 0–${scale} s scale.`;
    const [slow, selected, fast] = times.map(value => chartNumber.format(value));
    const relation = Math.abs(times[1] - Math.round(times[1] * 100) / 100) < 1e-9 ? "=" : "≈";
    container.querySelector("[data-reading]").textContent =
      `${chartNumber.format(dataSize)} ${unit.value} ÷ (${chartNumber.format(dataRate)} ${unit.value}/s) ${relation} ${selected} s. Half the rate takes about ${slow} s. Double the rate takes about ${fast} s.`;
  }

  size.addEventListener("input", update);
  speed.addEventListener("input", update);
  unit.addEventListener("change", update);
  update();
}
