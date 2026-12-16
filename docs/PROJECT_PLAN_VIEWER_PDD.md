# Project Plan Viewer PDD

Status: Shipped, continuous iteration  
Document version: 20261216
Product file: `project-plan-viewer.html`  
Primary data format: CSV  
Repository: https://github.com/henry-gu/pm-tool
License: MIT

## 1. Document Control

This PDD is the product source of truth for Project Plan Viewer.

Maintenance rule:

- Any product capability, workflow, CSV schema, data mapping, view behavior, or visible UI change must update this PDD in the same change set.
- Any change to `project-plan-viewer.html` must also update the footer version in `YYYYMMDD` format.
- The AI agent build prompt in `docs/AI_AGENT_BUILD_PROMPT.md` should be kept aligned when product behavior changes.

## 2. Problem And Why Now

Project managers, cutover managers, and workstream leads often manage plans in CSV-like spreadsheet structures, but they need faster ways to inspect schedule health, task ownership, milestones, dependencies, completion, and daily cutover activity without setting up Microsoft Project, a backend service, or a shared SaaS workspace.

Project Plan Viewer solves this by providing a single-file browser application that opens and edits local CSV project plans, then presents the same data through multiple PM-oriented views: Gantt, Table, Board, Timeline, Calendar, and Dashboard.

## 3. Product Goals

1. Let a PM open a project or cutover CSV locally and immediately understand schedule structure, progress, milestones, ownership, and risk.
2. Support practical editing workflows without requiring a server, build system, database, or external JavaScript dependencies.
3. Preserve source CSV fidelity, including unknown columns, while adding structured support for product, site/tag, milestone, baseline, resources, status, and notes.
4. Provide a dense, calm, enterprise workspace that feels suitable for recurring PM review work.
5. Make it possible to start from scratch by generating project plan or cutover plan CSV templates with sample data.

## 4. Success Metrics

- A user can open `Project Plan Template.csv` or `CutoverPlan_Template.csv` and see valid Gantt, Table, Board, Timeline, Calendar, and Dashboard views.
- CSV import and export preserve known fields and unknown extra columns.
- Task edits, drag reorder, calendar date changes, baseline creation, and template generation mark the project dirty and can be saved back to CSV.
- Gantt rows, task bars, filters, settings, and responsive toolbar controls remain usable on desktop and narrower browser widths.
- Cancelled tasks, milestones, baseline, product, site/tag, resources, and comment/notes display consistently in the views where they apply.
- The outer page shell does not scroll during normal use; each active view owns its visible-area vertical and horizontal scrolling.
- View scrollbars appear only when rendered content exceeds the active view's available browser width or height.

## 5. Personas

Project Manager:

- Owns the overall plan.
- Reviews status, completion, milestones, resource assignments, dependencies, and baseline variance.
- Adds tasks, reorders tasks, edits dates, saves CSV output, and shares project plan files.

Cutover Manager:

- Coordinates execution by site, product, workstream, owner, and date.
- Needs compact daily visibility in Calendar and Gantt views.
- Uses notes/comments to track operational context and decisions.

Workstream Lead:

- Reviews assigned tasks, status, dependencies, and notes.
- Updates task status, completion, resources, and schedule details.

## 6. Scope

In scope:

- Single-file HTML/CSS/JavaScript application.
- CSV open, refresh, save, save as, and template generation.
- Gantt, Table, Board, Timeline, Calendar, and Dashboard views.
- Local browser operation without a required backend.
- CSV schema mapping for project plan and cutover plan files.
- Unknown CSV column preservation and display in Table view.
- Product and Site/Tag support across task details and filters.
- Baseline, milestone, cancelled task, resources, comment/notes, and task hierarchy support.

Out of scope:

- Excel/XLSX import or export.
- Multi-user collaboration.
- Cloud sync, authentication, authorization, or server storage.
- Automatic resource leveling.
- Full Microsoft Project file compatibility.
- Guaranteed write-back without user action in browsers that do not support direct file handles.

