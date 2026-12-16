# Gantt Pane Splitter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a draggable splitter between the Gantt task list and chart so users can freely resize left/right space without changing column widths, with the pane width persisted in `localStorage`.

**Architecture:** Keep everything in `project-plan-viewer.html`. Introduce an independent `ganttLeftPaneWidth` UI value and CSS variable `--gantt-left-pane-width` for the left grid track. Column widths continue to drive only content `min-width`. A dedicated `.gantt-pane-splitter` sits between left and right; drag/keyboard update and persist the pane width. Horizontal scroll + header sync handles the case where pane width is narrower than column sum.

**Tech Stack:** Plain HTML/CSS/JavaScript single file; Node (`node *.test.mjs`) for pure helper regression checks; browser manual checks for drag/scroll.

**Spec:** `docs/superpowers/specs/2026-12-11-gantt-pane-splitter-design.md`

## Global Constraints

- Edit only Gantt view behavior in `project-plan-viewer.html` (plus a small Node test file for pure helpers).
- Pane width is independent of `ganttColumnWidths`.
- Persist only this pane width via `localStorage` key `pm-tool.ganttLeftPaneWidth`.
- Min pane width `240px`; max = container width − `200px`.
- At `@media (max-width: 900px)`, hide/disable the splitter and keep the existing fixed narrow left layout.
- Do not change Timeline or other views.

## File Structure

| File | Responsibility |
| --- | --- |
| `project-plan-viewer.html` | CSS, state, layout helpers, splitter DOM, drag/keyboard, scroll sync, persistence |
| `gantt-pane-splitter.test.mjs` | Regression tests for pure clamp/parse helpers (mirrors logic in the HTML, same pattern as `logic-fixes.test.mjs`) |

---

### Task 1: Pure pane-width helpers + tests

**Files:**
- Create: `gantt-pane-splitter.test.mjs`
- Modify: `project-plan-viewer.html` (add matching helpers near `clampNumber` / Gantt layout helpers, ~5732–5764)

**Interfaces:**
- Consumes: existing `clampNumber(value, min, max)`
- Produces:
  - `GANTT_PANE_MIN_WIDTH = 240`
  - `GANTT_PANE_RIGHT_RESERVE = 200`
  - `GANTT_PANE_STORAGE_KEY = "pm-tool.ganttLeftPaneWidth"`
  - `parseStoredGanttPaneWidth(raw) -> number | null`
  - `clampGanttPaneWidth(width, containerWidth) -> number`

- [ ] **Step 1: Write the failing test file**

Create `gantt-pane-splitter.test.mjs`:

```javascript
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
```

- [ ] **Step 2: Run tests (helpers not yet in HTML — tests are self-contained and should PASS)**

Run: `node gantt-pane-splitter.test.mjs`  
Expected: `All gantt pane splitter checks passed.`

Note: These tests define the contract. Next step copies the same helpers into the HTML so runtime matches the tests.

- [ ] **Step 3: Add matching helpers to `project-plan-viewer.html`**

Near the Gantt constants (`GANTT_SCALE_*`, ~3753) add:

```javascript
const GANTT_PANE_MIN_WIDTH = 240;
const GANTT_PANE_RIGHT_RESERVE = 200;
const GANTT_PANE_STORAGE_KEY = "pm-tool.ganttLeftPaneWidth";
const GANTT_PANE_SPLITTER_WIDTH = 6;
```

Near `clampNumber` / `getGanttLeftWidth` (~5732–5764) add:

```javascript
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

function readStoredGanttPaneWidth() {
  try {
    return parseStoredGanttPaneWidth(window.localStorage.getItem(GANTT_PANE_STORAGE_KEY));
  } catch (error) {
    return null;
  }
}

function writeStoredGanttPaneWidth(width) {
  try {
    window.localStorage.setItem(GANTT_PANE_STORAGE_KEY, String(width));
  } catch (error) {
    // Ignore quota / private-mode failures; in-session state still works.
  }
}
```

