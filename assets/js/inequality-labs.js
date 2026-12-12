import {
  inRange, integerBounds, intersectRanges, minimumMarginPrice, scaledRelation, solveLinearInequality,
} from "./inequalities.js";

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 });
const format = value => number.format(value).replace("-", "−");
const dollars = value => currency.format(value);

function lineMarkup(label, candidate = false) {
  return `<div class="range-line">
    <div class="range-line-label"><strong>${label}</strong><span data-rule></span></div>
    <div class="range-track">
      <span class="range-band"></span>
      <span class="range-point" data-endpoint="lower"></span>
      <span class="range-point" data-endpoint="upper"></span>
      ${candidate ? '<span class="range-candidate"></span>' : ""}
    </div>
    <div class="estimate-axis"><span data-axis-start></span><span data-axis-end></span></div>
  </div>`;
}

function drawLine(row, range, start, end, candidate) {
  const position = value => `${Math.min(100, Math.max(0, 100 * (value - start) / (end - start)))}%`;
  const track = row.querySelector(".range-track");
  const band = row.querySelector(".range-band");
  band.hidden = range === null;
  if (range !== null) {
    track.style.setProperty("--range-start", position(range.lower));
    track.style.setProperty("--range-end", position(range.upper));
  }

  for (const [key, included] of [["lower", "includeLower"], ["upper", "includeUpper"]]) {
    const point = row.querySelector(`[data-endpoint="${key}"]`);
    point.hidden = range === null || !Number.isFinite(range[key]);
    if (!point.hidden) {
      point.style.setProperty("--point", position(range[key]));
      point.dataset.included = String(range[included]);
    }
  }

  if (candidate !== undefined) {
    const marker = row.querySelector(".range-candidate");
    marker.style.setProperty("--point", position(candidate));
    marker.dataset.allowed = String(inRange(range, candidate));
  }
  row.querySelector("[data-axis-start]").textContent = format(start);
  row.querySelector("[data-axis-end]").textContent = format(end);
}

export function inequalityReflection(container) {
  const boundary = 3;
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Reflect an inequality</h3>
      <p>Predict which way the shaded side points after multiplying by −2. Then try the boundary as your candidate and switch between strict and inclusive rules.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="reflection-factor">Multiply both sides by</label>
        <select id="reflection-factor" class="lab-select">
          <option value="-2">−2</option><option value="-1">−1</option>
          <option value="1">1</option><option value="2" selected>2</option>
        </select>
        <label for="reflection-rule">Boundary rule</label>
        <select id="reflection-rule" class="lab-select">
          <option value="≤">x ≤ 3</option><option value="&lt;">x &lt; 3</option>
        </select>
        <label for="reflection-candidate">Candidate x <span data-x aria-hidden="true"></span></label>
        <input type="range" id="reflection-candidate" min="-8" max="8" step="1" value="2">
      </div>
      <figure class="lab-drawing">
        <div class="range-diagram" aria-hidden="true">
          ${lineMarkup("Before", true)}
          ${lineMarkup("After", true)}
        </div>
        <figcaption>The tick below each line marks the candidate. Hollow circles exclude endpoints. Shaded rays continue beyond the view.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const factor = container.querySelector("#reflection-factor");
  const rule = container.querySelector("#reflection-rule");
  const candidate = container.querySelector("#reflection-candidate");
  const [before, after] = container.querySelectorAll(".range-line");

  function update() {
    const multiplier = Number(factor.value);
    const x = candidate.valueAsNumber;
    const startRelation = rule.value;
    const transformedRelation = scaledRelation(startRelation, multiplier);
    const limit = multiplier * boundary;
    const beforeRange = solveLinearInequality(1, 0, startRelation, boundary);
    const afterRange = solveLinearInequality(1, 0, transformedRelation, limit);
    const beforeText = `x ${startRelation} ${boundary}`;
    const afterText = `${format(multiplier)}x ${transformedRelation} ${format(limit)}`;

    drawLine(before, beforeRange, -8, 8, x);
    drawLine(after, afterRange, -16, 16, multiplier * x);
    before.querySelector("[data-rule]").textContent = beforeText;
    after.querySelector("[data-rule]").textContent = afterText;
    container.querySelector("[data-x]").textContent = format(x);

    const allowed = inRange(beforeRange, x);
    const direction = multiplier < 0 ? "The order reverses." : "The order stays the same.";
    container.querySelector("[data-reading]").textContent =
      `${beforeText} becomes ${afterText}. ${direction} At x = ${format(x)}, the scaled candidate is ${format(multiplier * x)}. Both comparisons are ${allowed ? "true" : "false"}.`;
  }

  factor.addEventListener("change", update);
  rule.addEventListener("change", update);
  candidate.addEventListener("input", update);
  update();
}

