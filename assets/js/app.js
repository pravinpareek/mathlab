import { firstLessonId, lessonMinutes, lessons, modules } from "./content/curriculum.js";
import { isPublished, lessonUrl, loadFormulas, loadLesson, publishedLessons } from "./content/registry.js";
import { completionCount, hasPersistentStorage, isProgressEvent, readProgress } from "./progress.js";
import { escapeHtml as html, matchesSearch, renderMath } from "./view.js";

const page = document.body.dataset.page;
const root = document.querySelector("main");
const sidebar = document.querySelector("#site-sidebar");
const header = document.querySelector("#site-header");
const first = lessons[0];
const weekCount = modules.flatMap(module => module.weeks).length;

function navigation() {
  const links = [
    ["home", "index.html", "Learn"],
    ["curriculum", "curriculum.html", "Curriculum"],
    ["formulas", "formulas.html", "Formula library"],
  ];

  header.innerHTML = `<div class="topbar">
    <a class="brand" href="index.html" aria-label="MathLab home"><span class="brand-mark" aria-hidden="true">∑</span>MathLab</a>
    <nav class="topnav" aria-label="Main navigation">${links.map(([key, url, text]) => {
      const active = page === key || (key === "home" && page === "lesson");
      return `<a href="${url}" ${active ? `aria-current="${page === "lesson" ? "location" : "page"}"` : ""}>${text}</a>`;
    }).join("")}</nav>
    <button class="theme-toggle" type="button" data-theme-toggle aria-label="Dark mode"
      aria-pressed="${document.documentElement.dataset.theme === "dark"}"
      title="${document.documentElement.dataset.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}">
      <span class="theme-sun" aria-hidden="true">☼</span><span class="theme-moon" aria-hidden="true">☾</span>
    </button>
  </div>`;
}

function moduleIcon(module) {
  return `<span class="module-icon ${module.color}" aria-hidden="true">${module.symbol}</span>`;
}

function progressCard(link) {
  return `<div class="progress-card">
    <div class="progress-label"><strong>Your progress</strong><span data-progress-percent></span></div>
    <progress aria-label="Course progress" value="0" max="${lessons.length}"></progress>
    <p data-progress-caption></p>
    <p class="storage-note" data-storage-note hidden>Browser storage is unavailable.</p>
    ${link ? `<a href="${link}">View mastery</a>` : ""}
  </div>`;
}

function updateProgressDisplay() {
  const count = completionCount();
  for (const meter of document.querySelectorAll(".progress-card")) {
    meter.querySelector("progress").value = count;
    meter.querySelector("[data-progress-percent]").textContent = Math.round(100 * count / lessons.length) + "%";
    meter.querySelector("[data-progress-caption]").textContent = `${count} of ${lessons.length} lessons complete`;
    meter.querySelector("[data-storage-note]").hidden = hasPersistentStorage();
  }
  const card = document.querySelector("[data-first-status]");
  if (card) {
    const record = readProgress(firstLessonId);
    card.textContent = record.completed ? "Complete" : record.solved.length || record.checked.length ? "In progress" : "Available";
  }
  const start = document.querySelector("[data-start]");
  if (start) {
    const record = readProgress(firstLessonId);
    start.textContent = record.completed ? "Revisit lesson 1" : record.solved.length || record.checked.length ? "Continue lesson 1" : "Start lesson 1";
  }
}

function courseSidebar() {
  sidebar.innerHTML = `
    <nav aria-label="Learning path" class="sidebar-nav">
      <p class="sidebar-label">Learning path</p>
      ${modules.map((module, index) => `<a class="path-link ${page === "home" && index === 0 ? "path-featured" : ""}" href="curriculum.html#${module.id}">
        ${moduleIcon(module)}<span><strong>${html(module.title)}</strong>
          <small>Weeks ${module.weeks[0].number}–${module.weeks.at(-1).number}</small></span>
      </a>`).join("")}
    </nav>
    ${progressCard(lessonUrl(firstLessonId) + "#mastery")}`;
}