Keep helper bodies identical to the test file for `parseStoredGanttPaneWidth` and `clampGanttPaneWidth`.

- [ ] **Step 4: Re-run tests**

Run: `node gantt-pane-splitter.test.mjs`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add gantt-pane-splitter.test.mjs project-plan-viewer.html
git commit -m "Add Gantt pane width clamp and storage helpers"
```

---

### Task 2: CSS for pane width + splitter + mobile hide

**Files:**
- Modify: `project-plan-viewer.html` CSS around `.gantt-shell` (~1703–1713), `.gantt-left` (~2129–2148), `.gantt-column-resizer` (~2245–2278), and `@media (max-width: 900px)` (~3397–3414)

**Interfaces:**
- Consumes: `--gantt-left-pane-width` (set later by JS)
- Produces: visual splitter styles; grid uses pane width instead of column-sum width

- [ ] **Step 1: Update `.gantt-shell` grid**

Replace:

```css
.gantt-shell {
  display: grid;
  grid-template-columns: var(--gantt-left-width, 904px) minmax(0, 1fr);
  ...
}
```

with:

```css
.gantt-shell {
  display: grid;
  grid-template-columns: var(--gantt-left-pane-width, 904px) 6px minmax(0, 1fr);
  ...
}
```

- [ ] **Step 2: Add splitter + resizing body styles**

After `body.is-resizing-gantt-column` block, add:

```css
.gantt-pane-splitter {
  width: 6px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: var(--color-border);
  cursor: col-resize;
  align-self: stretch;
  z-index: 5;
}

.gantt-pane-splitter:hover,
.gantt-pane-splitter:focus-visible {
  background: var(--color-primary);
}

.gantt-pane-splitter:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}

body.is-resizing-gantt-pane {
  cursor: col-resize;
  user-select: none;
}
```

- [ ] **Step 3: Keep content min-width on columns; ensure left pane can clip**

Confirm `.gantt-left-header` / `.gantt-left-row` still use:

```css
min-width: var(--gantt-left-width, 880px);
```

Keep `.gantt-left { overflow: hidden; }` so the pane clips to `--gantt-left-pane-width` while content may be wider.

- [ ] **Step 4: Mobile — hide splitter, restore 2-column shell**

Inside `@media (max-width: 900px)`, update:

```css
.gantt-shell {
  grid-template-columns: 280px minmax(0, 1fr);
}

.gantt-pane-splitter {
  display: none;
}
```

- [ ] **Step 5: Commit**

```bash
git add project-plan-viewer.html
git commit -m "Style Gantt pane splitter and pane-width grid track"
```

---

### Task 3: State + apply layout for independent pane width

**Files:**
- Modify: `project-plan-viewer.html` `state.ui` (~3802), `applyGanttColumnLayout` / related helpers (~5753–5764), startup (~10732)

**Interfaces:**
- Consumes: `readStoredGanttPaneWidth`, `clampGanttPaneWidth`, `getGanttLeftWidth`
- Produces:
  - `state.ui.ganttLeftPaneWidth` (`number | null`; `null` means “follow column sum until user sets it”)
  - `resolveGanttLeftPaneWidth(ui, containerWidth) -> number`
  - `applyGanttColumnLayout(root, ui)` also sets `--gantt-left-pane-width`

- [ ] **Step 1: Extend UI state**

In `state.ui`, after `ganttColumnWidths`, add:

```javascript
ganttLeftPaneWidth: null,
```

- [ ] **Step 2: Add resolver and update layout applicator**

```javascript
function resolveGanttLeftPaneWidth(ui = state.ui, containerWidth = Infinity) {
  const contentWidth = getGanttLeftWidth(ui);
  const preferred = Number.isFinite(ui.ganttLeftPaneWidth)
    ? ui.ganttLeftPaneWidth
    : contentWidth;
  return clampGanttPaneWidth(preferred, containerWidth);
}

