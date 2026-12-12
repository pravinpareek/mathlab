// Verifies that every published lesson's stated Python "Expected output" matches
// what its accompanying script actually prints. This guards against silent drift
// between the lesson prose and assets/python/*.py, and acts as an end-to-end
// correctness check on the worked numbers each lesson claims.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadLesson, publishedLessons } from "../assets/js/content/registry.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const python = process.env.PYTHON ?? "python3";
const normalize = text => String(text).replace(/\r\n/g, "\n").trimEnd();

for (const metadata of publishedLessons) {
  test(`python output matches for ${metadata.id} · ${metadata.title}`, async () => {
    const lesson = await loadLesson(metadata.id);
    assert.ok(lesson.python?.file, `${metadata.id} declares no python.file`);
    assert.ok(typeof lesson.python.output === "string", `${metadata.id} declares no python.output`);

    const scriptPath = path.join(root, lesson.python.file);
    assert.ok(existsSync(scriptPath), `Missing python file: ${lesson.python.file}`);

    let actual;
    try {
      // -I isolates the interpreter so a stray module in the script's directory
      // cannot be imported ahead of the standard library.
      actual = execFileSync(python, ["-I", scriptPath], { encoding: "utf8", timeout: 30000 });
    } catch (error) {
      assert.fail(`Could not run ${lesson.python.file}: ${error.message}`);
    }

    assert.equal(normalize(actual), normalize(lesson.python.output),
      `Stated output for ${metadata.id} does not match ${lesson.python.file}`);
  });
}