async function home() {
  courseSidebar();
  root.innerHTML = `
    <section class="hero" aria-labelledby="hero-heading">
      <div class="hero-copy">
        <p class="hero-kicker"><span aria-hidden="true"></span> Free, self-paced course</p>
        <h1 id="hero-heading">Mathematics from <em>first principles.</em></h1>
        <p class="hero-description">A practical math course for people who build products, work with data, or make decisions with AI. Start with everyday numbers and build toward experiments, forecasts, and models.</p>
        <div class="hero-actions">
          <a class="button primary" data-start href="${lessonUrl(firstLessonId)}">Start lesson 1</a>
          <a class="button secondary" href="curriculum.html">Browse curriculum</a>
        </div>
      </div>
      <figure class="hero-plot">
        <div class="plot-top"><span>Part of a whole</span><span class="plot-equation">y = 0.25x</span></div>
        <canvas role="img" aria-label="A line shows a fixed share. As the whole increases to 100, the part increases to 25."></canvas>
        <figcaption><span>Share</span><strong>25<small>%</small></strong><span class="plot-fraction">25 out of 100</span></figcaption>
      </figure>
    </section>

    <div class="mobile-progress">${progressCard(lessonUrl(firstLessonId) + "#mastery")}</div>

    <section class="home-intro" aria-labelledby="intro-heading">
      <div class="home-section-heading"><h2 id="intro-heading">Who MathLab is for</h2></div>
      <p>See why a formula works by changing inputs in a lab and following the calculation step by step. Then try a similar problem yourself, with hints when you get stuck.</p>
      <div class="home-audience">
        <div><h3>Software engineers</h3><p>Estimate workloads, understand how models learn, and diagnose surprising results.</p></div>
        <div><h3>Product managers</h3><p>Check dashboard metrics, interpret A/B tests, and tell whether an improvement is large enough to matter.</p></div>
        <div><h3>Technology and business leaders</h3><p>Ask what a forecast assumes, compare the costs of mistakes, and decide when a pilot has enough evidence to expand.</p></div>
      </div>
    </section>

    <div class="home-next">
      <section aria-labelledby="start-heading">
        <div class="home-section-heading"><h2 id="start-heading">Start here</h2><span>Week 1 of ${weekCount}</span></div>
        <article class="starter-card">
          <div class="starter-top">
            ${moduleIcon(modules[0])}
            <span class="eyebrow">Foundations · Lesson 1</span>
            <span class="availability" data-first-status>Available</span>
          </div>
          <h3><a href="${lessonUrl(firstLessonId)}">${html(first.title)}</a></h3>
          <p>Learn why a move from 8% to 10% can be both a 2-point increase and a 25% increase.</p>
          <div class="starter-footer"><span class="lesson-facts">45 min <b aria-hidden="true">·</b> 2 interactive labs</span>
            <a href="${lessonUrl(firstLessonId)}" aria-label="Open Numbers, ratios and percentages">Open lesson</a></div>
        </article>
      </section>
      <section aria-labelledby="course-heading">
        <div class="home-section-heading"><h2 id="course-heading">Course at a glance</h2></div>
        <dl class="course-stats">
          <div><dt>Weeks in the roadmap</dt><dd>${weekCount}</dd></div>
          <div><dt>Lessons in the curriculum</dt><dd>${lessons.length}</dd></div>
          <div><dt>Minutes per lesson</dt><dd>${lessonMinutes}</dd></div>
        </dl>
      </section>
    </div>

    <section class="home-modules" aria-labelledby="modules-heading">
      <div class="home-section-heading"><h2 id="modules-heading">What you’ll study</h2><a href="curriculum.html">View full roadmap</a></div>
      <div class="home-module-grid">${modules.map(module => `
        <a class="home-module" href="curriculum.html#${module.id}">
          ${moduleIcon(module)}
          <div><h3>${html(module.title)}</h3><p>${html(module.description)}</p></div>
        </a>`).join("")}</div>
    </section>`;

  updateProgressDisplay();
  const { mountHomePlot } = await import("./home-plot.js");
  mountHomePlot(root.querySelector("canvas"));
}

function catalogHeader(title, lede, placeholder) {
  return `<header class="page-header"><p class="eyebrow">MathLab</p><h1>${title}</h1><p class="lede">${lede}</p></header>
    <div class="search-panel"><div class="search-input"><span aria-hidden="true">⌕</span>
      <label for="catalog-search" class="visually-hidden">Search ${title.toLowerCase()}</label>
      <input id="catalog-search" type="search" autocomplete="off" placeholder="${placeholder}">
    </div><p class="search-count" data-count role="status"></p></div>
    <div data-results></div>`;
}

function lessonRow(lesson) {
  const available = isPublished(lesson.id);
  const status = readProgress(lesson.id).completed ? "Complete" : "Available";
  return `<li class="lesson-row"><span class="lesson-index">${lesson.number}</span><div>
    ${available ? `<a href="${lessonUrl(lesson.id)}">${html(lesson.title)}</a>` : `<strong>${html(lesson.title)}</strong>`}
    <p>${html(lesson.objective)}</p></div>
    <span class="${available ? "availability" : "planned-label"}">${available ? status : "Planned"}</span></li>`;
}

