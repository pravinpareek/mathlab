# Contributing to MathLab

Thank you for helping build a free, first-principles math course. This guide
explains how the site is organised and how to add or improve a lesson so that it
stays consistent with the rest of the curriculum.

## Principles

- **Correctness first.** Every derivation, worked number, exercise answer, and
  stated Python output must be verifiable. Nothing ships just to fill a slot.
- **Teach, don't assert.** Give intuition, then notation, then a derivation, then
  worked examples — in that order.
- **No build step, no backend.** The site is static HTML, CSS, and ES modules.
  KaTeX and fonts are vendored locally. Nothing is fetched from a third party.

## Project layout

| Path | What lives there |
| --- | --- |
| `index.html`, `curriculum.html`, `lesson.html`, `formulas.html` | Page shells; all content is injected by JS. |
| `assets/js/app.js` | Router — picks home / curriculum / formulas / lesson by `body[data-page]`. |
| `assets/js/content/curriculum.js` | The 24-week, 120-lesson plan (titles + objectives). Generates lesson IDs like `w01-l01`. |
| `assets/js/content/registry.js` | Maps each lesson ID to the module that exports its content. A lesson is "published" iff it appears here. |
| `assets/js/content/<slug>.js` | One file per lesson, exporting a `lesson` object. |
| `assets/js/<topic>-labs.js` | Interactive lab widgets (functions that render into a container). |
| `assets/js/labs.js` | Registry mapping lab IDs → lab functions, plus `mountLabs`. |
| `assets/js/math.js`, `assets/js/grading.js`, `assets/js/progress.js`, `assets/js/view.js`, `assets/js/lesson-view.js` | Shared engine: math helpers, answer grading, localStorage progress, rendering. |
| `assets/python/<name>.py` | Standalone, stdlib-only Python companion for each lesson. |
| `tests/*.test.js` | Node test suite (`node --test`). |
| `tests/test_*.py` | Python test suite (`python3 -m unittest`). |

Run everything with `npm test`. Serve locally with `npm start` (then open
<http://127.0.0.1:8000>).

## Anatomy of a lesson object

`assets/js/content/<slug>.js` exports a single `lesson` object:

```js
import { /* helpers you need */ } from "../math.js";
const tex = String.raw;

export const lesson = {
  id: "w01-l01",                         // must match the ID in curriculum.js
  summary: "...",                        // one-sentence lede
  opening: "...",                        // a motivating question
  objectives: ["...", "..."],            // observable learning goals
  sections: [                            // drives the outline + per-section time
    { id: "intuition", title: "...", minutes: 6 },
    { id: "explore", title: "...", minutes: 8 },
    { id: "derivations", title: "...", minutes: 7 },
    { id: "applications", title: "...", minutes: 7 },
    { id: "python", title: "...", minutes: 5 },
    { id: "practice", title: "...", minutes: 9 },
    { id: "mastery", title: "...", minutes: 3 },
  ],
  intuition: [{ title: "...", text: "..." }],
  labs: ["share-grid", "change-bars"],   // lab IDs registered in labs.js
  derivations: [{ title: "...", steps: [{ text: "...", math: tex`...`, plain: "..." }] }],
  applications: [{ domain: "AI", title: "...", scenario: "...", steps: ["..."] }],
  python: {
    file: "assets/python/<name>.py",
    description: "...",
    output: "exact stdout of the script",  // verified by tests/python-output.test.js
    task: "...", taskAnswer: "...",
  },
  exercises: [/* see below */],
  checklist: [{ id: "...", text: "I can ..." }],
  formulas: [{ id: "...", title: "...", tex: tex`...`, plain: "...", meaning: "...", keywords: "..." }],
};
```

### Exercises

Two kinds are supported, both auto-graded by `assets/js/grading.js`:

```js
// Multiple choice
{ id: "units", kind: "choice", title: "...", prompt: "...",
  answer: "signed",                       // the correct option id
  options: [{ id: "signed", text: "−12 ms" },
            { id: "percent", text: "−12%", feedback: "Why this is wrong..." }],
  hints: ["...", "..."], explanation: "Shown on a correct answer and in the solution." }

// Numeric (unit ∈ number|percent|points|ratio|fraction|scientific)
{ id: "share", kind: "number", unit: "percent", tolerance: 1e-9, title: "...", prompt: "...",
  answer: 100 * share(18, 120),           // compute from a math.js helper, never hard-code
  hints: ["...", "..."],
  distractors: [{ value: 0.15, feedback: "You reported the proportion..." }],
  explanation: "..." }
```

Compute numeric answers from the same helpers the lab uses, so the lesson and the
tests cannot disagree.

## Adding a new lesson — checklist

1. **Content** — create `assets/js/content/<slug>.js` exporting `lesson` (shape above).
2. **Register** — add `["wNN-lNN", () => import("./<slug>.js").then(m => m.lesson)]`
   to the `published` map in `assets/js/content/registry.js`.
3. **Labs** — put widget functions in `assets/js/<topic>-labs.js`, then register each
   under a kebab-case ID in the `labs` map in `assets/js/labs.js`. Reference those IDs
   from `lesson.labs`.
4. **Python** — add `assets/python/<name>.py`. Use only the standard library, print the
   lesson's worked results, and paste that exact stdout into `lesson.python.output`.
5. **Tests** — add `tests/<slug>.test.js` that (a) cross-checks your math helpers and
   (b) asserts every exercise's declared `answer` grades as correct via `gradeExercise`.
   Add `tests/test_<name>.py` for the Python helpers.
6. **Run** `npm test` — the Node suite, the Python suite, and the output-drift check
   (`tests/python-output.test.js`) must all pass.

## Accessibility conventions

- Canvas plots are decorative: set `aria-hidden="true"` on the `<canvas>` and provide a
  text equivalent via a `<p class="lab-reading" data-reading role="status">` live region.
- Give range sliders a real `<label>` and update `aria-valuetext` as the value changes.
- Everything must work with the keyboard and in both light and dark themes.

## Deployment URLs

The site deploys to GitHub Pages at `https://pravinpareek.github.io/mathlab/`, and the
canonical/Open Graph/sitemap URLs are set to that address in the four `*.html` files,
`sitemap.xml`, and `robots.txt`. If the repository owner or name changes (or you move to a
custom domain), update that base URL in those same files.
