import { approximateBinaryExperiment, compareGain, rolloutDecision } from "./experiment-interpretation.js";
import { probabilityLabel } from "./probability-bars.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const signed = new Intl.NumberFormat("en", { maximumFractionDigits: 2, signDisplay: "exceptZero" });
const pp = value => signed.format(value * 100);
const formatInterval = interval => `[${pp(interval.lower)}, ${pp(interval.upper)}]`;

const effectCases = {
  pilot: [{ successes: 100, size: 1000 }, { successes: 120, size: 1000 }],
  full: [{ successes: 1000, size: 10000 }, { successes: 1200, size: 10000 }],
  tiny: [{ successes: 10000, size: 100000 }, { successes: 10300, size: 100000 }],
};
const statusText = {
  above: "The full interval meets the minimum gain.",
  below: "The full interval falls short of the minimum gain.",
  overlaps: "The interval includes gains below and at or above the minimum.",
};

export function compareDecisionThresholds(container) {
  const results = Object.fromEntries(Object.entries(effectCases).map(([key, [a, b]]) => [key, approximateBinaryExperiment(a, b)]));
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Compare the interval to zero and to the minimum gain</h3>
      <p>Compare the pilot and the larger test with the same estimated gain. Then try the precise small gain. Does a small p-value tell you whether the gain meets your target?</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="interpret-case">Experiment result</label>
        <select id="interpret-case" class="lab-select"><option value="pilot">Pilot · +2 points</option><option value="full">Larger study · +2 points</option><option value="tiny">Precise small gain · +0.3 points</option></select>
        <label for="interpret-minimum">Minimum worthwhile gain <span data-interpret-minimum aria-hidden="true"></span></label>
        <input id="interpret-minimum" type="range" min="0.5" max="3" step="0.5" value="1">
        <p class="lab-assumption">Each result uses assigned users and a two-sided 95% normal approximation for the difference in independent proportions.</p>
      </div>
      <figure class="lab-drawing">
        <div class="interpret-axis" aria-hidden="true">
          <div class="interval-track">
            <span data-interpret-range></span><i data-interpret-estimate></i>
            <b data-interpret-zero></b><b data-interpret-target></b>
          </div>
          <div class="interval-axis-labels"><span>−3</span><span>0</span><span>+3</span><span>+6 pp</span></div>
        </div>
        <figcaption>The band is the interval and the dot is the estimate. A solid line marks zero and a dashed line marks the minimum worthwhile gain.</figcaption>
      </figure>
    </div>
    <p role="status" class="lab-reading" data-reading></p>`;
  const choice = container.querySelector("#interpret-case");
  const minimum = container.querySelector("#interpret-minimum");
  const range = container.querySelector("[data-interpret-range]");
  const reading = container.querySelector("[data-reading]");
  const map = points => `${(points + 3) / 9 * 100}%`;
  function update() {
    const target = minimum.valueAsNumber;
    const { difference, interval, p } = results[choice.value];
    container.querySelector("[data-interpret-minimum]").textContent = number.format(target) + " pp";
    minimum.setAttribute("aria-valuetext", number.format(target) + " percentage points");
    range.style.left = map(interval.lower * 100);
    range.style.width = `${(interval.upper - interval.lower) * 10000 / 9}%`;
    container.querySelector("[data-interpret-estimate]").style.left = map(difference * 100);
    container.querySelector("[data-interpret-zero]").style.left = map(0);
    container.querySelector("[data-interpret-target]").style.left = map(target);
    reading.textContent = `Estimated change ${pp(difference)} percentage points. 95% interval ${formatInterval(interval)} points. Two-sided p-value ${probabilityLabel(p)}. ${statusText[compareGain(interval, target / 100)]}`;
  }
  choice.addEventListener("change", update);
  minimum.addEventListener("input", update);
  update();
}

const guardCounts = { uncertain: 125, clear: 105, breach: 200 };
const actionLabels = { rollout: "Roll out under the planned rule", hold: "Hold and investigate", stop: "Stop and resolve the guardrail breach" };

export function interpretRolloutEvidence(container) {
  const gate = 0.004;
  const minimum = 0.01;
  const primary = approximateBinaryExperiment(...effectCases.full);
  const guardrails = Object.fromEntries(Object.entries(guardCounts).map(([key, successes]) => [
    key, approximateBinaryExperiment({ successes: 100, size: 10000 }, { successes, size: 10000 }),
  ]));
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Make a decision with an error-rate guardrail</h3>
      <p>The plan requires a conversion gain of at least one percentage point and an error-rate increase of at most 0.4 points. Use both intervals to choose a decision.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="rollout-case">Observed error-rate result</label>
        <select class="lab-select" id="rollout-case"><option value="uncertain">125 B errors vs 100 A errors</option><option value="clear">105 B errors vs 100 A errors</option><option value="breach">200 B errors vs 100 A errors</option></select>
        <label for="rollout-decision">Your recommendation</label>
        <select class="lab-select" id="rollout-decision"><option value="">Choose a recommendation</option>${Object.entries(actionLabels).map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}</select>
        <button type="button" class="button primary" data-check-rollout disabled>Check recommendation</button>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table" aria-label="Estimated changes and 95 percent intervals">
          <thead><tr><th scope="col">Metric</th><th scope="col">Change</th><th scope="col">95% interval</th></tr></thead>
          <tbody>
            <tr><th scope="row">Conversion</th><td>${pp(primary.difference)}</td><td>${formatInterval(primary.interval)}</td></tr>
            <tr><th scope="row">Errors</th><td data-guard-effect></td><td data-guard-interval></td></tr>
          </tbody>
        </table>
        <figcaption>Changes and intervals are in percentage points. There are 10,000 assigned users per arm.</figcaption>
      </figure>
    </div>
    <p role="status" class="lab-reading" data-reading></p>`;
  const result = container.querySelector("#rollout-case");
  const action = container.querySelector("#rollout-decision");
  const check = container.querySelector("[data-check-rollout]");
  const reading = container.querySelector("[data-reading]");
  const guidance = {
    rollout: "The conversion interval meets the gain requirement and the error interval stays below the cap.",
    hold: "The conversion interval meets the gain requirement. The error interval extends above the cap, so the guardrail remains unresolved.",
    stop: "Even the lower endpoint of the error interval is above the cap. The conversion gain does not clear that guardrail.",
  };
  function update(checked = false) {
    const guard = guardrails[result.value];
    const correct = rolloutDecision(primary.interval, minimum, guard.interval, gate);
    container.querySelector("[data-guard-effect]").textContent = pp(guard.difference);
    container.querySelector("[data-guard-interval]").textContent = formatInterval(guard.interval);
    check.disabled = !action.value;
    if (!checked) {
      reading.textContent = "Choose an action that accounts for the conversion interval and the error interval.";
      return;
    }
    reading.textContent = action.value === correct
      ? `Correct. ${actionLabels[correct]}. ${guidance[correct]}`
      : `Recheck the error interval against the 0.4-point cap. ${guidance[correct]}`;
  }
  result.addEventListener("change", () => { action.value = ""; update(); });
  action.addEventListener("change", () => update());
  check.addEventListener("click", () => update(true));
  update();
}
