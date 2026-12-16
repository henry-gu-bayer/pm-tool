/**
 * Checks the contextual help added to project-plan-viewer.html.
 * Run: node contextual-help.test.mjs
 *
 * These assert on the source text rather than rendering a browser, matching the
 * other test files in this folder. They catch the regressions that matter for
 * in-field help: a hint silently dropped from a call, or the helper element
 * losing its styling hook.
 */

import { readFileSync } from "node:fs";

const html = readFileSync(new URL("./project-plan-viewer.html", import.meta.url), "utf8");
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];

let failures = 0;

function check(label, condition, detail = "") {
  if (condition) {
    console.log(`  ok   ${label}`);
    return;
  }

  failures += 1;
  console.error(`  FAIL ${label}${detail ? ` — ${detail}` : ""}`);
}

/** Reads the argument list of a createTaskEditorField(...) call, string-aware. */
function readCallArgs(source, startIndex) {
  let i = startIndex;
  let depth = 1;
  let args = [];
  let current = "";
  let quote = null;

  while (i < source.length && depth > 0) {
    const char = source[i];

    if (quote) {
      if (char === "\\") {
        current += char + source[i + 1];
        i += 2;
        continue;
      }
      if (char === quote) {
        quote = null;
      }
      current += char;
      i += 1;
      continue;
    }

    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      current += char;
      i += 1;
      continue;
    }

    if (char === "(" || char === "[" || char === "{") {
      depth += 1;
    } else if (char === ")" || char === "]" || char === "}") {
      depth -= 1;
    } else if (char === "," && depth === 1) {
      args.push(current.trim());
      current = "";
      i += 1;
      continue;
    }

    if (depth > 0) {
      current += char;
    }
    i += 1;
  }

  args.push(current.trim());
  return args;
}

const calls = [];
const callPattern = /createTaskEditorField\(/g;
let match;

while ((match = callPattern.exec(html))) {
  calls.push(readCallArgs(html, match.index + "createTaskEditorField(".length));
}

// Ignore the function declaration itself, which starts with the parameter name.
const fieldCalls = calls.filter((args) => args[0] !== "labelText");

console.log("Signature");
check(
  "createTaskEditorField accepts a hint parameter",
  html.includes("options = null, helper = null, hint = \"\"")
);

console.log("Field hints");
check("all field calls resolve to 4–7 arguments", fieldCalls.every((args) => args.length >= 4 && args.length <= 7),
  fieldCalls.filter((args) => args.length < 4 || args.length > 7).length + " call(s) out of range");

// Two mechanisms: a hint string as the 7th argument, or a helper element as the
// 6th. Level and Status use the helper element because they have no tag list.
const hintCalls = fieldCalls.filter((args) => args.length === 7);
const helperCalls = fieldCalls.filter((args) => args.length >= 6 && String(args[5]).includes("createEditorHelper"));
const hintFields = new Set([...hintCalls, ...helperCalls].map((args) => args[0]));

check("eight fields carry a hint", hintFields.size === 8,
  `found ${hintFields.size}: ${[...hintFields].join(", ")}`);

// The Resources field passes a tag renderer as argument 6 and a hint as 7.
const resourcesCall = fieldCalls.find((args) => args[0] === '"Resources"');
check("Resources keeps its tag renderer and gains a hint",
  Boolean(resourcesCall) && resourcesCall.length === 7 && resourcesCall[5].includes("renderResourceTags"));

const levelCall = fieldCalls.find((args) => args[0] === '"Level"');
check("Level hint explains group vs leaf",
  Boolean(levelCall) && levelCall[5].includes("createEditorHelper") && /group/i.test(levelCall[5]));

const predecessorCall = fieldCalls.find((args) => args[0] === '"Predecessors"');
check("Predecessors hint explains the reschedule rule",
  Boolean(predecessorCall) && /predecessor/i.test(predecessorCall[6]));

const constrainCall = fieldCalls.find((args) => args[0] === '"Constrain Type"');
check("Constrain Type hint states it is reference only",
  Boolean(constrainCall) && /no constraint logic/i.test(constrainCall[6]));

console.log("Helper element and styling");
check("createEditorHelper builds a paragraph", html.includes("function createEditorHelper"));
check("helper uses the task-editor-helper class", html.includes('helper.className = "task-editor-helper"'));
check(".task-editor-helper is styled", css.includes(".task-editor-helper {"));
check("checkbox branch also renders the hint",
  html.includes("field.append(createEditorHelper(hint));"));

// Guards the alignment bug: a taller field must not push its input out of line.
check(".task-editor-field pins rows to the top", /\.task-editor-field\s*\{[^}]*align-content:\s*start/s.test(css));

console.log("Empty state and filter notes");
check("empty state renders hints", html.includes("renderEmptyStateHints()"));
check("empty hints are styled", css.includes(".empty-hints {"));
check("filter panel explains filtered reordering", html.includes("renderFilterNote("));
check("filter note is styled", css.includes(".filter-note {"));

console.log("Top bar");
check("Save button explains write behaviour", /id="save-file-button"[^>]*title="/.test(html));
check("Save As button explains download behaviour", /id="save-as-file-button"[^>]*title="/.test(html));

if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}

console.log("\nAll contextual help checks passed.");
