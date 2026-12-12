import { mountCartesianPlot } from "./cartesian-plot.js";
import { combinedRate, effectiveAnnualRate, equivalentConstantRate } from "./compounding.js";
import { exponentialValue, growthFactor } from "./exponential.js";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const quantity = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const rateLabel = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2, signDisplay: "exceptZero" });
const guide = { color: "--plot-labels", dash: [4, 3] };
const comparisonLine = { color: "--plot-comparison", width: 2, dash: [6, 3] };

export function comparePostingSchedules(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Keep the annual quote and change the posting schedule</h3>
      <p>At a nominal annual rate of 12%, compare annual and monthly posting at month 12. Move back to month 6 to see what has posted so far. Then try a zero or negative quote.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="compound-quote">Nominal annual rate <span data-compound-quote aria-hidden="true"></span></label>
        <input type="range" id="compound-quote" min="-24" max="24" step="1" value="12">
        <label for="compound-postings">Postings per year</label>
        <select id="compound-postings" class="lab-select">
          <option value="1">1 · annual</option>
          <option value="2">2 · every six months</option>
          <option value="4">4 · quarterly</option>
          <option value="12" selected>12 · monthly</option>
        </select>
        <label for="compound-month">Elapsed months <span data-compound-month aria-hidden="true"></span></label>
        <input type="range" id="compound-month" min="0" max="12" step="1" value="12">
        <p class="lab-assumption">Both balances start at $1,000. The model divides the nominal annual quote by the postings per year to get the rate per posting.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption><span class="plot-legend"><span>Annual posting</span><span>Selected schedule</span></span>Vertical steps mark posting dates. Between dates, the plotted balance stays flat.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const quote = container.querySelector("#compound-quote");
  const postings = container.querySelector("#compound-postings");
  const month = container.querySelector("#compound-month");
  const reading = container.querySelector("[data-reading]");
  const initial = 1000;
  const minY = 700;
  const plot = mountCartesianPlot(container.querySelector("canvas"),
    { maxX: 12, minY, maxY: 1300, xStep: 3, yStep: 150, yLabel: "Posted balance ($)" });

  function update() {
    const nominal = quote.valueAsNumber / 100;
    const frequency = Number(postings.value);
    const elapsed = month.valueAsNumber;
    const periodic = nominal / frequency;
    const monthsPerPosting = 12 / frequency;
    const annual = months => exponentialValue(initial, growthFactor(nominal), Math.floor(months / 12));
    const selected = months => exponentialValue(initial, growthFactor(periodic), Math.floor(months / monthsPerPosting));
    const annualAmount = annual(elapsed);
    const selectedAmount = selected(elapsed);
    const effective = effectiveAnnualRate(nominal, frequency);
    container.querySelector("[data-compound-quote]").textContent = rateLabel.format(nominal);
    container.querySelector("[data-compound-month]").textContent = elapsed;
    quote.setAttribute("aria-valuetext", `${quote.value} percent nominal annually`);

    plot("Elapsed months", ({ line, point }) => {
      line(elapsed, minY, elapsed, Math.max(annualAmount, selectedAmount), guide);
      for (let at = monthsPerPosting; at <= 12; at += monthsPerPosting) {
        const previous = selected(at - monthsPerPosting);
        const posted = selected(at);
        line(at - monthsPerPosting, previous, at, previous, { width: 2 });
        line(at, previous, at, posted, { width: 2 });
      }
      line(0, initial, 12, initial, comparisonLine);
      line(12, initial, 12, annual(12), comparisonLine);
      point(elapsed, annualAmount, { radius: 5.5, fill: "--plot-comparison", outline: "--base" });
      point(elapsed, selectedAmount, { radius: annualAmount === selectedAmount ? 3 : 5.5, outline: "--base" });
    });

    reading.textContent = `At month ${elapsed}, the posted balance is ${currency.format(annualAmount)} with annual posting and ${currency.format(selectedAmount)} on the selected schedule. The selected schedule applies ${rateLabel.format(periodic)} per posting and has an effective annual rate of ${rateLabel.format(effective)}. Annual posting has an effective rate of ${rateLabel.format(nominal)}.`;
  }

  quote.addEventListener("input", update);
  postings.addEventListener("change", update);
  month.addEventListener("input", update);
  update();
}

export function exploreEquivalentRate(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Match two different changes with one constant rate</h3>
      <p>Start with a 50% rise followed by a 50% fall. Predict the ending value, then swap the rates. Compare the path after period 1 and the value after period 2.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="compound-first">First-period rate <span data-compound-first aria-hidden="true"></span></label>
        <input type="range" id="compound-first" min="-50" max="50" step="5" value="50">
        <label for="compound-second">Second-period rate <span data-compound-second aria-hidden="true"></span></label>
        <input type="range" id="compound-second" min="-50" max="50" step="5" value="-50">
        <button type="button" class="button quiet" data-swap-rates>Swap rates</button>
        <p class="lab-assumption">The starting value is 100. Both periods have the same length.</p>
      </div>
      <figure class="lab-drawing">
        <canvas class="function-plot" aria-hidden="true"></canvas>
        <figcaption><span class="plot-legend"><span>Equivalent constant rate</span><span>Chosen rates</span></span>Both paths end at the same value.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const first = container.querySelector("#compound-first");
  const second = container.querySelector("#compound-second");
  const reading = container.querySelector("[data-reading]");
  const initial = 100;
  const plot = mountCartesianPlot(container.querySelector("canvas"),
    { maxX: 2, maxY: 250, xStep: 1, yStep: 50, yLabel: "Value" });

  function update() {
    const rates = [first.valueAsNumber / 100, second.valueAsNumber / 100];
    const middle = initial * growthFactor(rates[0]);
    const totalRate = combinedRate(rates);
    const final = initial * growthFactor(totalRate);
    const equivalent = equivalentConstantRate(rates);
    const average = (rates[0] + rates[1]) / 2;
    const averageEnding = exponentialValue(initial, growthFactor(average), 2);
    const equivalentMiddle = initial * growthFactor(equivalent);
    container.querySelector("[data-compound-first]").textContent = rateLabel.format(rates[0]);
    container.querySelector("[data-compound-second]").textContent = rateLabel.format(rates[1]);
    first.setAttribute("aria-valuetext", `${first.value} percent`);
    second.setAttribute("aria-valuetext", `${second.value} percent`);

    plot("Elapsed periods", ({ line, point }) => {
      line(0, initial, 1, middle, { width: 2 });
      line(1, middle, 2, final, { width: 2 });
      line(0, initial, 1, equivalentMiddle, comparisonLine);
      line(1, equivalentMiddle, 2, final, comparisonLine);
      point(0, initial, { radius: 3 });
      point(1, middle, { outline: "--base" });
      point(1, equivalentMiddle, { fill: "--plot-comparison", radius: middle === equivalentMiddle ? 2.5 : 4 });
      point(2, final, { radius: 5, outline: "--base" });
    });

    reading.textContent = `The chosen rates take 100 to ${quantity.format(middle)} and then ${quantity.format(final)}. The total change is ${rateLabel.format(totalRate)}. A constant rate of ${rateLabel.format(equivalent)} per period gives the same ending value. Using the arithmetic average of ${rateLabel.format(average)} each period would end at ${quantity.format(averageEnding)}.`;
  }

  first.addEventListener("input", update);
  second.addEventListener("input", update);
  container.querySelector("[data-swap-rates]").addEventListener("click", () => {
    const oldFirst = first.value;
    first.value = second.value;
    second.value = oldFirst;
    update();
  });
  update();
}
