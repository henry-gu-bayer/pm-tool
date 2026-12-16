# Gantt Pane Splitter Design

Date: 2026-12-11  
Scope: `project-plan-viewer.html` Gantt view only

## Goal

Let users freely drag the divider between the Gantt task list (left) and the Gantt chart (right) to reallocate horizontal space. Pane width must be independent of column widths and must persist across reloads.

## Decisions

| Topic | Choice |
| --- | --- |
| Pane vs columns | Independent: dragging the pane splitter does not change column widths |
| Narrow pane | Left pane scrolls horizontally; header stays aligned with rows |
| Wide pane | Extra space appears as empty area on the right of the left pane |
| Persistence | Save pane width in `localStorage` |
| Approach | Dedicated splitter handle between left and right panes |

## Structure

- Insert `.gantt-pane-splitter` between `.gantt-left` and `.gantt-right` inside `.gantt-shell`.
- Change the shell grid to three tracks: `[paneWidth] [splitter] [1fr]`.
- Add `state.ui.ganttLeftPaneWidth` (pixels), separate from `ganttColumnWidths`.
- Use CSS variables:
  - `--gantt-left-pane-width`: visible left pane width (grid track)
  - `--gantt-left-width`: sum of column widths (content `min-width` for header/rows)
  - `--gantt-left-columns`: unchanged column template
- Default pane width when no saved value exists: current sum of column widths (same visual default as today).

## Interaction

- Pointer down on the splitter starts a drag; body uses `col-resize` and disables text selection while dragging.
- Drag updates `ganttLeftPaneWidth` live and reapplies layout.
- Pointer up persists the value to `localStorage` under key `pm-tool.ganttLeftPaneWidth`.
- Reuse the existing Gantt column-resize pointer/mouse listener pattern for consistency.
- Clamp while dragging and on window resize:
  - Minimum: `240px`
  - Maximum: container width minus `200px` (keep some chart space)
- Column resize and pane resize must not activate each other.
- Keyboard: splitter is focusable; Left/Right arrow keys nudge width.

## Scroll behavior

- Today `.gantt-left-body` sets `data-allow-horizontal-scroll="false"`. Enable horizontal scrolling when pane width is independent of content width.
- Keep header and body horizontally synced (shared scroll container or `scrollLeft` sync) so labels stay aligned under headers.
- Vertical scroll behavior between left and right remains as today.

## Persistence

- On load: read `pm-tool.ganttLeftPaneWidth`; if valid, use it; otherwise default to column-width sum.
- On drag end: write the clamped pixel width.
- Invalid / missing / non-numeric stored values fall back to the default.

## Responsive behavior

- At the existing `@media (max-width: 900px)` breakpoint, hide/disable the pane splitter and keep the current fixed narrow left layout so this feature does not fight mobile styles.

## Out of scope

- Changing individual column resize behavior (except ensuring it does not conflict)
- Persisting other UI prefs beyond this pane width
- Timeline / other views

## Acceptance criteria

1. Dragging the divider continuously changes left/right space with a smooth cursor and no layout jump.
2. Column widths stay unchanged after pane drag.
3. Reloading the page restores the last pane width.
4. When the pane is narrower than content, the left side scrolls horizontally and header/rows stay aligned.
5. When the pane is wider than content, the chart area grows and the left side shows empty space rather than stretching columns.
6. Normal usage produces no console errors.
