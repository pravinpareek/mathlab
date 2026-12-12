import { lessons } from "./content/curriculum.js";

const prefix = "mathlab.v1:" + new URL(".", location.href).pathname;
const memory = new Map();
let persistent = true;

function read(key) {
  if (memory.has(key)) return memory.get(key);
  try {
    return localStorage.getItem(key);
  } catch {
    persistent = false;
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    persistent = false;
    memory.set(key, value);
  }
}

function ids(values) {
  return Array.isArray(values) ? [...new Set(values.filter(value => typeof value === "string"))] : [];
}

export function readProgress(id) {
  let record = {};
  try {
    const parsed = JSON.parse(read(`${prefix}:lesson:${id}`));
    if (parsed && typeof parsed === "object") record = parsed;
  } catch {
    // A malformed record can be replaced by the learner's next interaction.
  }

  return {
    solved: ids(record.solved),
    checked: ids(record.checked),
    completed: record.completed === true,
  };
}

export function updateProgress(id, change) {
  const record = readProgress(id);
  change(record);
  write(`${prefix}:lesson:${id}`, JSON.stringify(record));
  return record;
}

// A lesson is masterable without solving every single exercise: a learner who
// has worked through most of the practice and honestly checked every mastery
// item should not be blocked by one unusually hard question. The self-reported
// checklist stays mandatory; the practice set only needs to clear a threshold.
export const MASTERY_EXERCISE_FRACTION = 0.7;

export function requiredExercises(lesson) {
  return Math.min(lesson.exercises.length, Math.ceil(lesson.exercises.length * MASTERY_EXERCISE_FRACTION));
}

export function canComplete(lesson, record) {
  const solved = lesson.exercises.filter(item => record.solved.includes(item.id)).length;
  return solved >= requiredExercises(lesson)
    && lesson.checklist.every(item => record.checked.includes(item.id));
}

export function completionCount() {
  return lessons.filter(lesson => readProgress(lesson.id).completed).length;
}

export function hasPersistentStorage() {
  return persistent;
}

export function isProgressEvent(event) {
  return event.key === null || event.key.startsWith(`${prefix}:lesson:`);
}
