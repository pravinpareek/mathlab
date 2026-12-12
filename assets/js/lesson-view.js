import { gradeExercise } from "./grading.js";
import { lessonUrl } from "./content/registry.js";
import { mountLabs } from "./labs.js";
import { canComplete, hasPersistentStorage, isProgressEvent, readProgress, requiredExercises, updateProgress } from "./progress.js";
import { escapeHtml as html, notation, renderMath } from "./view.js";

const unitLabels = {
  number: "Answer as a number",
  percent: "Answer in percent",
  points: "Answer in percentage points",
  ratio: "Answer as a decimal or fraction",
  fraction: "Answer as a fraction (a/b)",
  scientific: "Answer in scientific notation (e.g. 4.2e-3)",
};

function answerLabel(exercise) {
  return exercise.answerLabel ?? (exercise.unitSymbol ? `Answer in ${exercise.unitSymbol}` : unitLabels[exercise.unit] ?? unitLabels.number);
}

export function formulaCard(formula, source = "", lessonId = "") {
  return `<article class="formula-card" id="formula-${lessonId ? html(lessonId) + "-" : ""}${html(formula.id)}">
    <h3>${html(formula.title)}</h3>
    ${notation(formula.tex, formula.plain)}
    <p>${html(formula.meaning)}</p>
    ${source}
  </article>`;
}

function exerciseCard(exercise) {
  const id = html(exercise.id);
  const input = exercise.kind === "choice"
    ? `<div class="choices">${exercise.options.map(option => `
        <label class="choice"><input type="radio" name="answer" value="${html(option.id)}">
          <span>${html(option.text)}</span></label>`).join("")}</div>`
    : `<label class="answer-label" for="answer-${id}">${html(answerLabel(exercise))}</label>
      <input class="answer-input" id="answer-${id}" name="answer" type="text" inputmode="text" maxlength="60" autocomplete="off"
        spellcheck="false" aria-describedby="prompt-${id}">`;

  return `<form class="exercise" data-exercise="${id}">
    <fieldset aria-describedby="prompt-${id}">
      <legend>${html(exercise.title)} <span class="solved-tag" hidden>Solved</span></legend>
      <p id="prompt-${id}">${html(exercise.prompt)}</p>
      ${input}
    </fieldset>
    <div class="exercise-actions">
      <button class="button primary" type="submit">Check answer</button>
      <button class="button quiet" type="button" data-hint aria-controls="hints-${id}">Show hint</button>
    </div>
    <ol class="hints" id="hints-${id}" aria-live="polite" hidden></ol>
    <p class="feedback" role="status" hidden></p>
    <details class="solution"><summary>Worked solution</summary>
      <p>${html(exercise.explanation)}</p>
    </details>
  </form>`;
}

async function loadPython(root, file) {
  const code = root.querySelector("[data-python-code]");
  const copy = root.querySelector("[data-copy]");
  const status = root.querySelector("[data-copy-status]");
  try {
    const response = await fetch(file);
    if (!response.ok) throw new Error("Python file unavailable");
    const source = await response.text();
    code.textContent = source.trimEnd();
    copy.disabled = false;
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(source);
        status.textContent = "Copied Python code.";
      } catch {
        status.textContent = "Select the code to copy it, or use Download .py.";
      }
    });
  } catch {
    code.textContent = "The inline preview is unavailable. Use the Python download link.";
  }
}

