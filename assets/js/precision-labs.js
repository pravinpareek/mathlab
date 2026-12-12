import { compareRounding, decimalExpansion } from "./precision.js";

export function decimalDigits(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Follow the remainder</h3>
      <p>Predict which fraction will stop and which will repeat. Add digits one at a time to see what each step leaves behind.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="decimal-fraction">Fraction</label>
        <select class="lab-select" id="decimal-fraction">
          <option value="3/8">3/8</option>
          <option value="7/12">7/12</option>
          <option value="2/7">2/7</option>
          <option value="1/3">1/3</option>
        </select>
        <label for="decimal-count">Digits to show <span data-digit-count aria-hidden="true"></span></label>
        <input id="decimal-count" type="range" min="1" max="12" value="3">
      </div>
      <figure class="lab-drawing">
        <strong class="decimal-display" data-decimal-display aria-hidden="true"></strong>
        <div class="decimal-steps" data-decimal-steps aria-hidden="true"></div>
        <figcaption>Each r is the remainder left after that digit. Outlined digits repeat.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const fraction = container.querySelector("#decimal-fraction");
  const digits = container.querySelector("#decimal-count");
  const display = container.querySelector("[data-decimal-display]");
  const blocks = container.querySelector("[data-decimal-steps]");
  const reading = container.querySelector("[data-reading]");

  function update() {
    const [numerator, denominator] = fraction.value.split("/").map(Number);
    const { whole, steps, repeat, terminated } = decimalExpansion(numerator, denominator, digits.valueAsNumber);
    const decimals = steps.map(step => step.digit).join("");
    const expansion = `${whole}.${decimals}${terminated ? "" : "…"}`;
    container.querySelector("[data-digit-count]").textContent = digits.value;
    display.textContent = expansion;
    blocks.innerHTML = steps.map(({ digit, remainder }, index) => `
      <span class="decimal-digit" ${repeat && index >= repeat.start ? 'data-repeating="true"' : ""}>
        <strong>${digit}</strong><small>r ${remainder}</small>
      </span>`).join("");

    const lastRemainder = steps.at(-1).remainder;
    if (repeat) {
      const cycle = decimals.slice(repeat.start, repeat.start + repeat.length);
      const repeatedRemainder = steps[repeat.start + repeat.length - 1].remainder;
      reading.textContent = `${fraction.value} starts with ${expansion} Remainder ${repeatedRemainder} returns. The block ${cycle} now repeats.`;
    } else if (terminated) {
      reading.textContent = `${fraction.value} = ${expansion}. The remainder reaches zero, so the decimal terminates.`;
    } else {
      reading.textContent = `${fraction.value} starts with ${expansion} The last remainder is ${lastRemainder}. Show more digits to follow it.`;
    }
  }

  fraction.addEventListener("change", update);
  digits.addEventListener("input", update);
  update();
}

function money(value) {
  return value.startsWith("-") ? "−$" + value.slice(1) : "$" + value;
}

function signedError(value) {
  return Number(value) > 0 ? "+" + money(value) : money(value);
}

export function roundingOrder(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Round before or after adding?</h3>
      <p>Start with three $1.004 charges. Predict whether two decimal places gives the same total in both orders, then change the amount or the number of charges.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="rounding-amount">Exact charge per entry</label>
        <select class="lab-select" id="rounding-amount">
          <option value="1.004">$1.004</option>
          <option value="1.005">$1.005</option>
          <option value="1.006">$1.006</option>
          <option value="0.335">$0.335</option>
        </select>
        <label for="rounding-count">Number of entries <span data-entry-count aria-hidden="true"></span></label>
        <input id="rounding-count" type="range" min="1" max="20" value="3">
        <label for="rounding-places">Decimal places</label>
        <select class="lab-select" id="rounding-places">
          <option value="0">0 · whole dollars</option>
          <option value="1">1 · tenths of a dollar</option>
          <option value="2" selected>2 · cents</option>
          <option value="3">3 · thousandths</option>
        </select>
      </div>
      <figure class="lab-drawing rounding-figure">
        <div class="rounding-chart" aria-hidden="true">
          ${["Round each entry", "Round the sum"].map(label => `
            <div class="rounding-row">
              <span>${label}</span><strong data-error></strong>
              <div class="rounding-track"><span class="rounding-bar"></span></div>
            </div>`).join("")}
          <div class="rounding-axis"><span data-scale-low></span><span>$0</span><span data-scale-high></span></div>
        </div>
        <figcaption>Signed error relative to the exact sum. Both bars use the same scale.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>
    <p class="lab-assumption">At an exact midpoint, round away from zero.</p>`;

  const charge = container.querySelector("#rounding-amount");
  const count = container.querySelector("#rounding-count");
  const precision = container.querySelector("#rounding-places");
  const rows = [...container.querySelectorAll(".rounding-row")];

  function update() {
    const entries = count.valueAsNumber;
    const places = Number(precision.value);
    const { exact, roundedEach, earlyTotal, lateTotal, earlyError, lateError } =
      compareRounding(charge.value, entries, places);
    const bound = entries / (2 * 10 ** places);
    container.querySelector("[data-entry-count]").textContent = count.value;
    [earlyError, lateError].forEach((error, index) => {
      const offset = 50 * Number(error) / bound;
      const row = rows[index];
      row.style.setProperty("--error-width", `${Math.min(50, Math.abs(offset))}%`);
      row.style.setProperty("--error-start", `${Math.max(0, 50 + Math.min(0, offset))}%`);
      row.dataset.side = error.startsWith("-") ? "negative" : "positive";
      row.querySelector("[data-error]").textContent = signedError(error);
    });

    const boundLabel = money(bound.toFixed(places + 1));
    container.querySelector("[data-scale-low]").textContent = "−" + boundLabel;
    container.querySelector("[data-scale-high]").textContent = "+" + boundLabel;
    container.querySelector("[data-reading]").textContent =
      `Exact sum ${money(exact)}. Round each to ${money(roundedEach)} first and get ${money(earlyTotal)} (error ${signedError(earlyError)}). Round the sum once and get ${money(lateTotal)} (error ${signedError(lateError)}).`;
  }

  charge.addEventListener("change", update);
  count.addEventListener("input", update);
  precision.addEventListener("change", update);
  update();
}
