# AI Agent Build Prompt: Project Plan Viewer

Use this prompt with another AI coding agent to build a tool equivalent to the current PM Tool Project Plan Viewer.

---

## Prompt

You are a senior frontend engineer and product-minded implementation agent. Build a single-file browser application named `project-plan-viewer.html` for local CSV-based project plan management.

Before implementation, read and follow the product requirements in `docs/PROJECT_PLAN_VIEWER_PDD.md`. Treat that PDD as the product source of truth. If you change any product behavior, visible UI, CSV schema, data mapping, or workflow, update `docs/PROJECT_PLAN_VIEWER_PDD.md` in the same change set.

## Hard Constraints

- Build one self-contained HTML file: `project-plan-viewer.html`.
- Use embedded HTML, CSS, and vanilla JavaScript only.
- Do not use external JavaScript dependencies.
- Do not support Excel/XLSX; support CSV only.
- Do not require a backend, database, build step, authentication, telemetry, or cloud service.
- Preserve unknown CSV columns on import/export.
- Any change to `project-plan-viewer.html` must update the footer version in `YYYYMMDD` format.
- Keep the app suitable for local browser use.

## Product Goal

Create a dense, calm, Microsoft Project-adjacent project plan viewer/editor for project managers and cutover managers. The app must open local CSV project plans, edit tasks, preserve source data, and present the same plan through Gantt, Table, Board, Timeline, Calendar, and Dashboard views.

## Required Top-Level UI

Build an enterprise control-room style interface:

- Deep navy top rail.
- White data surfaces.
- Graphite text.
- Cobalt primary actions.
- Restrained borders/shadows.
- Consistent 4-6px radii.
- Compact, data-dense controls.

Top-level controls:

- Open CSV.
- New Template.
- Refresh.
- Save.
- Save As.
- View tabs: Gantt, Table, Board, Timeline, Calendar, Dashboard.
- Search.
- Filter.
- Add Task.
- Footer status bar with filename, dirty state, task counts, version, and GitHub link `https://github.com/henry-gu/pm-tool`.

On first load or browser refresh:

- If possible, discover CSV files in the current directory and let the user choose one.
- Always provide Open CSV.
- Empty state must include Open CSV and New Template.
- Empty state must carry short orientation text: the minimum required CSV columns, how saving differs by browser (write-in-place versus download), that no autosave exists, the main editing interactions, and the view shortcuts.
- Support startup URL loading with `?csv=<path-or-url>`.
- Support `?view=<view-name>` after startup CSV loading for valid views.

## CSV Schema And Mapping

Support these fields and aliases:

| CSV Field | Required Behavior |
| --- | --- |
| `Task#` | Task identifier and display order. Recalculate after drag reorder. |
| `Complete%` | Percent complete, parsed as 0-100. |
| `Task Level` | `1` to `5` creates group/subgroup rows; blank creates a leaf task. |
| `Task Name` | Main task label. |
| `Status` | Supports `not_started`, `in_progress`, `completed`, `blocked`, `cancelled`, and friendly variants. |
| `Duration` | Duration in days. |
| `Start` | Current start date. |
| `Finish` | Current finish date. |
| `Baseline Start` | Optional baseline start. |
| `Baseline Finish` | Optional baseline finish. |
| `Baseline Duration` | Optional baseline duration. |
| `Predecessors` | Comma-separated dependency task IDs. |
| `Successors` | Comma-separated successor task IDs. |
| `Constrain Type` | Defaults to `As Soon As Possible` when blank; editable through a dropdown with standard and existing imported values. |
| `Resources` | Comma-separated responsible people. |
| `Priority` | Supports low, medium, high, and critical with friendly aliases normalized on import. |
| `Milestone` | Boolean milestone flag. |
| `Comment/Notes` | Notes/comments shown in task details. |
| `Product` | Optional product field. |
| `Site`, `Site/Tag`, `Tag` | Optional site/tag field. |

Also preserve and display unknown CSV columns in Table view.

Date parsing:

- Use the same parsing rules for Start, Finish, Baseline Start, and Baseline Finish.
- Store and export stable date values suitable for CSV round trip.

Group completion:

`group completion = sum(leaf task duration * leaf task completion) / sum(leaf task duration)`

Only leaf tasks count in this formula. Do not double count subgroup duration.

Cancelled task behavior:

- In Gantt, Table, and Board: grey text with strikethrough.
- In Gantt: grey task bar.
- In Timeline and Calendar: hide cancelled tasks.

## Required Views

### Gantt View

Implement:

