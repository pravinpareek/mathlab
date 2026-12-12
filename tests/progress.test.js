import test from "node:test";
import assert from "node:assert/strict";
import { lesson } from "../assets/js/content/numbers-ratios.js";

const storage = new Map();
globalThis.location = { href: "https://example.org/mathlab/lesson.html?id=w01-l01" };
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
};
const { canComplete, completionCount, isProgressEvent, readProgress, updateProgress } =
  await import("../assets/js/progress.js");
const key = "mathlab.v1:/mathlab/:lesson:w01-l01";

test("progress survives reads, tolerates malformed data, and requires all mastery evidence", () => {
  storage.set(key, "{malformed");
  assert.deepEqual(readProgress(lesson.id), { solved: [], checked: [], completed: false });
  assert.equal(canComplete(lesson, readProgress(lesson.id)), false);
  updateProgress(lesson.id, record => {
    record.solved = lesson.exercises.map(item => item.id);
  });
  assert.equal(canComplete(lesson, readProgress(lesson.id)), false);
  updateProgress(lesson.id, record => {
    record.checked = lesson.checklist.map(item => item.id);
    record.completed = canComplete(lesson, record);
  });
  assert.equal(completionCount(), 1);
  assert.equal(isProgressEvent({ key }), true);
  assert.equal(isProgressEvent({ key: "mathlab.v1:/another-course/:lesson:w01-l01" }), false);
});