function mountPractice(root, lesson, refresh) {
  const cards = [...root.querySelectorAll("[data-exercise]")];
  for (const exercise of lesson.exercises) {
    const form = cards.find(card => card.dataset.exercise === exercise.id);
    const hintButton = form.querySelector("[data-hint]");
    const hintList = form.querySelector(".hints");
    const feedback = form.querySelector(".feedback");
    let hintsShown = 0;

    hintButton.addEventListener("click", () => {
      const item = document.createElement("li");
      item.textContent = exercise.hints[hintsShown++];
      hintList.hidden = false;
      hintList.append(item);
      hintButton.textContent = hintsShown === exercise.hints.length ? "All hints shown" : "Next hint";
      hintButton.disabled = hintsShown === exercise.hints.length;
    });

    form.addEventListener("submit", event => {
      event.preventDefault();
      const result = gradeExercise(exercise, new FormData(form).get("answer") ?? "");
      feedback.hidden = false;
      feedback.dataset.result = result.status;
      if (result.status === "correct") {
        feedback.textContent = "Correct. " + exercise.explanation;
        updateProgress(lesson.id, record => {
          if (!record.solved.includes(exercise.id)) record.solved.push(exercise.id);
        });
        refresh();
      } else if (result.status === "invalid") {
        if (exercise.kind === "choice") {
          feedback.textContent = "Choose an answer before checking.";
        } else if (exercise.unit === "fraction") {
          feedback.textContent = "Use an integer numerator and a nonzero integer denominator, like 7/10.";
        } else if (exercise.unit === "scientific") {
          feedback.textContent = "Enter a coefficient and an integer exponent, like 4.2e-3 or 4.2 × 10^-3.";
        } else {
          feedback.textContent = answerLabel(exercise) + " and use a decimal point for fractional values.";
        }
      } else {
        feedback.textContent = result.feedback ?? "Try again. Check your calculation and the requested units, or reveal a hint.";
      }
    });
  }
}