function applyGanttColumnLayout(root, ui = state.ui) {
  if (!root) {
    return;
  }

  const shell = root.querySelector?.(".gantt-shell") || root.closest?.(".gantt-shell");
  const containerWidth = shell?.clientWidth || root.clientWidth || window.innerWidth;
  const paneWidth = resolveGanttLeftPaneWidth(ui, containerWidth);

  root.style.setProperty("--gantt-left-columns", getGanttColumnTemplate(ui));
  root.style.setProperty("--gantt-left-width", `${getGanttLeftWidth(ui)}px`);
  root.style.setProperty("--gantt-left-pane-width", `${paneWidth}px`);
}
```

Important: column resize must continue calling `applyGanttColumnLayout` but must **not** overwrite a user-set `ganttLeftPaneWidth`. Only content `--gantt-left-width` changes when columns resize.

- [ ] **Step 3: Load stored width at startup**

Before `renderCurrentView()` (~10735), add:

```javascript
{
  const storedPaneWidth = readStoredGanttPaneWidth();
  if (storedPaneWidth !== null) {
    state.ui.ganttLeftPaneWidth = storedPaneWidth;
  }
}
```

- [ ] **Step 4: Reclamp on window resize**

Update the existing resize listener (~10732) to also re-apply Gantt pane layout when a Gantt view is present:

```javascript
window.addEventListener("resize", () => {
  const ganttView = document.querySelector(".gantt-view");
  if (ganttView) {
    applyGanttColumnLayout(ganttView, state.ui);
  }
  scheduleAdaptiveScrollbarUpdate(document);
});
```

- [ ] **Step 5: Commit**

```bash
git add project-plan-viewer.html
git commit -m "Track and apply independent Gantt left pane width"
```

---

### Task 4: Render splitter + drag/keyboard handlers

**Files:**
- Modify: `project-plan-viewer.html` `renderGantt` (~5857–6037), add handlers near `beginGanttColumnResize` (~5766–5814)

**Interfaces:**
- Consumes: `resolveGanttLeftPaneWidth`, `applyGanttColumnLayout`, `writeStoredGanttPaneWidth`, `clampGanttPaneWidth`
- Produces: `beginGanttPaneResize(event)`, `nudgeGanttPaneWidth(delta)`, splitter element in DOM

- [ ] **Step 1: Add resize + nudge handlers**

```javascript
function beginGanttPaneResize(event) {
  const ganttView = event.currentTarget.closest(".gantt-view");
  const shell = ganttView?.querySelector(".gantt-shell");

  if (!ganttView || !shell) {
    return;
  }

  if (
    document.body.classList.contains("is-resizing-gantt-pane")
    || document.body.classList.contains("is-resizing-gantt-column")
  ) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();

  const startX = event.clientX;
  const startWidth = resolveGanttLeftPaneWidth(state.ui, shell.clientWidth);
  const moveEventName = event.type === "mousedown" ? "mousemove" : "pointermove";
  const upEventName = event.type === "mousedown" ? "mouseup" : "pointerup";
  const cancelEventName = event.type === "mousedown" ? "mouseleave" : "pointercancel";

  document.body.classList.add("is-resizing-gantt-pane");

  const onPointerMove = (moveEvent) => {
    const nextWidth = clampGanttPaneWidth(
      startWidth + moveEvent.clientX - startX,
      shell.clientWidth
    );
    state.ui.ganttLeftPaneWidth = nextWidth;
    applyGanttColumnLayout(ganttView, state.ui);
    scheduleAdaptiveScrollbarUpdate(ganttView);
  };

  const onPointerUp = () => {
    document.body.classList.remove("is-resizing-gantt-pane");
    window.removeEventListener(moveEventName, onPointerMove);
    window.removeEventListener(upEventName, onPointerUp);
    window.removeEventListener(cancelEventName, onPointerUp);
    writeStoredGanttPaneWidth(resolveGanttLeftPaneWidth(state.ui, shell.clientWidth));
  };

  window.addEventListener(moveEventName, onPointerMove);
  window.addEventListener(upEventName, onPointerUp);
  window.addEventListener(cancelEventName, onPointerUp);
}

