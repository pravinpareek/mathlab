import { auditCards, auditWeeks, compareRates, conversionRate } from "./dashboard-audit.js";
import { gradeExercise } from "./grading.js";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const percent = value => `${number.format(100 * value)}%`;
const signed = value => value === 0 ? "0" : `${value < 0 ? "−" : "+"}${number.format(Math.abs(value))}`;

export function compareDashboardViews(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Check the overall result against each device</h3>
      <p>Start with observed traffic, then inspect desktop, mobile, and an equal 50/50 mix. Which rates describe what happened, and which answer what would happen under shared weights?</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="audit-basis">Comparison basis</label>
        <select id="audit-basis" class="lab-select">
          <option value="observed">Observed traffic</option>
          <option value="desktop">Desktop only</option>
          <option value="mobile">Mobile only</option>
          <option value="common">Common 50/50 mix</option>
        </select>
        <p class="lab-assumption">Each visit belongs to one device group. Counts show conversions divided by visits.</p>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table" aria-label="Conversion counts and selected rates">
          <thead><tr><th scope="col">Period</th><th scope="col">Desktop</th><th scope="col">Mobile</th><th scope="col">Rate</th></tr></thead>
          <tbody>${auditWeeks.map(({ label, desktop, mobile }) => `<tr><th scope="row">${label}</th><td>${desktop.successes}/${desktop.exposures}</td><td>${mobile.successes}/${mobile.exposures}</td><td data-audit-rate></td></tr>`).join("")}</tbody>
        </table>
        <figcaption>The source counts stay fixed. The last column uses the selected comparison basis.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const basis = container.querySelector("#audit-basis");
  const cells = [...container.querySelectorAll("[data-audit-rate]")];
  const reading = container.querySelector("[data-reading]");

  function update() {
    const [before, after] = auditWeeks.map(week => conversionRate(week, basis.value));
    const { points, relative } = compareRates(before, after);
    cells[0].textContent = percent(before);
    cells[1].textContent = percent(after);
    const explanation = basis.value === "observed" ? "Mobile traffic grew from 10% to 90% of visits."
      : basis.value === "common" ? "Both weeks give desktop and mobile the same 50/50 weights." : "This comparison holds the device group fixed.";
    const pointUnit = Math.abs(Math.round(points * 100)) === 100 ? "point" : "points";
    reading.textContent = `Week A is ${percent(before)} and Week B is ${percent(after)}. The change is ${signed(points)} percentage ${pointUnit}, or ${signed(relative * 100)}% relative to Week A. ${explanation}`;
  }
  basis.addEventListener("change", update);
  update();
}

export function repairDashboardCards(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Repair the dashboard and write a short audit note</h3>
      <p>Review each claim. Choose a corrected headline and check the reasoning. Use the results to explain the conversion change in three sentences.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="audit-card">Dashboard card</label>
        <select id="audit-card" class="lab-select">${auditCards.map(({ label }, index) => `<option value="${index}">${label}</option>`).join("")}</select>
        <label for="audit-repair">Replacement headline</label>
        <select id="audit-repair" class="lab-select"></select>
        <button type="button" class="button primary" data-check-card>Check headline</button>
      </div>
      <figure class="lab-drawing">
        <blockquote data-audit-claim></blockquote>
        <figcaption>Draft dashboard claim</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status">Choose a replacement headline to check.</p>
    <label class="answer-label" for="audit-note">Your audit note</label>
    <textarea id="audit-note" class="answer-input audit-note" rows="4" maxlength="2000" aria-describedby="audit-note-guide"></textarea>
    <p id="audit-note-guide">Report the observed change, explain how the mix shifted, and state what happens under a common mix.</p>
    <details class="lab-check"><summary>Compare with a model audit note</summary>
      <p>Observed conversion rose from 11% to 18%, up 7 percentage points. Mobile had the higher conversion rate in both weeks and grew from 10% to 90% of visits, so it pulled the pooled rate toward the higher-rate group. Under a common 50/50 mix, conversion fell from 15% to 14%, consistent with a decline within each device group.</p>
    </details>`;
  const selector = container.querySelector("#audit-card");
  const repair = container.querySelector("#audit-repair");
  const claim = container.querySelector("[data-audit-claim]");
  const reading = container.querySelector("[data-reading]");
  const note = container.querySelector("#audit-note");
  const card = () => auditCards[Number(selector.value)];
  const draftKey = "mathlab.v1:" + new URL(".", location.href).pathname + ":draft:w04-l05";
  try {
    note.value = localStorage.getItem(draftKey) ?? "";
  } catch {
    // The draft is still editable when storage is unavailable.
  }
  note.addEventListener("input", () => {
    try {
      localStorage.setItem(draftKey, note.value);
    } catch {
      // Keep the draft in the open page when storage is unavailable.
    }
  });

  function update() {
    claim.textContent = card().claim;
    repair.innerHTML = `<option value="">Choose a correction</option>${card().options.map(({ id, text }) => `<option value="${id}">${text}</option>`).join("")}`;
    reading.textContent = "Choose a replacement headline to check.";
  }
  selector.addEventListener("change", update);
  container.querySelector("[data-check-card]").addEventListener("click", () => {
    const result = gradeExercise(card(), repair.value);
    reading.textContent = result.status === "correct" ? `Correct. ${card().explanation}`
      : result.feedback ?? "Choose a replacement headline to check.";
  });
  update();
}