export function renderLesson(root, lesson, metadata, module, onProgress, neighbors) {
  const section = (id, body) => {
    const { title, minutes } = lesson.sections.find(item => item.id === id);
    return `<section class="lesson-section" id="${id}" aria-labelledby="heading-${id}">
      <div class="section-heading"><h2 id="heading-${id}">${html(title)}</h2><span>${minutes} min</span></div>
      ${body}
    </section>`;
  };

  root.innerHTML = `
    <article class="lesson-content">
      <div class="breadcrumb"><a href="curriculum.html#${html(metadata.moduleId)}">Curriculum</a>
        <span aria-hidden="true">/</span> Week ${metadata.week} <span aria-hidden="true">/</span> Lesson ${metadata.number}</div>
      <header class="lesson-header">
        <p class="eyebrow">${html(module.title)} · ${metadata.minutes} MIN</p>
        <h1>${html(metadata.title)}</h1>
        <p class="lede">${html(lesson.summary)}</p>
      </header>
      <div class="opening"><p>${html(lesson.opening)}</p></div>
      <div class="objectives">
        <h2>What you’ll learn</h2>
        <ul>${lesson.objectives.map(objective => `<li>${html(objective)}</li>`).join("")}</ul>
      </div>
      <details class="mobile-outline">
        <summary>In this lesson</summary>
        <nav aria-label="Lesson sections">${lesson.sections.map(item =>
          `<a href="#${item.id}">${html(item.title)}</a>`).join("")}</nav>
      </details>
      ${section("intuition", lesson.intuition.map(item =>
        `<h3>${html(item.title)}</h3><p>${html(item.text)}</p>`).join(""))}
      ${section("explore", lesson.labs.map(id =>
        `<div class="lab" data-lab="${html(id)}"></div>`).join(""))}
      ${section("derivations", lesson.derivations.map(derivation => `
        <div class="derivation"><h3>${html(derivation.title)}</h3>
          <ol>${derivation.steps.map(step =>
            `<li><p>${html(step.text)}</p>${notation(step.math, step.plain)}</li>`).join("")}</ol>
        </div>`).join(""))}
      ${section("applications", `<div class="application-grid">${lesson.applications.map(example => `
        <article class="application">
          <p class="eyebrow">${html(example.domain)}</p><h3>${html(example.title)}</h3>
          <p>${html(example.scenario)}</p><ol>${example.steps.map(step => `<li>${html(step)}</li>`).join("")}</ol>
        </article>`).join("")}</div>`)}
      ${section("python", `
        <p>${html(lesson.python.description)}</p>
        <div class="code-block">
          <div class="code-toolbar"><span>Python 3</span>
            <div><button type="button" class="button quiet" data-copy disabled>Copy code</button>
              <a class="button quiet" href="${html(lesson.python.file)}" download>Download .py</a></div>
          </div>
          <pre tabindex="0" aria-label="Python source"><code data-python-code>Loading Python source…</code></pre>
        </div>
        <p data-copy-status role="status"></p>
        <details class="callout"><summary>Expected output</summary>
          <pre>${html(lesson.python.output)}</pre>
        </details>
        <div class="callout"><h3>Modify the inputs</h3><p>${html(lesson.python.task)}</p>
          <details><summary>Check your prediction</summary><p>${html(lesson.python.taskAnswer)}</p></details></div>`)}
      ${section("practice", `<p>Try each question. If you get stuck, reveal hints one at a time.</p>
        <div class="exercise-list">${lesson.exercises.map(exerciseCard).join("")}</div>`)}
      ${section("mastery", `
        <div class="mastery-card">
          <fieldset><legend>Mastery checklist</legend>${lesson.checklist.map(item => `
            <label class="checklist-label"><input type="checkbox" value="${html(item.id)}" data-mastery>
              <span>${html(item.text)}</span></label>`).join("")}</fieldset>
          <p data-mastery-status role="status"></p>
          <div class="mastery-actions"><button type="button" class="button primary" data-complete>Mark lesson complete</button>
            <a class="button quiet" href="curriculum.html#${html(metadata.moduleId)}">Return to curriculum</a></div>
        </div>
        <h3 class="formula-summary-heading">Formula summary</h3>
        <div class="formula-grid">${lesson.formulas.map(formula => formulaCard(formula)).join("")}</div>`)}
      ${neighbors.length ? `<nav class="lesson-sequence" aria-label="Lesson navigation">${neighbors.map(({ label, item }) => `
        <a href="${lessonUrl(item.id)}"><span>${label}</span><strong>${html(item.title)}</strong></a>`).join("")}</nav>` : ""}
    </article>`;

  renderMath(root);
  mountLabs(root);
  void loadPython(root, lesson.python.file);

  const completion = root.querySelector("[data-complete]");
  const checks = [...root.querySelectorAll("[data-mastery]")];

  function refresh() {
    const record = readProgress(lesson.id);
    const eligible = canComplete(lesson, record);
    const solved = lesson.exercises.filter(exercise => record.solved.includes(exercise.id)).length;
    const checked = lesson.checklist.filter(item => record.checked.includes(item.id)).length;
    const needed = requiredExercises(lesson);
    for (const form of root.querySelectorAll("[data-exercise]")) {
      form.querySelector(".solved-tag").hidden = !record.solved.includes(form.dataset.exercise);
    }
    checks.forEach(input => { input.checked = record.checked.includes(input.value); });
    completion.disabled = !eligible && !record.completed;
    completion.textContent = record.completed ? "Mark lesson incomplete" : "Mark lesson complete";
    const remaining = !eligible && !record.completed
      ? solved < needed
        ? `Solve ${needed - solved} more of ${lesson.exercises.length} exercises and check every mastery item to finish.`
        : "Check every mastery item to finish."
      : "";
    root.querySelector("[data-mastery-status]").textContent = [
      `${solved} of ${lesson.exercises.length} exercises solved (at least ${needed} needed). ${checked} of ${lesson.checklist.length} checklist items checked.`,
      record.completed ? "Lesson complete." : eligible ? "Ready to mark complete." : remaining,
      hasPersistentStorage() ? "" : "Browser storage is unavailable. Progress will last for this page only.",
    ].filter(Boolean).join(" ");
    onProgress();
  }

  checks.forEach(input => input.addEventListener("change", () => {
    updateProgress(lesson.id, record => {
      record.checked = record.checked.filter(id => id !== input.value);
      if (input.checked) record.checked.push(input.value);
      if (!canComplete(lesson, record)) record.completed = false;
    });
    refresh();
  }));

  completion.addEventListener("click", () => {
    updateProgress(lesson.id, record => {
      record.completed = !record.completed && canComplete(lesson, record);
    });
    refresh();
  });

  mountPractice(root, lesson, refresh);
  addEventListener("storage", event => {
    if (isProgressEvent(event)) refresh();
  });
  refresh();
}
