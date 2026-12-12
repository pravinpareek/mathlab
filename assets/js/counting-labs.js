import { countSelections, listSelections } from "./counting.js";

const letters = ["A", "B", "C", "D", "E"];
const label = selection => selection.map(item => letters[item]).join("") || "Empty selection";
const integer = new Intl.NumberFormat("en");

export function exploreSelectionRules(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Change what counts as one outcome</h3>
      <p>Start with four labels and two slots. Predict which two entries merge when order stops mattering. Allow repeats next and look for outcomes such as AA.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="selection-items">Available labels <span data-selection-items aria-hidden="true"></span></label>
        <input type="range" id="selection-items" min="2" max="5" step="1" value="4">
        <label for="selection-slots">Slots to fill <span data-selection-slots aria-hidden="true"></span></label>
        <input type="range" id="selection-slots" min="0" max="4" step="1" value="2">
        <label for="selection-order">Does order matter?</label>
        <select id="selection-order" class="lab-select"><option value="ordered">Yes · AB and BA differ</option><option value="unordered">No · AB and BA merge</option></select>
        <label for="selection-repeat">May a label repeat?</label>
        <select id="selection-repeat" class="lab-select"><option value="distinct">No · each label once</option><option value="repeat">Yes · reuse labels</option></select>
      </div>
      <figure class="lab-drawing">
        <p data-selection-rule></p>
        <ul class="selection-examples" data-selection-examples aria-label="Example outcomes"></ul>
        <figcaption data-selection-caption></figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const items = container.querySelector("#selection-items");
  const slots = container.querySelector("#selection-slots");
  const order = container.querySelector("#selection-order");
  const repeat = container.querySelector("#selection-repeat");
  const rule = container.querySelector("[data-selection-rule]");
  const examples = container.querySelector("[data-selection-examples]");
  const caption = container.querySelector("[data-selection-caption]");
  const reading = container.querySelector("[data-reading]");
  const maxExamples = 8;

  function update() {
    const n = items.valueAsNumber;
    const k = slots.valueAsNumber;
    const ordered = order.value === "ordered";
    const replacement = repeat.value === "repeat";
    const options = { ordered, replacement };
    const count = countSelections(n, k, options);
    const available = letters.slice(0, n).join(", ");
    container.querySelector("[data-selection-items]").textContent = available;
    container.querySelector("[data-selection-slots]").textContent = k;

    if (!k) rule.textContent = "Filling zero slots gives one empty selection.";
    else if (!count) rule.textContent = "There are too few labels to fill the slots without repeats.";
    else if (ordered) {
      const factors = Array.from({ length: k }, (_, i) => replacement ? n : n - i);
      rule.textContent = `Choices by slot: ${factors.join(" × ")}`;
    } else if (replacement) rule.textContent = `Place ${n - 1} separators among ${k + n - 1} positions.`;
    else rule.textContent = `Choose ${k} labels. List each group in alphabetical order.`;

    const shown = [];
    for (const selection of listSelections(n, k, options)) {
      const chip = document.createElement("li");
      chip.textContent = label(selection);
      shown.push(chip);
      if (shown.length === maxExamples) break;
    }
    examples.replaceChildren(...shown);
    caption.textContent = count > maxExamples ? `First ${maxExamples} outcomes in alphabetical order.` : "";
    reading.textContent = `${integer.format(count)} ${count === 1n ? "outcome" : "outcomes"} from ${available} with ${k} ${k === 1 ? "slot" : "slots"}. Order ${ordered ? "matters" : "does not matter"}. Repeats are ${replacement ? "allowed" : "forbidden"}.`;
  }
  items.addEventListener("input", update);
  slots.addEventListener("input", update);
  order.addEventListener("change", update);
  repeat.addEventListener("change", update);
  update();
}

export function explorePairWeights(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Follow two draws after dropping the order</h3>
      <p>Compare the probability of AA with AB. Then draw without replacement. Does each unordered group now have the same number of ordered paths?</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="pair-replacement">How do you draw?</label>
        <select class="lab-select" id="pair-replacement"><option value="replace">With replacement</option><option value="distinct">Without replacement</option></select>
        <label for="pair-highlight">Group to follow</label>
        <select class="lab-select" id="pair-highlight"></select>
        <p class="lab-assumption">There is one token per label A, B, and C. Each draw is uniform among the available tokens.</p>
      </div>
      <figure class="lab-drawing">
        <table class="logic-table" aria-label="Unordered pairs and the ordered draws that produce each">
          <thead><tr><th scope="col">Group</th><th scope="col">Paths</th><th scope="col">Chance</th></tr></thead>
          <tbody data-pair-groups></tbody>
        </table>
        <figcaption>Each ordered path has equal probability within the current draw rule.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" role="status" data-reading></p>`;
  const replacement = container.querySelector("#pair-replacement");
  const highlight = container.querySelector("#pair-highlight");
  const body = container.querySelector("[data-pair-groups]");
  const reading = container.querySelector("[data-reading]");

  function update() {
    const options = { ordered: true, replacement: replacement.value === "replace" };
    const paths = [...listSelections(3, 2, options)];
    const groups = new Map();
    for (const path of paths) {
      const group = label([...path].sort((a, b) => a - b));
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(label(path));
    }

    const prior = highlight.value || "AB";
    const group = groups.has(prior) ? prior : "AB";
    highlight.replaceChildren(...Array.from(groups.keys(), key => new Option(key, key)));
    highlight.value = group;
    body.innerHTML = Array.from(groups, ([key, outcomes]) => `
      <tr data-logic-active="${key === group}">
        <th scope="row">${key}${key === group ? " •" : ""}</th>
        <td>${outcomes.join(", ")}</td>
        <td>${outcomes.length}/${paths.length}</td>
      </tr>`).join("");
    const selected = groups.get(group);
    reading.textContent = `${group} comes from ${selected.length} of ${paths.length} equally likely ordered paths (${selected.join(", ")}). Its probability is ${selected.length}/${paths.length}.`;
  }
  replacement.addEventListener("change", update);
  highlight.addEventListener("change", update);
  update();
}
