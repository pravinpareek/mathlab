import { compareToThreshold, countHeads, groupDistribution, twoCoinOutcomes } from "./discrete-distributions.js";
import { eventMass } from "./probability.js";

const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 });
const thresholds = [
  { value: "ge", label: "At least", symbol: "≥" },
  { value: "gt", label: "More than", symbol: ">" },
  { value: "le", label: "At most", symbol: "≤" },
  { value: "lt", label: "Fewer than", symbol: "<" },
];
const tickets = [44, 26, 14, 10, 6].map((weight, value) => ({ value, weight }));

export function exploreOutcomeMapping(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Send each outcome to a numerical value</h3>
      <p>Start with two fair tosses. Find the outcomes that map to one head. Switch to “Any heads” and watch how the same four outcomes are grouped.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="coin-heads-rate">Chance of heads per toss <span data-coin-rate aria-hidden="true"></span></label>
        <input id="coin-heads-rate" type="range" min="0" max="100" value="50">
        <label for="coin-mapping">Value of X</label>
        <select id="coin-mapping" class="lab-select">
          <option value="count">Number of heads</option>
          <option value="indicator">Any heads (1 for yes, 0 for no)</option>
        </select>
        <p class="lab-assumption">The two tosses are independent and use the same chance of heads.</p>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table" aria-label="Ordered tosses grouped by numerical value">
          <thead><tr><th scope="col">Value</th><th scope="col">Outcomes</th><th scope="col">Probability</th></tr></thead>
          <tbody data-coin-groups></tbody>
        </table>
        <figcaption>Each row joins every outcome that gives the same value of X. Each probability adds the masses of those outcomes.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const heads = container.querySelector("#coin-heads-rate");
  const mapping = container.querySelector("#coin-mapping");
  const table = container.querySelector("[data-coin-groups]");
  const reading = container.querySelector("[data-reading]");

  function update() {
    const displayedRate = percent.format(heads.valueAsNumber / 100);
    heads.setAttribute("aria-valuetext", displayedRate);
    container.querySelector("[data-coin-rate]").textContent = displayedRate;
    const outcomes = twoCoinOutcomes(heads.valueAsNumber);
    const indicator = mapping.value === "indicator";
    const valueOf = pair => indicator ? Number(countHeads(pair) > 0) : countHeads(pair);
    const groups = groupDistribution(outcomes, valueOf);
    const total = groups.reduce((sum, { weight }) => sum + weight, 0);
    table.innerHTML = groups.map(({ value, weight }) => `
      <tr><th scope="row">${value}</th>
      <td>${outcomes.filter(outcome => valueOf(outcome.value) === value).map(outcome => outcome.value).join(", ")}</td>
      <td>${percent.format(weight / total)}</td></tr>`).join("");
    const one = groups.find(({ value }) => value === 1);
    reading.textContent = `X = 1 means ${indicator ? "at least one head" : "exactly one head"}. Its probability is ${percent.format(one.weight / total)}.`;
  }
  heads.addEventListener("input", update);
  mapping.addEventListener("change", update);
  update();
}

export function exploreDistributionTail(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>See which masses cross a threshold</h3>
      <p>Compare “at least 2” with “more than 2” for the number of tickets opened by a team each day. Which probability belongs to the boundary itself?</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="tail-bound">Ticket threshold <span data-tail-threshold aria-hidden="true"></span></label>
        <input id="tail-bound" type="range" min="0" max="5" value="2">
        <label for="tail-mode">Event to highlight</label>
        <select id="tail-mode" class="lab-select">
          ${thresholds.map(({ value, label }) => `<option value="${value}">${label}</option>`).join("")}
        </select>
      </div>
      <figure class="lab-drawing">
        <ul class="mass-chart" aria-label="Probability masses for ticket counts">
          ${tickets.map(({ value, weight }) => `<li data-ticket-mass="${value}">
            <span>${value}</span><span class="mass-track" aria-hidden="true"><span style="width:${weight}%"></span></span>
            <span>${weight}% <span data-ticket-mark></span></span>
          </li>`).join("")}
        </ul>
        <figcaption>Each bar shows a model probability on a common 0–100% scale. A dot marks a count included in the event.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const limit = container.querySelector("#tail-bound");
  const mode = container.querySelector("#tail-mode");
  const bars = [...container.querySelectorAll("[data-ticket-mass]")];
  const reading = container.querySelector("[data-reading]");

  function update() {
    const t = limit.valueAsNumber;
    const { label, symbol } = thresholds.find(({ value }) => value === mode.value);
    const includes = compareToThreshold(mode.value, t);
    const { probability } = eventMass(tickets, includes);
    const cdf = eventMass(tickets, compareToThreshold("le", t)).probability;
    container.querySelector("[data-tail-threshold]").textContent = t;
    bars.forEach((bar, i) => {
      const selected = includes(tickets[i].value);
      bar.dataset.massSelected = selected;
      bar.querySelector("[data-ticket-mark]").textContent = selected ? "•" : "";
      const { value, weight } = tickets[i];
      bar.setAttribute("aria-label", `${value} ${value === 1 ? "ticket" : "tickets"}, ${weight} percent, ${selected ? "included" : "outside the event"}`);
    });
    reading.textContent = `${label} ${t} ${t === 1 ? "ticket" : "tickets"}: P(X ${symbol} ${t}) = ${percent.format(probability)}. The cumulative probability F(${t}) is ${percent.format(cdf)}.`;
  }
  limit.addEventListener("input", update);
  mode.addEventListener("change", update);
  update();
}