## 7. Data Model And CSV Schema

The application reads CSV files and maps columns into an internal task model. Header matching should be tolerant of known aliases while preserving the original CSV columns for export.

Core supported columns:

| CSV Field | Internal Meaning | Notes |
| --- | --- | --- |
| `Task#` | Task identifier and display order | Recalculated after drag reorder. |
| `Complete%` | Percent complete | Parsed as 0-100. |
| `Task Level` | Hierarchy level | `1` to `5` means group/subgroup. Blank means leaf task. |
| `Task Name` | Task title | Main visible label. |
| `Status` | Task status | Supports not started, in progress, completed, blocked, cancelled. |
| `Duration` | Duration in days | Used for bars and weighted group completion. |
| `Start` | Current start date | Parsed with the same date rules as other task dates. |
| `Finish` | Current finish date | Parsed with the same date rules as other task dates. |
| `Baseline Start` | Baseline start date | Optional. Can be imported or created by Set Baseline. |
| `Baseline Finish` | Baseline finish date | Optional. Can be imported or created by Set Baseline. |
| `Baseline Duration` | Baseline duration | Optional. Can be imported or created by Set Baseline. |
| `Predecessors` | Dependency IDs | Comma-separated list. |
| `Successors` | Successor IDs | Comma-separated list. |
| `Constrain Type` | Scheduling constraint | Defaults to `As Soon As Possible` when blank; editable through a dropdown with standard and existing CSV values. |
| `Resources` | Responsible people | Comma-separated list. Hidden for group rows in some views. |
| `Priority` | Priority level | Supports low, medium, high, and critical with friendly aliases normalized on import. |
| `Milestone` | Milestone flag | True values render milestone markers and support milestone filtering. |
| `Comment/Notes` | Task notes | Shown in task details and selected task notes panels. |
| `Site` / `Site/Tag` / `Tag` | Site or tag grouping | Displayed in task details and filterable. |
| `Product` | Product grouping | Displayed in task details and filterable. |

Unknown columns:

- Must be preserved on import/export.
- Must appear in Table view so users can inspect source-specific data.

Task hierarchy rules:

- A non-empty `Task Level` value from `1` to `5` creates a group row.
- A blank `Task Level` creates a leaf task under the latest applicable group.
- Collapse All in Gantt hides leaf tasks and shows only group and subgroup rows.
- Expand All in Gantt shows all rows.
- In Collapse All mode, toggling a single group/category expands or collapses only that group's descendant task subtree; it must not expand the entire task list.

Group completion rule:

`group completion = sum(leaf task duration * leaf task completion) / sum(leaf task duration)`

Subgroup durations must not be double counted. Only leaf task durations are included.

Cancelled task rule:

- Gantt, Table, and Board show cancelled task text in grey with strikethrough.
- Gantt bars for cancelled tasks are grey.
- Timeline and Calendar hide cancelled tasks.

## 8. Core Workflows

Open CSV:

1. User clicks Open CSV.
2. If the current project has unsaved changes, the application asks for confirmation before replacing it.
3. Browser file picker opens a CSV file.
4. Application parses data, maps known columns, preserves unknown columns, builds hierarchy, and renders Gantt by default.

Startup URL loading:

1. If the page URL includes `?csv=<path-or-url>`, the application attempts to load that CSV during startup.
2. If the page URL also includes `?view=<view-name>`, the application switches to that view after loading when the view name is valid.
3. If startup URL loading fails, the application should fall back to the normal empty state or CSV discovery behavior without breaking the page.

Refresh CSV:

1. User clicks Refresh after a CSV has been loaded.
2. Application rereads the same file or source when browser permissions allow it.
3. Current view refreshes from the latest CSV content.
4. If the CSV was opened through browser file-input fallback, Refresh must not pretend to reread disk changes; the user should reopen the CSV.

Save CSV:

