import { alertModel } from "./bayes.js";

const integer = new Intl.NumberFormat("en");
const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 });

export function exploreAlertCounts(container) {
  const sliders = [
    { id: "alert-prior", label: "Base rate of issues", value: 10, max: 1000, unit: 1000 },
    { id: "alert-true-rate", label: "Alerts when there is an issue", value: 90, max: 100, unit: 100 },
    { id: "alert-false-rate", label: "Alerts when there is no issue", value: 5, max: 100, unit: 100 },
  ];
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Count who appears in the alert column</h3>
      <p>Start with a 1% base rate. Look at the two kinds of alerts before comparing the issue rate among alerts with the detector’s 90% alert rate on issues.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        ${sliders.map(({ id, label, value, max }) => `<label for="${id}">${label} <span aria-hidden="true" data-rate></span></label>
          <input id="${id}" type="range" min="0" max="${max}" step="1" value="${value}">`).join("")}
      </div>
      <figure class="lab-drawing">
        <table class="logic-table contingency-table" aria-label="Expected counts of issues and alerts">
          <thead><tr><td></td><th scope="col">Alert</th><th scope="col">No alert</th><th scope="col">Total</th></tr></thead>
          <tbody>
            <tr><th scope="row">Issue</th><td data-count-role="part" data-alert-count="both"></td><td data-alert-count="onlyA"></td><td data-alert-count="countA"></td></tr>
            <tr><th scope="row">No issue</th><td data-count-role="whole" data-alert-count="onlyB"></td><td data-alert-count="neither"></td><td data-alert-count="withoutIssue"></td></tr>
            <tr><th scope="row">Total</th><td data-count-role="whole" data-alert-count="countB"></td><td data-alert-count="withoutAlert"></td><td data-alert-count="total"></td></tr>
          </tbody>
        </table>
        <figcaption>Model counts per 100,000 cases. The alert column contains both true and false alerts.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const inputs = sliders.map(({ id }) => container.querySelector("#" + id));
  const labels = [...container.querySelectorAll("[data-rate]")];
  const reading = container.querySelector("[data-reading]");

  function update() {
    const rates = inputs.map(input => input.valueAsNumber);
    const { counts, aGivenB } = alertModel(...rates);
    const tableCounts = { ...counts, withoutIssue: counts.total - counts.countA, withoutAlert: counts.total - counts.countB };
    inputs.forEach((input, index) => {
      const rate = percent.format(rates[index] / sliders[index].unit);
      input.setAttribute("aria-valuetext", rate);
      labels[index].textContent = rate;
    });
    for (const cell of container.querySelectorAll("[data-alert-count]")) {
      cell.textContent = integer.format(tableCounts[cell.dataset.alertCount]);
    }
    reading.textContent = aGivenB === null
      ? "The model has zero alerts. The probability of an issue given an alert is undefined."
      : `${integer.format(counts.both)} of ${integer.format(counts.countB)} alerts come from cases with an issue. The probability of an issue given an alert is ${percent.format(aGivenB)}.`;
  }
  for (const input of inputs) input.addEventListener("input", update);
  update();
}

const detectors = {
  useful: { hit: 90, falseAlert: 5 },
  neutral: { hit: 20, falseAlert: 20 },
  reversed: { hit: 10, falseAlert: 90 },
};

export function compareAlertEvidence(container) {
  const priors = [10, 100];
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Compare the same signal in two queues</h3>
      <p>Observe an alert in each queue. Switch to no alert and see how the update changes. Try a detector that alerts at the same rate on both kinds of case.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="bayes-detector">Detector</label>
        <select id="bayes-detector" class="lab-select">
          <option value="useful">Usually alerts on issues</option>
          <option value="neutral">Same alert rate for both groups</option>
          <option value="reversed">Usually alerts on cases without an issue</option>
        </select>
        <label for="bayes-evidence">Observed evidence</label>
        <select id="bayes-evidence" class="lab-select"><option value="alert">Alert</option><option value="clear">No alert</option></select>
        <p class="lab-assumption" data-detector-rates></p>
      </div>
      <figure class="lab-drawing">
        <div class="evidence-rates">
          ${priors.map((prior, i) => `<div class="evidence-queue">
            <strong>Queue ${i + 1} · prior ${percent.format(prior / 1000)}</strong>
            <span class="evidence-track" aria-hidden="true"><span data-posterior-bar></span></span>
            <span data-value-after></span>
          </div>`).join("")}
        </div>
        <figcaption>Each bar shows the chance of an issue after the observation, on the same 0–100% scale.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const detector = container.querySelector("#bayes-detector");
  const evidence = container.querySelector("#bayes-evidence");
  const reading = container.querySelector("[data-reading]");
  const bars = [...container.querySelectorAll("[data-posterior-bar]")];
  const values = [...container.querySelectorAll("[data-value-after]")];

  function update() {
    const { hit, falseAlert } = detectors[detector.value];
    const observedAlert = evidence.value === "alert";
    container.querySelector("[data-detector-rates]").textContent = `Alerts on ${hit}% of cases with an issue and ${falseAlert}% of cases without one.`;
    const result = priors.map(prior => {
      const model = alertModel(prior, hit, falseAlert);
      return observedAlert ? model.aGivenB : model.aGivenNotB;
    });
    result.forEach((posterior, i) => {
      bars[i].style.width = `${posterior * 100}%`;
      values[i].textContent = `Posterior ${percent.format(posterior)}`;
    });
    const direction = result[0] > priors[0] / 1000 ? "raises" :
      result[0] < priors[0] / 1000 ? "lowers" : "preserves";
    reading.textContent = `This evidence ${direction} the probability of an issue in both queues. Queue 1: ${percent.format(result[0])}. Queue 2: ${percent.format(result[1])}.`;
  }
  detector.addEventListener("change", update);
  evidence.addEventListener("change", update);
  update();
}