function nudgeGanttPaneWidth(delta) {
  const ganttView = document.querySelector(".gantt-view");
  const shell = ganttView?.querySelector(".gantt-shell");
  if (!ganttView || !shell) {
    return;
  }

  const nextWidth = clampGanttPaneWidth(
    resolveGanttLeftPaneWidth(state.ui, shell.clientWidth) + delta,
    shell.clientWidth
  );
  state.ui.ganttLeftPaneWidth = nextWidth;
  applyGanttColumnLayout(ganttView, state.ui);
  writeStoredGanttPaneWidth(nextWidth);
  scheduleAdaptiveScrollbarUpdate(ganttView);
}
```

- [ ] **Step 2: Create splitter in `renderGantt`**

After creating `left` / `right`, create:

```javascript
const splitter = document.createElement("button");
splitter.type = "button";
splitter.className = "gantt-pane-splitter";
splitter.setAttribute("aria-label", "Resize task list and Gantt chart");
splitter.title = "Drag to resize";
splitter.addEventListener("pointerdown", beginGanttPaneResize);
splitter.addEventListener("mousedown", beginGanttPaneResize);
splitter.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    nudgeGanttPaneWidth(-16);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    nudgeGanttPaneWidth(16);
  }
});
```

Change:

```javascript
shell.append(left, right);
```

to:

```javascript
shell.append(left, splitter, right);
```

Call `applyGanttColumnLayout(section, ui)` after the shell is in the tree (already called before append — keep the early call, and call once more after `section.append(shell)` if `clientWidth` was 0 before attach; safest pattern:

```javascript
section.append(shell);
applyGanttColumnLayout(section, ui);
syncVerticalScroll(leftBody, rightScroll);
return section;
```

- [ ] **Step 3: Manual smoke in browser**

Open `project-plan-viewer.html`, switch to Gantt if needed:
1. Drag the new vertical splitter — left/right widths change.
2. Confirm column headers keep the same individual widths.
3. Reload — pane width restores.
4. Focus splitter, press Left/Right — width nudges.

- [ ] **Step 4: Commit**

```bash
git add project-plan-viewer.html
git commit -m "Wire draggable Gantt pane splitter with keyboard nudge"
```

---

### Task 5: Horizontal scroll + header/body sync

**Files:**
- Modify: `project-plan-viewer.html` CSS for `.gantt-left-header` / `.gantt-left-body`, `renderGantt` left assembly (~6032), add `syncGanttLeftHorizontalScroll`

**Interfaces:**
- Consumes: left header + left body elements
- Produces: horizontal scroll when pane < content; header stays aligned with rows

- [ ] **Step 1: Adjust left structure for horizontal sync**

In `renderGantt`, wrap the header:

```javascript
const leftHeaderWrap = document.createElement("div");
leftHeaderWrap.className = "gantt-left-header-wrap";
leftHeaderWrap.append(leftHeader);
```

Change left assembly from `left.append(leftHeader, leftBody)` to:

```javascript
left.append(leftHeaderWrap, leftBody);
```

Update CSS:

```css
.gantt-left {
  display: grid;
  grid-template-rows: 48px minmax(0, 1fr);
  border-right: 1px solid var(--color-border-strong);
  overflow: hidden;
}

.gantt-left-header-wrap {
  overflow: hidden;
  min-width: 0;
}