1. User edits data.
2. Project is marked dirty.
3. If the current CSV was opened with a writable file handle, task editor Save Changes writes back to the same CSV immediately.
4. Gantt date drag and Calendar date drag also write back immediately when a writable file handle exists.
5. If the current source is URL-loaded or browser file-input only, the project remains dirty and the user must click Save or Save As.
6. Application serializes current tasks and preserved columns back to CSV.

Predecessor date correction:

- A task with predecessors cannot start before all predecessor tasks finish.
- The enforced default is finish-to-start: task `Start` is corrected to the day after the latest predecessor `Finish`.
- When Start is corrected, Finish moves by the same duration so the task length is preserved.
- The correction applies to Gantt date drag, Calendar date drag, and task editor saves.
- Corrected dates are saved immediately when the current CSV is writable; otherwise they remain dirty until Save or Save As.

Group rollup:

- Non-leaf/group task `Start`, `Finish`, and `Duration` are calculated from descendant leaf tasks.
- Group `Start` is the earliest leaf task start.
- Group `Finish` is the latest leaf task finish.
- Group `Duration` is the inclusive calendar-day span between calculated group start and finish.
- Group `% Complete` uses the existing leaf duration weighted formula.
- Calculated group values override inconsistent group values from the source CSV on save/export.

Create New Template:

1. User clicks New Template from the top bar or empty state.
2. Modal presents Project Plan and Cutover Plan template options.
3. User chooses Create and Open or Download Only.
4. Create and Open loads the generated CSV into the app, clears any source file handle, marks the project dirty, and prompts the user to save.

Add Task:

1. When the current view is Gantt or Table and a task row is selected, Add Task inserts the new task immediately after the selected row.
2. When no task row is selected, or when the current view is Board, Timeline, Calendar, or Dashboard, Add Task appends through the existing table-entry workflow.
3. After insertion, Task# values and dependency references are recalculated.
4. The new task becomes selected and opens in the shared task editor.
5. If the selected row is a group/category, the inserted task is revealed under that group.

Task selection and details:

1. Hovering over a task row/card highlights it.
2. Clicking a task field selects the task.
3. In Gantt, Table, Board, and Calendar, clicking task name or task chip also selects only and must not open a summary/details popup.
4. Double-clicking a task in Gantt, Table, Board, or Calendar opens the shared task editor.

Task editor:

- Opens as a right-side panel so users keep Gantt/Table/Board context.
- Uses a fixed top area with aligned controls: Task Name and compact Task Level on the same row, with Status and % Complete adjacent for fast progress updates.
- When Status is set to `not_started`, % Complete becomes `0`; when Status is set to `completed`, % Complete becomes `100`.
- Groups fields into clear sections: Schedule, Ownership, Dependencies, Notes, and Baseline.
- Keeps Constrain Type as a dropdown with `As Soon As Possible`, `No Earlier Than`, and other existing imported values.
- Ownership fields align in a consistent three-column grid for Resources, Site/Tag, and Product when present.
- Keeps Baseline collapsed by default at the end of the editor because it is a reference field group, not the primary edit path.
- For group tasks, Start, Finish, Duration, and % Complete are read-only rollup values calculated from leaf tasks.
- Keeps Save, Cancel, and Delete visible in a fixed bottom action bar.
- Saves must reject invalid current or baseline date ranges.
- The editor must remain usable on narrow screens by stacking fields without clipping controls.

## 9. View Requirements

### 9.1 Gantt View

Purpose: primary PM schedule view.

Required behavior:

- Left task list and right schedule grid must remain row-aligned.
- Task rows use `Task Level` for indentation.
- Group rows summarize child leaf tasks and can be collapsed/expanded.
- Group/category rows use a subtle blue-tinted row background and accent so they are visually distinct from neutral leaf task rows.
- Task bars show completed and remaining portions proportionally.
- Leaf task bars can be dragged in Gantt: left edge adjusts Start, right edge adjusts Finish, and dragging the middle moves the whole date range.
- Group task bars are not directly date-editable because group dates are calculated from leaf tasks.
- Incomplete portion uses a lighter version of the status color; completed portion remains darker.
- Day and week date labels use `MM/DD`; month labels use `YYYY/MM`.
- Scale supports 2% to 100%.
- Today button scrolls the Gantt schedule grid to the current date.
- Fit button chooses an appropriate Gantt zoom and scale so the visible schedule grid fits the current viewport when possible.
- Baseline controls live in Gantt Settings.
- Show Baseline is off by default.
- Baseline renders as a thin slate-grey ghost bar below or behind the current task bar.
- Set Baseline copies current Start, Finish, and Duration to baseline fields for all tasks.
- The Gantt `Task#` column is compact, and its header label may be hidden to save width while retaining task IDs in rows.
- Collapse All and Expand All use a compact `-` / `+` icon segmented control in the Task Name header with tooltip and accessible labels.
- In Collapse All mode, expanding one group/category reveals only that group's descendant task subtree while other groups remain collapsed.
- Selected rows use a light yellow background.
- Horizontal and vertical scrollbars are shown only when task rows or schedule content exceed the visible Gantt viewport.
- Single-clicking any task field, including task name, selects/highlights only and must not open a summary/details popup.
- Double-click opens the editable task editor.
- Drag reorder supports moving tasks and groups, then recalculates `Task#`.
- Add Task inserts below the selected Gantt row when a row is selected.

### 9.2 Table View

Purpose: spreadsheet-dense full data inspection with controlled task editing through the shared task editor.

Required behavior:

- Column order prioritizes the same schedule flow as Gantt: compact unlabeled `Task#`, `Task Name`, `Status`, `Complete%`, `Duration`, `Start`, `Finish`, baseline columns when enabled, `Predecessors`, `Successors`, `Resources`, `Site/Tag`, `Product`, `Priority`, `Milestone`, `Comment/Notes`, `Constrain Type`, then unknown CSV columns.
- `Task Level` is not shown as a separate Table column; hierarchy is visible through task-name indentation and remains editable in the task editor.
- Users can drag table column headers to reorder visible columns during the session.
- Table header clicks do not sort; the header interaction is reserved for column reorder and resize.
- Shows optional Product and Site/Tag columns when source data contains those fields.
- Preserves and displays unknown CSV columns.
- Baseline columns are hidden by default and can be shown or hidden through Table Settings.
- Sticky headers and row striping support large plans.
- Group/category rows use the same subtle blue-tinted treatment as Gantt; leaf task rows keep neutral spreadsheet striping.
- Double-clicking a table record opens the same task editor used by Gantt.
- Task editor saves must reject invalid current or baseline date ranges.
- Status uses colored pill badges.
- Priority uses colored dot plus text when present.
- Milestone shows a diamond marker.
- Table remains a full-data view and must not inherit Gantt Collapse All group-only state.
- Drag reorder supports moving tasks and groups, then recalculates `Task#`.
- Add Task inserts below the selected table row when a row is selected.
- Single-clicking any task field, including task name, selects/highlights only and must not open a summary/details popup.
- Double-click opens the editable task editor.
- Cancelled tasks use grey strikethrough text.

### 9.3 Board View

Purpose: operational status review.

Required behavior:

- Shows compact status columns including blocked and cancelled.
- Cards are dense operational cards, not decorative marketing cards.
- Dragging cards between status columns updates task status and marks the project dirty.
- Single-clicking any task field, including task name, selects/highlights only and must not open a summary/details popup.
- Double-click opens the editable task editor.
- Cancelled tasks use grey strikethrough text.

### 9.4 Timeline View

Purpose: sequential schedule overview.

Required behavior:

- Shows non-cancelled tasks over time.
- Completed tasks use a distinct completed color such as green.
- Supports grouping by resources or task level where available.
- Uses the same schedule zoom controls as Gantt: Day, Week, Month, Quarter, Year, and Scale from 2% to 100%.
- Provides Fit and Today controls with the same behavior as Gantt, using the visible Timeline viewport.
- Uses the same internal scrollbar model as Gantt: left lane labels and right schedule content stay vertically synchronized, and horizontal/vertical scrollbars appear only inside the active Timeline viewport when content overflows.

### 9.5 Calendar View

Purpose: PM day/week/month planning and cutover execution review.

Required behavior:

- Defaults to a 4-month range.
- Defaults to End Date Only mode.
- Months and weekends use different background colors.
- Task start and finish dates use different markers.
- Cancelled tasks are hidden.
- Completed tasks use a distinct completed color.
- Single-clicking a calendar task chip selects/highlights only and must not open a summary/details popup.
- Double-clicking a calendar task chip opens the editable task editor.
- Dragging task start or finish markers updates the matching date after validation.
- Start date cannot be moved after finish date; finish date cannot be moved before start date.
- Date changes mark the project dirty and can be saved to CSV.

### 9.6 Dashboard View

Purpose: PM control-room summary for daily project review.

Required behavior:

- Shows a project health panel with weighted completion, planned pace, finish date, days remaining, and risk counts.
- Uses leaf tasks for completion, status, resource, and risk summaries so group rows do not double-count work.
- Shows compact KPI cards for total tasks, completed, in progress, blocked, due soon, overdue, and milestones.
- Shows a status mix bar, schedule risk queue, next-14-day finishing tasks, resource load, and priority exposure.
- Treats overdue and blocked unfinished leaf tasks as the highest-priority Dashboard information.
- Does not use misleading percentage labels for categorical charts such as priority mix.
- Must remain work-focused and compact.

## 10. Filtering And Search

Filters must support:

- Text search.
- Status.
- Resources.
- Priority when present.
- Milestone Only.
- Date range.
- Product.
- Site/Tag.

Milestone Only definition:

- Filters tasks whose `Milestone` value parses to true.
- It is independent of task duration unless the CSV also uses zero or one-day duration conventions.

View switching rule:

- Any open filter panel must close when the user switches views.

## 11. Baseline Requirements

Baseline is optional and off by default.

CSV fields:

- `Baseline Start`
- `Baseline Finish`
- `Baseline Duration`

Behavior:

- Baseline fields are parsed using the same date rules as Start and Finish.
- CSV files with existing baseline columns should display baseline visuals when Show Baseline is on.
- CSV files without baseline columns can use Set Baseline to create baseline values from current Start, Finish, and Duration.
- Set Baseline applies to all tasks, marks the project dirty, and ensures baseline columns are included in export.
- Editing current task dates must not automatically change baseline fields.
- For group rows, use baseline fields when present; otherwise compute baseline range from child leaf tasks.

## 12. Visual Design Requirements

Design direction: Enterprise Control Room.

Principles:

- Dense, calm, Microsoft Project-adjacent workspace.
- Deep navy top rail.
- White data surfaces.
- Graphite text.
- Cobalt primary actions.
- Restrained borders and shadows.
- Consistent 4-6px radii.
- Spreadsheet-like precision in Table and Gantt.
- Compact operational cards in Board and Dashboard.

Responsive requirements:

- Gantt, Timeline, and Calendar toolbars must remain usable when the browser width shrinks.
- Controls may wrap or horizontally scroll, but they must not clip important labels or become inaccessible.
- Fixed-format UI elements must keep stable dimensions and avoid text overlap.

### 12.1 Contextual Help

The app explains itself in place rather than through a separate help screen. Guidance must be attached to the control it describes, stay visually subordinate to real data, and never block a workflow.

Required behavior:

