import { eventMass } from "./probability.js";
import { partitionWeights, pathScale } from "./probability-tree.js";

const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 });
const pathPercent = weight => percent.format(weight / pathScale);
const queues = ["Standard", "Priority"];

export function exploreQueueTree(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Follow a request through the tree</h3>
      <p>Set the priority mix to 25%. Find both leaves that represent a delay. Change the priority mix while keeping both delay rates fixed and watch which contribution changes.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="queue-priority">Priority share <span data-queue-value aria-hidden="true"></span></label>
        <input type="range" id="queue-priority" min="0" max="100" value="25">
        <label for="queue-standard-delay">Delay rate in standard <span data-queue-value aria-hidden="true"></span></label>
        <input type="range" id="queue-standard-delay" min="0" max="100" value="10">
        <label for="queue-priority-delay">Delay rate in priority <span data-queue-value aria-hidden="true"></span></label>
        <input type="range" id="queue-priority-delay" min="0" max="100" value="40">
        <label for="queue-event">Leaves to total</label>
        <select class="lab-select" id="queue-event"><option value="delayed">Delayed</option><option value="on-time">On time</option></select>
      </div>
      <figure class="lab-drawing">
        <ul class="probability-tree" aria-label="Request probability tree">
          <li>All requests
            <ul>
              ${queues.map(queue => `<li><strong>${queue}</strong> · <span data-queue-share></span>
                <ul>
                  <li data-tree-leaf="delayed">Delayed · <span data-queue-path></span></li>
                  <li data-tree-leaf="on-time">On time · <span data-queue-path></span></li>
                </ul>
              </li>`).join("")}
            </ul>
          </li>
        </ul>
        <figcaption>Each leaf shows the queue share times the rate inside that queue. Dots mark the leaves included in the total.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const inputs = ["queue-priority", "queue-standard-delay", "queue-priority-delay"].map(id => container.querySelector("#" + id));
  const rates = [...container.querySelectorAll("[data-queue-value]")];
  const shares = [...container.querySelectorAll("[data-queue-share]")];
  const leaves = [...container.querySelectorAll("[data-tree-leaf]")];
  const event = container.querySelector("#queue-event");
  const reading = container.querySelector("[data-reading]");

  function update() {
    const [priority, standardDelay, priorityDelay] = inputs.map(input => input.valueAsNumber);
    const branches = [{ share: 100 - priority, eventRate: standardDelay }, { share: priority, eventRate: priorityDelay }];
    const weights = partitionWeights(branches);
    const paths = weights.flatMap(({ eventWeight, complementWeight }) => [eventWeight, complementWeight]);
    inputs.forEach((input, i) => {
      const value = percent.format(input.valueAsNumber / 100);
      input.setAttribute("aria-valuetext", value);
      rates[i].textContent = value;
    });
    branches.forEach(({ share }, i) => { shares[i].textContent = percent.format(share / 100); });
    leaves.forEach((leaf, i) => {
      const { share, eventRate } = branches[Math.floor(i / 2)];
      const delayed = leaf.dataset.treeLeaf === "delayed";
      const rate = delayed ? eventRate : 100 - eventRate;
      const selected = leaf.dataset.treeLeaf === event.value;
      leaf.dataset.treeSelected = selected;
      leaf.querySelector("[data-queue-path]").textContent =
        `${share}% × ${rate}% = ${pathPercent(paths[i])}${selected ? " •" : ""}`;
    });
    const outcomes = leaves.map((leaf, i) => ({ value: leaf.dataset.treeLeaf, weight: paths[i] }));
    const { selectedWeight } = eventMass(outcomes, value => value === event.value);
    const terms = outcomes.filter(({ value }) => value === event.value).map(({ weight }) => pathPercent(weight));
    reading.textContent = `${event.selectedOptions[0].textContent} overall: ${terms.join(" + ")} = ${pathPercent(selectedWeight)} of all requests.`;
  }
  for (const input of inputs) input.addEventListener("input", update);
  event.addEventListener("change", update);
  update();
}

const retryBranches = partitionWeights([{ share: 70, eventRate: 100 }, { share: 30, eventRate: 50 }]);
const retryLeaves = [
  { value: "direct", title: "First attempt succeeds", path: "70%", weight: retryBranches[0].eventWeight },
  { value: "rescued", title: "Retry succeeds", path: "30% × 50%", weight: retryBranches[1].eventWeight },
  { value: "failed", title: "Retry fails", path: "30% × 50%", weight: retryBranches[1].complementWeight },
];
const retryEvents = {
  delivered: ["direct", "rescued"],
  retried: ["rescued", "failed"],
  undelivered: ["failed"],
};

export function assembleRetryEvent(container) {
  container.innerHTML = `
    <div class="lab-intro">
      <h3>Choose the terminal paths for an event</h3>
      <p>A delivery system succeeds on 70% of first attempts. Only failures retry, and half of those retries succeed. Select the terminal paths that make up the event, then check your selection.</p>
    </div>
    <div class="lab-layout">
      <div class="lab-controls">
        <label for="retry-event">Event to build</label>
        <select class="lab-select" id="retry-event">
          <option value="delivered">Delivered by the end</option>
          <option value="retried">A retry was made</option>
          <option value="undelivered">Undelivered at the end</option>
        </select>
        <button class="button primary" type="button" data-check-retry>Check paths</button>
      </div>
      <figure class="lab-drawing">
        <fieldset class="retry-paths">
          <legend>Terminal paths</legend>
          ${retryLeaves.map(({ value, title, path, weight }) => `
            <label class="checklist-label">
              <input type="checkbox" value="${value}" data-retry-path>
              <span>${title}<small>${path === pathPercent(weight) ? path : path + " = " + pathPercent(weight)} of all jobs</small></span>
            </label>`).join("")}
        </fieldset>
        <figcaption>Retry leaf masses include the 30% chance that a retry is needed.</figcaption>
      </figure>
    </div>
    <p class="lab-reading" data-reading role="status"></p>`;
  const event = container.querySelector("#retry-event");
  const inputs = [...container.querySelectorAll("[data-retry-path]")];
  const reading = container.querySelector("[data-reading]");

  function update(check = false) {
    const selected = new Set(inputs.filter(input => input.checked).map(input => input.value));
    const eventPaths = retryEvents[event.value];
    const { probability } = eventMass(retryLeaves, value => selected.has(value));
    const extra = retryLeaves.find(({ value }) => selected.has(value) && !eventPaths.includes(value));
    const missing = retryLeaves.find(({ value }) => !selected.has(value) && eventPaths.includes(value));
    let feedback = "Check which selected paths make up the event.";
    if (check) {
      feedback = extra ? `“${extra.title}” is outside this event.`
        : missing ? `Add the path “${missing.title}.”`
        : "Correct. Every selected path belongs to the event, and together they cover it.";
    }
    reading.textContent = `Selected paths sum to ${percent.format(probability)}. ${feedback}`;
  }
  for (const input of inputs) input.addEventListener("change", () => update());
  event.addEventListener("change", () => {
    for (const input of inputs) input.checked = false;
    update();
  });
  container.querySelector("[data-check-retry]").addEventListener("click", () => update(true));
  update();
}
