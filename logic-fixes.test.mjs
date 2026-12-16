/**
 * Lightweight regression checks for the logic fixes in project-plan-viewer.html.
 * Run: node logic-fixes.test.mjs
 */

function parsePercentValue(value) {
  if (value === "" || value === null || value === undefined) {
    return 0;
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      return 0;
    }

    return Math.round(Math.min(100, Math.max(0, value)));
  }

  const text = String(value).trim();
  const hasPercentSign = text.includes("%");
  const parsed = Number.parseFloat(text.replace("%", ""));

  if (Number.isNaN(parsed)) {
    return 0;
  }

  const isUnitlessFraction = !hasPercentSign && parsed > 0 && parsed < 1 && text.includes(".");
  const normalized = isUnitlessFraction ? parsed * 100 : parsed;

  return Math.round(Math.min(100, Math.max(0, normalized)));
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

assertEqual(parsePercentValue(1), 1, "number 1 stays 1%");
assertEqual(parsePercentValue(0), 0, "number 0 stays 0%");
assertEqual(parsePercentValue(50), 50, "number 50 stays 50%");
assertEqual(parsePercentValue("1"), 1, "string 1 stays 1%");
assertEqual(parsePercentValue("1%"), 1, "string 1% stays 1%");
assertEqual(parsePercentValue("1.0"), 1, "string 1.0 stays 1%");
assertEqual(parsePercentValue("0.5"), 50, "string 0.5 becomes 50%");
assertEqual(parsePercentValue("100%"), 100, "string 100% stays 100%");

// Blank header alignment: filtered headers would shift Notes onto the blank column value.
function mapRowWithBlankHeader(headers, row) {
  const rawTask = {};
  headers.forEach((header, index) => {
    if (!header) {
      return;
    }
    rawTask[header] = row[index] ?? "";
  });
  return rawTask;
}

const mapped = mapRowWithBlankHeader(
  ["Task#", "Task Name", "", "Notes"],
  ["1", "Do thing", "extra", "hello"]
);
assertEqual(mapped.Notes, "hello", "blank header does not shift Notes");
assertEqual(mapped["Task Name"], "Do thing", "task name stays aligned");

console.log("All logic fix checks passed.");
