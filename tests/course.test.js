import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { firstLessonId, lessons, modules } from "../assets/js/content/curriculum.js";
import { isPublished, loadFormulas, loadLesson } from "../assets/js/content/registry.js";
import { matchesSearch } from "../assets/js/view.js";

const run = promisify(execFile);

test("the curriculum contains six four-week strands with 120 distinct lesson objectives", () => {
  assert.equal(modules.length, 6);
  assert.equal(lessons.length, 120);
  assert.equal(new Set(lessons.map(lesson => lesson.id)).size, 120);
  assert.equal(new Set(lessons.map(lesson => lesson.objective)).size, 120);
  assert.deepEqual(modules.flatMap(module => module.weeks.map(week => week.number)),
    Array.from({ length: 24 }, (_, index) => index + 1));
  for (const module of modules) {
    assert.equal(module.weeks.length, 4);
    for (const week of module.weeks) {
      assert.equal(week.lessons.length, 5);
      for (const lesson of week.lessons) assert.equal(lesson.minutes, 45);
    }
  }
});

test("published lessons have aligned timing, assessments, notation, and formula anchors", async () => {
  const metadata = lessons.filter(lesson => isPublished(lesson.id));
  assert.equal(metadata.length, lessons.length);
  assert.equal(metadata[0].id, firstLessonId);
  assert.deepEqual(metadata.map(item => item.id), lessons.map(item => item.id));
  const formulas = await loadFormulas();
  const bundle = await readFile(new URL("../assets/vendor/katex/katex.min.js", import.meta.url), "utf8");
  const context = {};
  runInNewContext(bundle, context);

  for (const item of metadata) {
    const lesson = await loadLesson(item.id);
    assert.equal(lesson.id, item.id);
    assert.equal(lesson.sections.reduce((total, section) => total + section.minutes, 0), item.minutes);
    assert.ok(lesson.labs.length && lesson.checklist.length);
    assert.ok(lesson.exercises.every(exercise => exercise.hints.length >= 2 && exercise.explanation));
    assert.equal(new Set(lesson.exercises.map(exercise => exercise.id)).size, lesson.exercises.length);
    assert.equal(new Set(lesson.formulas.map(formula => formula.id)).size, lesson.formulas.length);
    const script = fileURLToPath(new URL("../" + lesson.python.file, import.meta.url));
    const { stdout } = await run("python3", [script], { encoding: "utf8" });
    assert.equal(stdout.trimEnd(), lesson.python.output);
    for (const formula of lesson.formulas) {
      assert.ok(formulas.some(record => record.id === formula.id && record.lesson.id === item.id));
      assert.match(context.katex.renderToString(formula.tex), /<math/);
    }
    for (const derivation of lesson.derivations) {
      for (const step of derivation.steps) assert.match(context.katex.renderToString(step.math), /<math/);
    }
  }
});

test("search normalizes punctuation and matches terms across lesson fields", () => {
  assert.ok(matchesSearch("PCA covariance", "Covariance matrices", "Regression and PCA"));
  assert.ok(matchesSearch("bayes rule", "Bayes’ rule"));
  assert.ok(matchesSearch("percentage point", "Percentage-point change"));
  assert.ok(matchesSearch("  ", "Numbers"));
  assert.equal(matchesSearch("week 24", "Week 4"), false);
});
