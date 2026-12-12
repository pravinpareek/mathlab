import { mountCartesianPlot } from "./cartesian-plot.js";
import { affineValue, priceAt, priceDomains } from "./functions.js";
import { integerBounds } from "./inequalities.js";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 });
const dollars = value => currency.format(value);

function mountPricePlot(canvas, axes) {
  const plot = mountCartesianPlot(canvas, axes);
  return ({ fixed, rate, domain, input }) => {
    const amount = value => affineValue(fixed, rate, value);
    const selected = priceAt(input, fixed, rate, domain);
    plot(domain.unit === "seats" ? "Seats" : "Hours", ({ line, point }) => {
      const guide = { color: "--plot-labels", dash: [4, 3] };
      line(input, 0, input, selected ?? axes.maxY, guide);
      if (selected !== null) line(0, selected, input, selected, guide);

      if (domain.whole) {
        const { lower, upper } = integerBounds(domain);
        for (let seat = lower; seat <= upper; seat++) point(seat, amount(seat), { radius: 3.2 });
      } else {
        line(domain.lower, amount(domain.lower), domain.upper, amount(domain.upper), { width: 2 });
        for (const [endpoint, included] of [[domain.lower, domain.includeLower], [domain.upper, domain.includeUpper]]) {
          point(endpoint, amount(endpoint), { fill: included ? "--plot-trace" : "--base", outline: "--plot-trace" });
        }
      }

      if (selected !== null) point(input, selected, { radius: 5.2, outline: "--base" });
    });
  };
}

export function pricingGraph(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Read a price from the graph</h3>
      <p>Move from six seats to eight and compare the costs. Then change just the fixed fee. Which feature of the graph changes?</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="quote-seats">Seat count <span data-seats aria-hidden="true"></span></label>
        <input type="range" id="quote-seats" min="0" max="10" step="1" value="6">
        <label for="quote-fixed">Fixed fee <span data-fixed aria-hidden="true"></span></label>
        <input type="range" id="quote-fixed" min="0" max="40" step="5" value="20">
        <label for="quote-rate">Charge per seat <span data-rate aria-hidden="true"></span></label>
        <input type="range" id="quote-rate" min="1" max="8" step="1" value="5">
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption>Each dot quotes one whole seat count. The dashed guides trace the selected input and output to the axes.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>
    <details class="lab-check">
      <summary>See the pricing table</summary>
      <table class="pricing-table">
        <caption>Sample points from the current graph</caption>
        <thead><tr><th scope="col">Seats</th><th scope="col">Total cost</th></tr></thead>
        <tbody data-quotes></tbody>
      </table>
    </details>`;

  const seats = container.querySelector("#quote-seats");
  const fixed = container.querySelector("#quote-fixed");
  const rate = container.querySelector("#quote-rate");
  const table = container.querySelector("[data-quotes]");
  const redraw = mountPricePlot(container.querySelector("canvas"), { maxX: 10, maxY: 120 });

  function update() {
    const input = seats.valueAsNumber;
    const fee = fixed.valueAsNumber;
    const unitRate = rate.valueAsNumber;
    const total = priceAt(input, fee, unitRate, priceDomains.seats);
    const seatLabel = input === 1 ? "1 seat" : `${input} seats`;
    seats.setAttribute("aria-valuetext", seatLabel);
    fixed.setAttribute("aria-valuetext", `${fee} dollars`);
    rate.setAttribute("aria-valuetext", `${unitRate} dollars per seat`);
    container.querySelector("[data-seats]").textContent = input;
    container.querySelector("[data-fixed]").textContent = dollars(fee);
    container.querySelector("[data-rate]").textContent = dollars(unitRate);
    redraw({ input, fixed: fee, rate: unitRate, domain: priceDomains.seats });
    const examples = [...new Set([0, input, Math.min(input + 2, 10), 10])];
    table.innerHTML = examples.map(count => `<tr ${count === input ? 'data-selected="true"' : ""}>
      <th scope="row">${count}</th><td>${dollars(priceAt(count, fee, unitRate, priceDomains.seats))}</td></tr>`).join("");
    container.querySelector("[data-reading]").textContent =
      `Point (${input}, ${total}) means ${seatLabel} cost${input === 1 ? "s" : ""} ${dollars(total)}. The intercept is ${dollars(fee)}, and the slope is ${dollars(unitRate)} per seat.`;
  }

  for (const input of [seats, fixed, rate]) input.addEventListener("input", update);
  update();
}

export function functionDomain(container) {
  const fixed = 20;
  const rate = 5;
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Keep the rule and change the domain</h3>
      <p>Keep the input at 6.5 and change whole seats to fractional hours. Then switch to the positive-hours pilot and try zero and eight hours.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="function-policy">Input policy</label>
        <select id="function-policy" class="lab-select">
          <option value="seats">Whole seats from 0 to 10</option>
          <option value="hours">Fractional hours from 0 to 10</option>
          <option value="pilot">Pilot hours above 0 through 8</option>
        </select>
        <label for="function-input">Candidate input <span data-input aria-hidden="true"></span></label>
        <input type="range" id="function-input" min="0" max="12" step="0.5" value="6.5">
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption>A hollow endpoint is excluded. A vertical guide with no highlighted point marks an input outside the domain.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const policy = container.querySelector("#function-policy");
  const candidate = container.querySelector("#function-input");
  const redraw = mountPricePlot(container.querySelector("canvas"), { maxX: 12, maxY: 80 });

  function update() {
    const domain = priceDomains[policy.value];
    const input = candidate.valueAsNumber;
    const total = priceAt(input, fixed, rate, domain);
    const lower = affineValue(fixed, rate, domain.lower);
    const upper = affineValue(fixed, rate, domain.upper);
    redraw({ input, fixed, rate, domain });
    candidate.setAttribute("aria-valuetext", `${input} ${domain.unit}`);
    container.querySelector("[data-input]").textContent = `${input} ${domain.unit}`;
    const quote = total === null ? `${input} ${domain.unit} is outside the domain. The graph has no point there.`
      : `The graph has point (${input}, ${total}), so the total cost is ${dollars(total)}.`;
    const range = domain.whole ? `The output range is ${dollars(lower)}, ${dollars(lower + rate)}, and so on through ${dollars(upper)}.`
      : `The output range is ${domain.includeLower ? "[" : "("}${lower}, ${upper}] dollars.`;
    container.querySelector("[data-reading]").textContent = `${quote} ${range}`;
  }

  policy.addEventListener("change", update);
  candidate.addEventListener("input", update);
  update();
}
