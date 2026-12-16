/**
 * Regression checks for Gantt left pane width helpers.
 * Run: node gantt-pane-splitter.test.mjs
 */

const GANTT_PANE_MIN_WIDTH = 240;
const GANTT_PANE_RIGHT_RESERVE = 200;

function clampNumber(value, min, max) {
  if (!Number.isFinite(value)) {
    return min;
  }

  return Math.min(max, Math.max(min, value));
}

function parseStoredGanttPaneWidth(raw) {
  if (raw === null || raw === undefined || raw === "") {
    return null;
  }

  const value = Number(raw);
  if (!Number.isFinite(value)) {
    return null;
  }

  return value;
}

function clampGanttPaneWidth(width, containerWidth) {
  const max = Math.max(
    GANTT_PANE_MIN_WIDTH,
    Number(containerWidth) - GANTT_PANE_RIGHT_RESERVE
  );
  return clampNumber(Number(width), GANTT_PANE_MIN_WIDTH, max);
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

assertEqual(parseStoredGanttPaneWidth(null), null, "null -> null");
assertEqual(parseStoredGanttPaneWidth(""), null, "empty -> null");
assertEqual(parseStoredGanttPaneWidth("abc"), null, "non-numeric -> null");
assertEqual(parseStoredGanttPaneWidth("420"), 420, "numeric string -> number");
assertEqual(parseStoredGanttPaneWidth("420.5"), 420.5, "float string -> number");

assertEqual(clampGanttPaneWidth(100, 1000), 240, "below min clamps to 240");
assertEqual(clampGanttPaneWidth(900, 1000), 800, "above max clamps to container-200");
assertEqual(clampGanttPaneWidth(500, 1000), 500, "in-range unchanged");
assertEqual(clampGanttPaneWidth(500, 300), 240, "tiny container still respects min");

console.log("All gantt pane splitter checks passed.");