- The no-project state explains the minimum required CSV columns, how saving differs by browser (write-in-place versus download), that no autosave exists, the main editing interactions, and the view shortcuts.
- Task editor fields that behave non-obviously carry a one-line hint: `Level` (group versus leaf), `Status` (forces 0% or 100%), `Finish` (inclusive calendar days), `Resources` (drives Board, Timeline, and Dashboard grouping), `Predecessors` (may reschedule on save), `Successors` (export only), `Constrain Type` (reference only), and `Baseline Start`.
- The filter panel states that filtered views retain parent rows and that drag-to-reorder is unavailable while a filter is active.
- `Save` and `Save As` expose title text describing write-in-place versus download behavior.
- Hints use a muted tone so they read as guidance, not validation errors. Validation messages continue to use warning and error styling.

Layout rules:

- A field carrying a hint must not shift its input out of alignment with neighbouring fields in the same grid.
- Hint text must not introduce horizontal overflow in the task editor at any supported viewport width.

Full end-user documentation lives in `project-plan-viewer-user-guide.md` and is not embedded in the app.

## 13. Technical Requirements

- The app must remain a single HTML file with embedded CSS and JavaScript.
- Do not add external JavaScript dependencies.
- CSV is the only supported import/export data format.
- Use browser APIs for local file open/save where available, with fallback download behavior.
- Preserve unknown CSV columns.
- Keep all data manipulation client-side.
- No backend, database, authentication, or telemetry.
- Run JavaScript syntax checks before completing implementation changes.
- Run `git diff --check` before completing repository changes.

## 14. Template Generator Requirements

New Template must support:

- Project Plan.
- Cutover Plan.

Project Plan default fields:

`Task#`, `Complete%`, `Task Level`, `Task Name`, `Status`, `Duration`, `Start`, `Finish`, `Predecessors`, `Successors`, `Constrain Type`, `Resources`, `Milestone`, `Comment/Notes`

Cutover Plan default fields:

Project Plan fields plus `Site` and `Product`.

Sample data must include:

- Group task.
- Subgroup task.
- Leaf tasks.
- Milestone.
- Completed task.
- In-progress task.
- Blocked task.
- Not-started task.
- Resources.
- Notes/comments.
- Site and product values for Cutover Plan.

## 15. Acceptance Criteria

- Opening `Project Plan Template.csv` renders valid data in all six views.
- Opening `CutoverPlan_Template.csv` renders Site/Product in Table, details, and filters.
- Saving and reopening a CSV preserves known and unknown columns.
- Gantt Collapse All shows only group and subgroup rows; Expand All restores all rows.
- In Gantt Collapse All mode, expanding one group shows only that group's descendant task subtree and does not expand all other tasks.
- In Gantt and Table, Add Task inserts the new task immediately below the selected row and recalculates Task#.
- Gantt and Timeline Today scroll their schedule grids to today's date.
- Gantt and Table visually distinguish group/category rows from leaf task rows.
- Gantt baseline is hidden by default and appears only when Show Baseline is enabled.
- Set Baseline creates baseline columns when missing and keeps current dates separate from baseline dates.
- Calendar hides cancelled tasks and supports validated drag updates for start/finish markers.
- Table double-click opens the shared task editor, and task editor saves reject Start after Finish and Baseline Start after Baseline Finish.
- Table Settings can show or hide Baseline Start, Baseline Finish, and Baseline Duration columns.
- Opening or selecting another CSV confirms before discarding unsaved work.
- Refresh is disabled or warns when the current source is only a browser file-input snapshot.
- Gantt, Table, Board, and Calendar single-click selects/highlights only; double-click opens the editable task editor.
- Main view scrollbars auto-hide when content fits and reappear inside the active view's visible area when browser resize or rendered content creates overflow.
- Product and Site/Tag filters support multiple selected values.
- Any future product change updates this PDD.

## 16. Open Questions

- Should role modes be added for Project Manager versus Task Owner editing permissions?
- Should dependency validation show a dedicated issues panel?
- Should Calendar support coloring by resource, site, or product?
- Should baseline variance be summarized in Dashboard?
- Should drag reorder provide undo for large task moves?
- Should CSV template generation support blank templates in addition to guided sample templates?