function curriculum() {
  courseSidebar();
  root.innerHTML = catalogHeader("Curriculum",
    `${weekCount} weeks across six subjects. ${publishedLessons.length} of ${lessons.length} lessons available.`,
    "Search topics, lessons, or weeks");
  const input = root.querySelector("#catalog-search");
  const results = root.querySelector("[data-results]");
  const count = root.querySelector("[data-count]");
  const allOpen = new Set([modules[0].id, location.hash.slice(1)]);

  function update() {
    const query = input.value.trim();
    const weekFilter = query.match(/\bweek\s*(\d{1,2})\b/i);
    const terms = weekFilter ? query.replace(weekFilter[0], "").trim() : query;
    let matches = 0;
    const cards = modules.map(module => {
      const weeks = module.weeks.map(week => {
        if (weekFilter && week.number !== Number(weekFilter[1])) return "";
        const filtered = week.lessons.filter(lesson => matchesSearch(terms, lesson.title, lesson.objective,
          module.title, week.title, `week ${week.number}`));
        matches += filtered.length;
        return filtered.length ? `<div class="catalog-week"><h3>Week ${week.number} <span>${html(week.title)}</span></h3>
          <ol>${filtered.map(lessonRow).join("")}</ol></div>` : "";
      }).join("");

      return weeks ? `<details class="catalog-module" id="${module.id}" ${query || allOpen.has(module.id) ? "open" : ""}>
        <summary>${moduleIcon(module)}<span><strong>${html(module.title)}</strong>
          <small>Weeks ${module.weeks[0].number}–${module.weeks.at(-1).number}</small></span></summary>
        <div class="catalog-module-body"><p>${html(module.description)}</p>${weeks}
          <p class="milestone"><strong>Milestone</strong> ${html(module.project)}</p>
        </div></details>` : "";
    }).join("");

    results.innerHTML = cards || `<p class="empty">No lessons match. Try a broader topic or a week number.</p>`;
    count.textContent = `${matches} ${matches === 1 ? "lesson" : "lessons"}`;
  }

  results.addEventListener("toggle", event => {
    if (!event.target.classList.contains("catalog-module") || input.value.trim()) return;
    if (event.target.open) allOpen.add(event.target.id);
    else allOpen.delete(event.target.id);
  }, true);
  input.addEventListener("input", update);
  addEventListener("hashchange", () => {
    const target = location.hash.slice(1);
    if (modules.some(module => module.id === target)) {
      input.value = "";
      allOpen.add(target);
      update();
      scrollToHash();
    }
  });
  addEventListener("storage", event => { if (isProgressEvent(event)) update(); });
  update();
}

async function formulas() {
  courseSidebar();
  root.innerHTML = catalogHeader("Formula library",
    "Look up notation, the meaning of each term, and the lesson it comes from.",
    "Search by formula or keyword");
  const input = root.querySelector("#catalog-search");
  const results = root.querySelector("[data-results]");
  const count = root.querySelector("[data-count]");
  const [formulas, { formulaCard }] = await Promise.all([loadFormulas(), import("./lesson-view.js")]);

  function update() {
    const matches = formulas.filter(formula => matchesSearch(input.value, formula.title,
      formula.meaning, formula.plain, formula.tex, formula.keywords, formula.lesson.title));
    results.innerHTML = matches.length ? `<div class="formula-grid">${matches.map(formula =>
      formulaCard(formula, `<a href="${lessonUrl(formula.lesson.id)}#formula-${html(formula.id)}">See in lesson</a>`, formula.lesson.id),
    ).join("")}</div>` : `<p class="empty">No formulas match. Try “percent,” “baseline,” or “compound.”</p>`;
    renderMath(results);
    count.textContent = `${matches.length} ${matches.length === 1 ? "formula" : "formulas"}`;
  }

  input.addEventListener("input", update);
  update();
}

async function lessonPage() {
  const id = new URLSearchParams(location.search).get("id") ?? firstLessonId;
  if (!isPublished(id)) {
    courseSidebar();
    root.innerHTML = `<header class="page-header"><h1>Lesson unavailable</h1>
      <p class="lede">Find available lessons and planned topics in the curriculum.</p>
      <a class="button primary" href="curriculum.html">Browse curriculum</a></header>`;
    return;
  }

  const metadata = lessons.find(item => item.id === id);
  const index = lessons.indexOf(metadata);
  const neighbors = [
    { label: "Previous lesson", item: lessons[index - 1] },
    { label: "Next lesson", item: lessons[index + 1] },
  ].filter(({ item }) => item && isPublished(item.id));
  const module = modules.find(item => item.id === metadata.moduleId);
  const [lesson, { renderLesson }] = await Promise.all([loadLesson(id), import("./lesson-view.js")]);
  document.title = metadata.title + " · MathLab";
  sidebar.innerHTML = `<nav class="sidebar-nav outline" aria-label="Lesson sections">
    <p class="sidebar-label">In this lesson</p>
    ${lesson.sections.map(item => `<a href="#${item.id}"><span>${html(item.title)}</span><small>${item.minutes} min</small></a>`).join("")}</nav>
    ${progressCard("")}`;
  renderLesson(root, lesson, metadata, module, updateProgressDisplay, neighbors);
}

function scrollToHash() {
  if (!location.hash) return;
  const id = location.hash.slice(1);
  document.getElementById(id)?.scrollIntoView();
}

navigation();
addEventListener("storage", event => {
  if (isProgressEvent(event)) updateProgressDisplay();
});

try {
  await { home, curriculum, formulas, lesson: lessonPage }[page]();
  updateProgressDisplay();
  requestAnimationFrame(scrollToHash);
} catch (error) {
  console.error(error);
  root.innerHTML = `<div class="empty"><h1>MathLab couldn’t load this page</h1>
    <p>Try reloading the page. You can also return to the curriculum.</p><a href="curriculum.html">Browse curriculum</a></div>`;
}