export function priceIntersection(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Find where the price rules overlap</h3>
      <p>Start with an $18 cost, a 25% margin target, and a price strictly below $30. Move the cap to the minimum price and switch between strict and inclusive. Then try a 20% margin and a strict $23 cap to test the whole-dollar rule.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="feasible-cost">Unit cost <span data-cost aria-hidden="true"></span></label>
        <input type="range" id="feasible-cost" min="12" max="30" step="3" value="18">
        <label for="feasible-margin">Minimum gross margin</label>
        <select id="feasible-margin" class="lab-select">
          <option value="0">0%</option><option value="20">20%</option>
          <option value="25" selected>25%</option><option value="50">50%</option>
        </select>
        <label for="feasible-cap">Price cap <span data-cap aria-hidden="true"></span></label>
        <input type="range" id="feasible-cap" min="18" max="42" step="1" value="30">
        <label for="feasible-mode">Cap includes the endpoint?</label>
        <select id="feasible-mode" class="lab-select">
          <option value="strict">No, strictly below</option>
          <option value="inclusive">Yes, at most</option>
        </select>
      </div>
      <figure class="lab-drawing">
        <div class="range-diagram" aria-hidden="true">
          ${lineMarkup("Margin rule")}
          ${lineMarkup("Price cap")}
          ${lineMarkup("Feasible prices")}
        </div>
        <figcaption>The bottom line is the overlap. A filled endpoint counts. A blank line means there is no overlap.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;

  const cost = container.querySelector("#feasible-cost");
  const margin = container.querySelector("#feasible-margin");
  const cap = container.querySelector("#feasible-cap");
  const mode = container.querySelector("#feasible-mode");
  const [marginLine, capLine, overlapLine] = container.querySelectorAll(".range-line");

  function update() {
    const minimum = minimumMarginPrice(cost.valueAsNumber, Number(margin.value));
    const maximum = cap.valueAsNumber;
    const inclusive = mode.value === "inclusive";
    const limitRelation = inclusive ? "≤" : "<";
    const marginRange = solveLinearInequality(1, 0, "≥", minimum);
    const capRange = solveLinearInequality(1, 0, limitRelation, maximum);
    const feasible = intersectRanges(marginRange, capRange);
    const end = Math.ceil(Math.max(minimum, maximum) / 10) * 10 + 5;

    drawLine(marginLine, marginRange, 0, end);
    drawLine(capLine, capRange, 0, end);
    drawLine(overlapLine, feasible, 0, end);
    marginLine.querySelector("[data-rule]").textContent = `p ≥ ${dollars(minimum)}`;
    capLine.querySelector("[data-rule]").textContent = `p ${limitRelation} ${dollars(maximum)}`;
    const interval = feasible === null ? "∅" : `[${format(minimum)}, ${format(maximum)}${inclusive ? "]" : ")"}`;
    const coincidence = feasible !== null && feasible.lower === feasible.upper;
    overlapLine.querySelector("[data-rule]").textContent = coincidence ? `{${format(minimum)}}` : interval;
    container.querySelector("[data-cost]").textContent = dollars(cost.valueAsNumber);
    container.querySelector("[data-cap]").textContent = dollars(maximum);
    cost.setAttribute("aria-valuetext", `${cost.value} dollars`);
    cap.setAttribute("aria-valuetext", `${cap.value} dollars`);

    let summary;
    if (feasible === null) {
      summary = "No price meets both rules.";
    } else if (coincidence) {
      summary = `Only ${dollars(minimum)} meets both rules.`;
    } else {
      const whole = integerBounds(feasible);
      const grid = whole === null ? "No whole-dollar price lies in this range."
        : whole.lower === whole.upper ? `The only whole-dollar price is ${dollars(whole.lower)}.`
        : `Whole-dollar prices run from ${dollars(whole.lower)} to ${dollars(whole.upper)}.`;
      summary = `The feasible range is ${interval} dollars. ${grid}`;
    }
    container.querySelector("[data-reading]").textContent =
      `Minimum price ${dollars(minimum)}. The cap is ${inclusive ? "at most" : "strictly below"} ${dollars(maximum)}. ${summary}`;
  }

  cost.addEventListener("input", update);
  cap.addEventListener("input", update);
  margin.addEventListener("change", update);
  mode.addEventListener("change", update);
  update();
}