.gantt-left-body {
  min-height: 0;
  overflow: auto;
}
```

- [ ] **Step 2: Enable horizontal scroll on left body**

In `renderGantt`, change:

```javascript
leftBody.dataset.allowHorizontalScroll = "false";
```

to:

```javascript
leftBody.dataset.allowHorizontalScroll = "true";
```

- [ ] **Step 3: Sync horizontal scroll from body to header wrap**

Add:

```javascript
function syncGanttLeftHorizontalScroll(leftHeaderWrap, leftBody) {
  leftBody.addEventListener("scroll", () => {
    leftHeaderWrap.scrollLeft = leftBody.scrollLeft;
  });
}
```

Call after assembling left:

```javascript
syncGanttLeftHorizontalScroll(leftHeaderWrap, leftBody);
```

Keep existing `syncVerticalScroll(leftBody, rightScroll)`.

- [ ] **Step 4: Verify narrow/wide pane behavior**

1. Drag splitter left until columns are clipped — left body scrolls horizontally; header labels stay aligned with cells.
2. Drag splitter right past content width — empty space appears on the left pane; columns do not stretch.
3. Vertical scroll left/right chart rows still stay aligned.

- [ ] **Step 5: Commit**

```bash
git add project-plan-viewer.html
git commit -m "Sync Gantt left header with horizontal pane scroll"
```

---

### Task 6: Conflict guards + final acceptance pass

**Files:**
- Modify: `project-plan-viewer.html` only if gaps found during verification
- Test: browser checklist against the design spec acceptance criteria

**Interfaces:**
- Consumes: completed Tasks 1–5
- Produces: verified behavior matching the spec

- [ ] **Step 1: Guard mutual exclusion already present**

Confirm `beginGanttPaneResize` bails if `is-resizing-gantt-column`, and `beginGanttColumnResize` bails if `is-resizing-gantt-pane` — if the column resizer lacks the pane check, add:

```javascript
if (
  document.body.classList.contains("is-resizing-gantt-column")
  || document.body.classList.contains("is-resizing-gantt-pane")
) {
  return;
}
```

at the start of `beginGanttColumnResize` (mirroring the pane handler).

- [ ] **Step 2: Run Node tests**

Run:

```bash
node gantt-pane-splitter.test.mjs
```

Expected: `All gantt pane splitter checks passed.`

- [ ] **Step 3: Full acceptance checklist in browser**

Open `project-plan-viewer.html` and verify:

1. Dragging the divider continuously changes left/right space; cursor is `col-resize`; no layout jump.
2. Column widths unchanged after pane drag.
3. Reload restores last pane width from `localStorage`.
4. Narrow pane: horizontal scroll works; header/rows aligned.
5. Wide pane: chart grows; left shows empty space; columns not stretched.
6. Narrow browser width ≤900px: splitter hidden; layout uses existing 280px left track.
7. No console errors during normal use.

- [ ] **Step 4: Commit any remaining fixes**

If fixes were needed:

```bash
git add project-plan-viewer.html gantt-pane-splitter.test.mjs
git commit -m "Harden Gantt pane splitter against resize conflicts"
```

If no code changes, skip commit.

---

## Spec Coverage Self-Check

| Spec requirement | Task |
| --- | --- |
| Dedicated splitter between left and right | Task 4 |
| Grid `[pane][splitter][1fr]` | Task 2 |
| Independent `ganttLeftPaneWidth` | Task 3 |
| `--gantt-left-pane-width` vs `--gantt-left-width` | Tasks 2–3 |
| Default = column sum | Task 3 (`resolveGanttLeftPaneWidth`) |
| Drag + `col-resize` + persist on pointer up | Task 4 |
| Min 240 / max container−200 | Task 1 + Task 4 |
| Keyboard Left/Right | Task 4 |
| Horizontal scroll + header sync | Task 5 |
| localStorage key `pm-tool.ganttLeftPaneWidth` | Tasks 1 + 3 + 4 |
| Mobile hide splitter | Task 2 |
| Column vs pane conflict | Task 6 |
| Acceptance criteria | Task 6 |