- Left task list and right schedule grid with perfect row alignment.
- Sticky headers.
- Resizable left columns.
- Task indentation by Task Level.
- Group/subgroup rows.
- Group/category rows use a subtle blue-tinted row background and accent; leaf task rows keep neutral striping.
- Collapse All and Expand All controls in the Task Name header.
- Collapse All means show only group and subgroup rows; hide leaf tasks.
- Expand All means show all rows.
- In Collapse All mode, toggling one group/category expands or collapses only that group's descendant task subtree and must not expand the full task list.
- Date zoom modes including Day, Week, Month, and broader ranges if useful.
- Day and week labels use `MM/DD`; month labels use `YYYY/MM`.
- Scale range from 2% to 100%.
- Today button scrolls to today's date.
- Fit button chooses an appropriate Gantt zoom and scale so the project timeline fits the visible viewport when possible.
- Task bars with proportional completed and remaining segments.
- Completed portion uses the stronger status color; remaining portion uses a lighter matching color.
- Milestones render as diamond markers.
- Baseline support through Gantt Settings.
- Leaf task bars support Gantt date drag: drag left edge for Start, right edge for Finish, and middle of the bar to move the full date range.
- Group task bars are not directly date-editable because group dates are calculated from leaf tasks.
- Keep the Gantt `Task#` column compact; its header label may be hidden to save width while row task IDs remain visible.
- Show Collapse All and Expand All as a compact `-` / `+` icon segmented control in the Task Name header with tooltip and accessible labels.
- Selected row background is light yellow.
- Horizontal and vertical scrollbars appear only when rendered task rows or schedule content exceed the visible Gantt viewport.
- Resources may be hidden or shown as N/A for group/subgroup rows.
- Hover highlights a task row.
- Single-click any task field, including task name, to select/highlight only.
- Do not open a summary/details popup from Gantt single-click.
- Double-click task row/bar to open the editable task editor.
- Drag tasks/groups to reorder and regroup; recalculate `Task#` after move.
- When a row is selected in Gantt, Add Task inserts the new task immediately below the selected row and recalculates `Task#`.
- Clear or handle sort/filter state safely before drag reorder.

Baseline:

- Show Baseline default is off.
- If enabled, render thin slate-grey baseline ghost bars below or behind current bars.
- Set Baseline copies each task's current Start, Finish, and Duration into baseline fields.
- Set Baseline creates baseline CSV columns if missing, marks project dirty, and does not change current dates.
- For groups, use existing baseline fields when present; otherwise compute baseline range from child leaf tasks.

### Table View

Implement:

- Spreadsheet-dense full-data view.
- Sticky header.
- Row striping.
- Group/category rows use the same subtle blue-tinted treatment as Gantt; leaf task rows keep neutral spreadsheet striping.
- Column order should follow the Gantt schedule flow: compact unlabeled `Task#`, `Task Name`, `Status`, `Complete%`, `Duration`, `Start`, `Finish`, baseline columns when enabled, `Predecessors`, `Successors`, `Resources`, `Site/Tag`, `Product`, `Priority`, `Milestone`, `Comment/Notes`, `Constrain Type`, then unknown CSV columns.
- `Task Level` is not shown as a separate Table column; hierarchy is visible through task-name indentation and remains editable in the task editor.
- Users can drag table column headers to reorder visible columns during the session.
- Table header clicks do not sort; header interaction is reserved for column reorder and resize.
- Product and Site/Tag columns appear when present in source data.
- Unknown CSV columns are preserved and displayed after known columns.
- Baseline columns are hidden by default and can be shown/hidden in Table Settings.
- Status as colored pill badge.
- Priority as colored dot plus text when present.
- Milestone as diamond marker.
- Task name indentation by hierarchy.
- Double-click a table record to open the same task editor used by Gantt.
- Reject invalid current or baseline date ranges during task editor saves.
- Single-click any task field, including task name, to select/highlight only.
- Do not open a summary/details popup from Table single-click.
- Drag reorder tasks/groups and recalculate `Task#`.
- When a row is selected in Table, Add Task inserts the new task immediately below the selected row and recalculates `Task#`.
- Do not let Gantt Collapse All or group-only state hide rows in Table view.

### Board View

Implement:

- Compact status board.
- Columns include not started, in progress, completed, blocked, and cancelled.
- Drag cards between columns to update status.
- Hover highlights task.
- Single-click any task field, including task name, to select/highlight only.
- Do not open a summary/details popup from Board single-click.
- Double-click task card to open the editable task editor.
- Cancelled cards use grey strikethrough text.

### Timeline View

Implement:

- Non-cancelled task timeline.
- Completed tasks use a distinct green/completed color.
- Support grouping by resources or task level where useful.
- Use the same schedule zoom controls as Gantt: Day, Week, Month, Quarter, Year, and Scale from 2% to 100%.
- Provide Fit and Today controls with the same behavior as Gantt, using the visible Timeline viewport.
- Use the same internal scrollbar model as Gantt: left lane labels and right schedule content stay vertically synchronized, and horizontal/vertical scrollbars appear only inside the active Timeline viewport when content overflows.

### Calendar View

Implement:

- Default range is 4 months.
- Default mode is End Date Only.
- Month and weekend backgrounds are visibly different.
- Start and finish use different markers.
- Completed tasks use a different color.
- Cancelled tasks are hidden.
- Single-click a calendar task chip to select/highlight only.
- Do not open a summary/details popup from Calendar single-click or hover.
- Double-click a calendar task chip to open the editable task editor.
- Drag start or finish marker to a new day.
- Validate that start date cannot be after finish date and finish date cannot be before start date.
- After confirmed drag update, mark project dirty and allow save to CSV.

### Dashboard View

Implement:

- A PM control-room dashboard, not a decorative report page.
- A project health panel with weighted completion, planned pace, finish date, days remaining, and overdue/blocked counts.
- Leaf-task-only summary logic so group rows do not double-count work.
- Compact KPI cards for total tasks, completed, in progress, blocked, due soon, overdue, and milestones.
- A status mix bar, schedule risk queue, next-14-day task list, resource load panel, and priority exposure panel.
- DOM-based bars and lists instead of misleading donut center percentages for categorical data.
- Keep the layout dense, operational, and responsive.

## Filters

Implement a filter panel with:

- Text search.
- Status.
- Resources.
- Priority when present.
- Milestone Only.
- Date range.
- Product multi-select when product data exists.
- Site/Tag multi-select when site/tag data exists.

Milestone Only means tasks where the parsed `Milestone` value is true.

The filter panel states that filtered views retain parent rows and that drag-to-reorder is disabled while any filter is active.

Close the filter panel automatically when switching views.

## Task Details And Editor

Task details popup:

- Gantt, Table, Board, and Calendar do not open this popup on single-click; they reserve task editing for double-click.
- Must include Comment/Notes.
- Must include Product and Site/Tag when available.
- Should show key fields such as status, dates, duration, completion, milestone, resources, predecessors, successors, and constraint.

Task editor:

- Reusable editor for task fields.
- Opens as a right-side panel that preserves the current view context.
- Uses a fixed top area with Task Name and compact Task Level on the same row, with Status and % Complete adjacent for fast progress updates.
- When Status is set to `not_started`, % Complete becomes `0`; when Status is set to `completed`, % Complete becomes `100`.
- Groups fields into Schedule, Ownership, Dependencies, Notes, and Baseline sections.
- Keeps Constrain Type as a dropdown with `As Soon As Possible`, `No Earlier Than`, and other existing imported values.
- Aligns Ownership fields in a three-column Resources, Site/Tag, Product grid when those fields are present.
- Baseline fields are collapsed by default at the end of the editor.
- For group tasks, Start, Finish, Duration, and % Complete are read-only rollup values calculated from descendant leaf tasks.
- Keeps Save, Cancel, and Delete visible in a fixed bottom action bar.
- Allows editing task name, task level, status, completion, milestone, duration, start, finish, baseline fields, resources, product, site/tag, dependencies, successors, constraint, and notes when applicable.
- Keeps current dates separate from baseline dates.
- Marks project dirty after save.
- Shows a one-line muted hint under fields whose behavior is not self-evident: Task Level, Status, Finish, Resources, Predecessors, Successors, Constrain Type, and Baseline Start. Hints must not shift their input out of line with neighbouring fields.

## Template Generator

Add New Template:

- Top bar button.
- Empty state entry next to Open CSV.
- Modal with Project Plan and Cutover Plan options.
- Actions: Create and Open, Download Only, Cancel.

Project Plan fields:

`Task#`, `Complete%`, `Task Level`, `Task Name`, `Status`, `Duration`, `Start`, `Finish`, `Predecessors`, `Successors`, `Constrain Type`, `Resources`, `Milestone`, `Comment/Notes`

Cutover Plan fields:

Project Plan fields plus `Site` and `Product`.

Sample data must include:

- Group and subgroup rows.
- Leaf tasks.
- Milestone.
- Completed, in-progress, blocked, and not-started tasks.
- Resources.
- Notes/comments.
- Site and product values for Cutover Plan.

Create and Open behavior:

- If current project has unsaved changes, confirm before replacing it.
- Load the generated CSV into the app.
- Clear file handle/source URL.
- Mark project dirty.
- Show a save reminder.

## File Operations

Open CSV:

- Prefer browser File System Access API when available.
- Fallback to file input.
- If current project has unsaved changes, confirm before replacing it.
- Parse and render Gantt by default.

Refresh:

- Reread the already loaded CSV source when possible.
- Show a useful message if refresh is unavailable.
- Do not claim Refresh rereads disk changes when the current source is only a browser file-input snapshot; disable it or ask the user to reopen the CSV.

Save:

- If a writable file handle exists, write to the same CSV.
- Otherwise call Save As.
- Task editor Save Changes writes back to the same CSV immediately only when a writable file handle exists.
- Gantt date drag and Calendar date drag also write back to the same CSV immediately only when a writable file handle exists.
- If the source is URL-loaded or browser file-input only, task editor Save Changes updates state, marks dirty, and asks the user to Save or Save As.

Predecessor date correction:

- Tasks with predecessors cannot start before all predecessor tasks finish.
- Use finish-to-start correction: task `Start` becomes the day after the latest predecessor `Finish`.
- When Start is corrected, move Finish by the same duration so task length is preserved.
- Apply this correction to Gantt date drag, Calendar date drag, and task editor saves.
- Corrected dates are auto-saved only when a writable file handle exists; otherwise mark dirty and prompt Save or Save As.

Group rollup:

- Non-leaf/group task `Start`, `Finish`, and `Duration` are calculated from descendant leaf tasks.
- Group `Start` is the earliest leaf task start.
- Group `Finish` is the latest leaf task finish.
- Group `Duration` is the inclusive calendar-day span from group start to group finish.
- Group `% Complete` uses the leaf duration weighted formula.
- Calculated group fields override inconsistent source CSV group values on save/export.

Save As:

- Prefer browser save picker when available.
- Fallback to CSV download.

Dirty state:

- Any edit, drag reorder, baseline creation, calendar date change, template creation, or board status move marks the project dirty.
- Warn before replacing unsaved work.

Date validation:

- Reject Start after Finish in task editor saves.
- Reject Baseline Start after Baseline Finish in task editor saves.

## Responsive Behavior

- Gantt, Timeline, and Calendar controls must remain usable on narrow browser widths.
- Controls may wrap or scroll horizontally but must not clip labels or hide important actions.
- Avoid text overlap.
- Keep fixed-format UI elements dimensionally stable.
- The outer page shell must not scroll during normal use; each active view owns its visible-area vertical and horizontal scrolling.
- Main view scrollbars must be adaptive: hide horizontal or vertical scrollbars when content fits, and show the relevant scrollbar inside the active view's visible area only when browser size or rendered content creates overflow.

## Test Plan

Run these checks before finishing:

1. JavaScript syntax check by extracting the module script from `project-plan-viewer.html`.
2. `git diff --check`.
3. Open `Project Plan Template.csv`.
4. Verify Gantt, Table, Board, Timeline, Calendar, and Dashboard render.
5. Open `CutoverPlan_Template.csv`.
6. Verify Product and Site/Tag appear in Table, details, and filters.
7. Verify `?csv=<path-or-url>` startup loading and `?view=<view-name>` switching.
8. Create a Project Plan template and verify it loads immediately.
9. Create a Cutover Plan template and verify Site/Product sample data.
10. Toggle Show Baseline.
11. Click Set Baseline, Save As, reopen exported CSV, and verify baseline fields load.
12. Use Today and Fit in Gantt and Timeline and verify scrolling/scaling behavior.
13. Resize the browser and verify horizontal/vertical scrollbars appear only when the active view content overflows.
14. Drag a Calendar start/finish marker and confirm date validation.
15. Drag reorder tasks in Gantt and Table and confirm `Task#` is recalculated.
16. Click task name/chip in Gantt, Table, Board, and Calendar and verify it only selects/highlights; double-click opens the editable task editor.
17. Confirm cancelled tasks are hidden in Timeline/Calendar and grey/struck through in Gantt/Table/Board.
18. Confirm Gantt and Table visually distinguish group/category rows from leaf task rows.
19. Resize to narrow viewport and verify Gantt, Timeline, and Calendar controls remain usable.

## Expected Output

Deliver:

- `project-plan-viewer.html`.
- `docs/PROJECT_PLAN_VIEWER_PDD.md` updated if any product behavior changed.
- Sample CSV files:
  - `Project Plan Template.csv`
  - `CutoverPlan_Template.csv`

Do not deliver a multi-file JavaScript app unless explicitly requested.
