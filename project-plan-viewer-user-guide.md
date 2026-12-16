# Project Plan Viewer — User Guide

A browser-based project plan viewer and editor for CSV schedules. It opens a CSV file, shows the plan as a Gantt chart, table, board, timeline, calendar, and dashboard, lets you edit tasks and dates, and writes the plan back to CSV — with no server, install, or build step.

Open [`project-plan-viewer.html`](project-plan-viewer.html) in a browser to start.

---

## Contents

1. [Quick start](#1-quick-start)
2. [The screen at a glance](#2-the-screen-at-a-glance)
3. [Opening and saving files](#3-opening-and-saving-files)
4. [CSV format reference](#4-csv-format-reference)
5. [Building the task hierarchy](#5-building-the-task-hierarchy)
6. [The six views](#6-the-six-views)
7. [Editing tasks](#7-editing-tasks)
8. [Changing dates](#8-changing-dates)
9. [Search and filters](#9-search-and-filters)
10. [Baselines](#10-baselines)
11. [Templates](#11-templates)
12. [Keyboard shortcuts](#12-keyboard-shortcuts)
13. [Common workflows](#13-common-workflows)
14. [Known limitations](#14-known-limitations)
15. [Troubleshooting](#15-troubleshooting)

---

## 1. Quick start

1. **Open the app.** Double-click `project-plan-viewer.html`, or drag it into a browser window.
2. **Load a plan.** Either:
   - Click **Open** in the top-right and choose a `.csv` file, or
   - Click **New Template** and pick *Project Plan* or *Cutover Plan*, then **Create and Open**.
3. **Look around.** Switch views with the buttons in the toolbar: **Gantt · Table · Board · Timeline · Calendar · Dashboard**.
4. **Edit a task.** Double-click any row, bar, card, or calendar chip to open the task editor.
5. **Save.** Click **Save** (writes back to the opened file in Chromium browsers) or **Save As** to download a copy.

> The chart opens in Gantt view and is automatically zoomed to fit your whole project. The **Fit** button repeats that at any time.

---

## 2. The screen at a glance

### Top bar

| Control | What it does |
| --- | --- |
| **Open** | Pick a CSV project file. Prompts first if you have unsaved changes. |
| **New Template** | Generate a starter CSV (see [Templates](#11-templates)). |
| **Refresh** | Re-read the file from disk and discard in-memory edits. Enabled only when the file was opened with a real file handle or URL. |
| **Save** | Write the current plan back to the opened file. If the file was opened read-only (or via a plain file picker), this falls back to **Save As**. |
| **Save As** | Choose a new name/location, or download the CSV. |

The project name in the middle is the current file name without `.csv`.

### Toolbar

- **View buttons** — switch between the six views.
- **Search tasks** — live filter on task ID, name, resources, product, site/tag, and constraint type.
- **⚙ Filter ▾** — opens the filter panel; the badge shows how many filters are active.
- **View controls** — change per view (zoom, scale, grouping, baseline settings, month navigator).
- **+ Add Task** — creates a row, then opens it in the task editor.

### Status bar (bottom)

Shows **Tasks** (total rows), **Completed**, **Visible** (after filtering and collapsing), a **● Unsaved changes** marker, the current file name, and the app version.

---

## 3. Opening and saving files

### How file access works

Browsers cannot silently overwrite local files. This app uses the best method your browser supports:

| Browser | Open | Save |
| --- | --- | --- |
| Chrome / Edge (Chromium) | Native file picker; the app keeps a file handle, so **Save** writes directly to the same file | Native save picker; **Save** overwrites the original |
| Firefox / Safari | Hidden file input; the handle is not retained | A download is created after prompting for a name |

Two important consequences:

- **Edits made in the app auto-save only when a writable file handle exists.** With a Chromium handle, saving task edits, date drags, and % changes happens immediately. Otherwise you get a toast telling you to use **Save** / **Save As**.
- **Opening from `file://` cannot auto-discover neighbouring CSVs.** The start screen offers **Open CSV** instead. If you serve the folder over HTTP (e.g. VS Code *Live Server*), the app lists the `.csv` files it finds and you can click one.

### Unsaved changes

- The status bar shows **● Unsaved changes** whenever the in-memory plan differs from what was last read or saved.
- **Open**, **New Template → Create and Open**, and **Refresh** ask for confirmation before discarding changes.
- **There is no browser-close warning.** Save before closing the tab.

### Deep links

The app accepts two URL parameters:

```text
project-plan-viewer.html?csv=plans/website-launch.csv&view=gantt
```

- `csv` — relative path or absolute URL to load at startup. Relative paths resolve against the HTML file.
- `view` — one of `gantt`, `table`, `board`, `timeline`, `calendar`, `dashboard`.

### Multiple files in one session

The start screen (before a project is loaded) can list several CSVs when served over HTTP, and lets you switch between discovered files. The `ProjectPlan.chooseCsvFolder()` and `ProjectPlan.chooseCsvFiles()` helpers exist in the browser console but are not exposed as buttons.

---

## 4. CSV format reference

The first row is the header. Each later non-empty row is one task. Header names are matched flexibly — `Task#`, `Task ID`, `id`, and `task_id` all mean the same field.

### Columns

| Header (canonical) | Also accepted | Format | Notes |
| --- | --- | --- | --- |
| `Task#` | Task #, Task ID, id, task_id | Integer | Renumbered 1…n on load and after reorders; references are remapped |
| `Complete%` | % Done, Complete, completion, percent_complete | `64`, `64%` | Clamped 0–100; groups are calculated, not authored |
| `Task Level` | level, task_level | `1`–`5`, blank | `1`–`5` starts an outline group; blank makes the row a leaf under the nearest group |
| `Task Name` | name, Item, Task, Activity, Description | Text | |
| `Status` | Task Status, task_status | `not_started`, `in_progress`, `blocked`, `completed`, `on_hold`, `cancelled` | Synonyms accepted: `todo`, `open`, `ongoing`, `done`, `complete`, `hold`, `canceled`. Blank status is derived from % |
| `Duration` | duration, duration_days | Integer days | Calendar days, inclusive. `Finish = Start + Duration − 1` |
| `Start` | Start Date, start_date | `YYYY-MM-DD` | Also accepts `YYYY/MM/DD`, `YYYY.MM.DD`, `20-Jan-2026`, `20 Jan 2026` |
| `Finish` | End, End Date, Finish Date, end_date | Date | |
| `Baseline Start` | BaselineStart | Date | Optional; added automatically when you use **Set Baseline** |
| `Baseline Finish` | Baseline End, BaselineFinish | Date | Optional |
| `Baseline Duration` | Baseline Dur, BaselineDuration | Integer days | Optional |
| `Predecessors` | dependencies | `3`, `7,42,11` | Comma-separated task IDs |
| `Successors` | successors | `8,9` | Comma-separated; exported but not used for scheduling |
| `Constrain Type` | Constraint Type, constraint_type | Text | Stored and displayed only — see [limitations](#14-known-limitations) |
| `Resources` | Resource, Owner, Task Owner, Responsible, Assignee, Assigned To | `person1,person2` | Comma-separated; drives Board, Timeline and Dashboard grouping |
| `Priority` | Priority Level, Task Priority | `low`, `medium`, `high`, `critical` | `med`/`normal` → medium, `urgent`/`blocker` → critical |
| `Milestone` | Is Milestone, Milestone? | `true` / `false` | `yes` and `1` also count as true |
| `Comment/Notes` | Notes, Comment, Comments, comment_notes | Text | Shown in tooltips and in the editor |
| `Product` | Products, Product Name | `Product A,Product B` | Optional column; filters and editor field appear only when data exists |
| `Site/Tag` | Site, Tag, Tags, Site Tag, Site Tags | `Site 1,Site 2` | Optional column, same rule as Product |

### Rules that matter

- **List fields** (`Predecessors`, `Successors`, `Resources`, `Product`, `Site/Tag`) are comma-separated. Prefixes like `3FS` are **not** recognised — write plain IDs.
- **Quoting** follows normal CSV rules: wrap values containing commas, quotes, or newlines in `"…"` and double internal quotes. Quoted multi-line notes are supported.
- **Unknown columns are preserved.** Extra headers are kept in memory and written back on export, in their original order after the known columns. They appear as read-only columns at the right of the Table view.
- **`owner`** is a legacy column: if `Resources` is empty, `owner` is read as the resource list. It is not re-exported separately.
- **Blank task IDs** are generated internally (`row-N`) for display only and exported as blank.
- **A group row with no ID and no schedule data** becomes an auto-generated group (`group-N`), which also exports with a blank ID.

### Minimal working example

```csv
Task#,Complete%,Task Level,Task Name,Status,Duration,Start,Finish,Predecessors,Resources,Milestone
1,35%,1,Initiation,in_progress,14,2026-07-01,2026-07-14,,"PM Lead",false
2,100%,,Confirm project scope,completed,3,2026-07-01,2026-07-03,,"PM Lead",false
3,50%,,Draft delivery plan,in_progress,6,2026-07-04,2026-07-09,2,"Planner,PM Lead",false
4,0%,,Scope sign-off,not_started,1,2026-07-10,2026-07-10,3,Sponsor,true
```

---

## 5. Building the task hierarchy

The outline is driven by **row order plus Task Level**, exactly like Microsoft Project.

- A row with **Task Level 1–5** opens a group at that depth. It becomes the parent of the rows beneath it until a row with the same or shallower level appears.
- A row with a **blank Task Level** is a leaf task under the most recent group.
- **A group must have children.** A row with a level but no rows under it is treated as an editable leaf task — this keeps "every row has a level" exports from turning into empty summaries.
- **Dotted IDs** (`1`, `1.1`, `1.1.2`) are also supported: the ID itself defines the parent, and `Task Level` is ignored.

### Roll-ups

- **Group Complete%** is calculated from leaf descendants, weighted by duration. You cannot type it directly.
- **Group Start/Finish** in charts come from the span of their children. The authored Start/Finish values are still written back to the CSV unchanged.
- **Group dates and duration are read-only** in the editor.

### Renumbering

`Task#` is always kept equal to row position (`1…n`). On load and after any reorder, the app renumbers rows and rewrites `Predecessors`/`Successors` to match. If loading changed any IDs, you get an info toast and the project is marked unsaved — save to keep the new numbering.

---

## 6. The six views

### Gantt

The default working view: a task list on the left, a time-scaled bar chart on the right.

**Left pane:** `Task#`, Task Name, Dur, Start, Finish, Pred, Resources, %. Column widths are adjustable by dragging the divider in each header.

**Right pane:** status-coloured bars, progress fill, milestone diamonds, a today line, and grey step-connector lines with arrowheads for each predecessor→successor link (drawn when both rows are visible).

| Control | Use |
| --- | --- |
| **Zoom** (Day / Week / Month / Quarter / Year) | Choose the time unit of the axis |
| **Scale** slider (2%–100%) | Stretch or compress the axis within the zoom tier |
| **Fit** | Pick the finest zoom tier that shows the whole plan on screen |
| **Today** | Scroll so today is centred; warns if today is outside the plan's date range |
| **− / +** in the Task Name header | Collapse all / expand all outline groups |
| **▼ / ▶** next to group names | Collapse or expand one group |
| **Gantt Settings ▾** | *Show Baseline* and *Set Baseline* |
| **Splitter** between panes | Drag, or focus it and press ← / →, to resize the task list. The width is remembered between sessions |

#### Row interactions

- Single click — highlight the row (keeps the chart in sync).
- Double click — open the task editor.
- Drag a row up/down to reorder; drop on the upper or lower edge to place before/after, or on the middle of a group row to move the task *inside* that group. Reordering requires that no filters are active.

### Table

A spreadsheet-style read of every task. All rows are always listed, including children of collapsed groups.

- **Drag a column header** to reorder columns.
- **Drag the handle at a column edge** to resize.
- **Click a Complete% cell** to edit it inline (leaf tasks only; `Enter` commits, `Esc` cancels). Group % is read-only.
- **Drag a row** to reorder, same rules as the Gantt.
- **Double-click a row** to open the task editor.
- **Table Settings ▾ → Show Baseline Columns** adds the three baseline columns.
- Optional `Product` / `Site/Tag` columns and any unknown CSV columns appear automatically when they exist.

> General field editing is done in the **task editor**, not by typing directly into table cells.

### Board

Kanban columns for every status: Not Started, In Progress, Blocked, Completed, On Hold, Cancelled. Only leaf tasks appear.

- **Drag a card** between columns to change status.
- **Resource pills** at the top filter the board to one person (`All Resources` clears it).

Status changes set % Complete automatically: *Not Started* → 0%, *Completed* → 100%, other statuses keep an existing % or seed 50%.

### Timeline

A compact per-group schedule. Each resource (or each task level) gets a horizontal lane with one bar per task; milestones show as diamonds. Cancelled tasks are hidden.

| Control | Use |
| --- | --- |
| **Zoom / Scale / Fit / Today** | Same behaviour as in the Gantt |
| **Group** | Resources or Level (outline depth) |

### Calendar

A month grid with start/finish markers.

- **Summary cards:** Scheduled (tasks overlapping the visible range), Starts, Finishes, Overdue.
- **Months:** show 1, 2, 3, 4, or 6 months side by side.
- **End Date Only** (on by default) shows each task only on its finish date. Turn it off to show a task on every day it is active.
- **‹ / Today / ›** navigate months. Without navigation, the calendar opens on the project start month.
- **Markers:** ▶ starts here, ◆ finishes here, ● starts and finishes the same day (milestones, one-day tasks).
- **Drag a chip to another day** to reschedule. The app asks you to confirm and shows the resulting dates and duration; predecessors are respected (see below).
- Days show up to 2–5 chips depending on zoom, then `+N more`.

### Dashboard

Portfolio-level health, calculated from **leaf tasks** only (cancelled tasks excluded from most figures).

- **Project Health** — *On Track*, *Watch*, *At Risk*, or *No Data*, based on overdue/blocked work and weighted completion versus elapsed schedule:
  - **At Risk** — any overdue task, any blocked task, or completion more than 15 points behind the planned pace.
  - **Watch** — work due within 7 days, or completion 5–15 points behind pace.
- **Actual complete vs planned pace** — duration-weighted completion against the percentage of the schedule that has elapsed.
- **Finish / Days Left / Risk Items** — project end date, days remaining, overdue and blocked counts.
- **Status Mix** — stacked bar and legend by status.
- **KPI cards** — Total Tasks, Completed, In Progress, Blocked, Due 7 Days, Overdue, Milestones.
- **Schedule Risk Queue** — overdue and blocked tasks, overdue first.
- **Next 14 Days** — tasks finishing within two weeks.
- **Resource Load** — top 10 resources by blocked, overdue, then task count, each with average completion.
- **Priority Exposure** — active task counts by priority.

---

## 7. Editing tasks

Double-click a task anywhere (Gantt row/bar, Table row, Board card, Calendar chip, Timeline bar) to open the editor panel.

### Fields

| Section | Fields | Notes |
| --- | --- | --- |
| Header | Task Name, Level, Status, % Complete, Priority | Level is the outline depth (blank for leaf tasks) |
| Schedule | Start, Finish, Duration, Milestone | Read-only for groups; auto-linked for leaves |
| Ownership | Resources, Site/Tag\*, Product\* | \*only when the column is present in the project |
| Dependencies | Predecessors, Successors, Constrain Type | IDs are comma-separated; existing links appear as tags |
| Notes | Comment/Notes | Free text |
| Baseline | Baseline Start / Finish / Duration | Collapsed by default |

### Automatic behaviours

- **Status ↔ % sync.** Setting *Completed* forces 100%; *Not Started* forces 0%. Dragging % to 100 marks the task complete; dragging % above 0 off *Not Started* promotes it to *In Progress*. *Cancelled* is left alone.
- **Schedule sync.** Change Start + Duration → Finish is recalculated. Change Start + Finish → Duration is recalculated. Change Duration with a Start → Finish moves.
- **Predecessor protection.** If a task's start is earlier than the day after its latest predecessor's finish, the start (and end) slide forward. A toast tells you the date was adjusted. This is the only scheduling rule the app enforces.
- **Date validation.** Start after Finish, or baseline start after baseline finish, is rejected with a warning toast and the save is blocked.

### Buttons

- **Save Changes** — validate, apply, and (in Chromium with a writable file) write the CSV.
- **Cancel** — discard the panel's changes.
- **Delete Task** — deletes the task *and all its children*, after a confirmation showing the count. References to deleted IDs are stripped from other tasks' Predecessors/Successors.

### Adding tasks

**+ Add Task** inserts a new row after the selected row (Gantt and Table only; otherwise at the end), renumbers, and opens the editor with:

- Status *Not Started*, 0%, priority *Medium*, duration 0.
- If you add from Board, Timeline, Calendar, or Dashboard, the app switches to Table view.

New tasks land directly after the selected row. To turn one into a group, set its **Level** and then add tasks beneath it — a row with a level but no children stays an editable leaf task.

---

## 8. Changing dates

Three ways to reschedule work:

1. **Task editor** — type Start/Finish/Duration, or drag the % slider.
2. **Gantt bar dragging**
   - Drag the middle of a bar → moves the whole task.
   - Drag the left or right edge handle → changes start or finish only.
   - Works on leaf tasks only (not groups, milestones, or cancelled tasks).
3. **Calendar chip dragging** — drag a ▶ chip to change the start, a ◆ chip to change the finish, or a ● chip to move a one-day task. Calendar moves always ask for confirmation and show the resulting range.

Every drag respects predecessors: a start that would come before a predecessor's finish snaps forward, and the confirmation/toast reports it. Duration is recalculated as **inclusive calendar days** — weekends and holidays are counted as working time.

---

## 9. Search and filters

### Search

The search box matches, case-insensitively, across task ID, task name, resources, product, site/tag, and constraint type. It does not search notes.

### Filter panel

Click **⚙ Filter ▾**:

| Filter | Behaviour |
| --- | --- |
| **Status** | Multi-select |
| **Resources** | Multi-select; matches any listed resource |
| **Product** | Shown only when the project has product data |
| **Site/Tag** | Shown only when the project has site/tag data |
| **Priority** | Multi-select |
| **Date Range (From/To)** | Keeps tasks whose dates overlap the range |
| **Milestone only** | Only milestone tasks |
| **Clear all filters** | Resets everything, including the search box |

Filtered views keep the **ancestors** of matching tasks so groups stay meaningful. Collapsing a group affects **Gantt only** — Table, Board, Timeline, Calendar, and Dashboard always show all matching tasks.

The badge shows the number of active filters. **While any filter is active, drag-to-reorder is disabled** — clear filters first.

---

## 10. Baselines

A baseline is a frozen copy of the plan you can compare against.

1. Open **Gantt Settings ▾**.
2. Click **Set Baseline**. This copies every task's current start, finish, and duration into the three `Baseline …` columns. If a baseline already exists you are asked before it is overwritten.
3. Tick **Show Baseline** to draw thin baseline bars beneath the live bars and to include baseline dates in the chart's date range.
4. In Table view, **Table Settings ▾ → Show Baseline Columns** displays the baseline fields; you can also edit them per task in the editor's Baseline section.

Baseline columns are added to the CSV automatically when you export with baseline data present.

---

## 11. Templates

**New Template** opens a generator with two starting points:

| Template | Best for | Extra columns |
| --- | --- | --- |
| **Project Plan** | General phases, tasks, owners, milestones, dependencies | — |
| **Cutover Plan** | Site/product cutover with checkpoints and runbook notes | `Site`, `Product` |

For each you get field guidance, a live preview of the first lines, and two actions:

- **Create and Open** — load the sample rows into the app as an unsaved project.
- **Download Only** — save the CSV without touching the current project.

Matching starter files in this folder: `Project Plan Template.csv`, `CutoverPlan_Template.csv`.

---

## 12. Keyboard shortcuts

| Key | Action |
| --- | --- |
| `G` | Gantt view |
| `T` | Table view |
| `B` | Board view |
| `L` | Timeline view |
| `C` | Calendar view |
| `D` | Dashboard view |
| `Ctrl/Cmd + S` | Save |
| `Ctrl/Cmd + O` | Open |
| `Ctrl/Cmd + F` | Focus the search box |
| `Esc` | Close the task editor, filter panel, or template dialog |
| `←` / `→` (splitter focused) | Narrow / widen the Gantt task list by 16 px |
| `Enter` / `Esc` (inline % edit) | Commit / cancel the percentage |

Letter shortcuts are ignored while you are typing in an input, textarea, or select. `Ctrl+S`, `Ctrl+O`, and `Ctrl+F` are intercepted, so the browser's own save/open/find dialogs do not appear.

---

## 13. Common workflows

### Start a new project from scratch

1. **New Template** → *Project Plan* → **Create and Open**.
2. Rename the rows and adjust dates in the task editor (double-click each row).
3. Use Task Level to turn phase rows into groups; leave tasks blank.
4. Add dependencies in **Predecessors** — the start date will snap forward if it conflicts.
5. Click **Set Baseline** once the plan is agreed.
6. **Save As** → name it e.g. `website-launch.csv`.

### Load an existing Microsoft Project CSV

1. **Open** the CSV. The app matches common header variants (`Task ID`, `% Done`, `Predecessors`, `Finish Date`, …).
2. Read the toast: if Task# was renumbered, dependencies were remapped — **save** to keep that.
3. Fix any rows where Start is after Finish (rejected with a warning when you edit them).
4. Extra columns from your export are preserved and shown at the right of Table view.

### Update progress as a task owner

1. Open **Board** and drag your tasks across statuses, or
2. Open **Table** and click a % cell to type a number, or
3. Double-click a task and set **Status**, **% Complete**, and **Notes**.

Editor saves, inline % edits, and date drags write to the open file immediately when the browser granted a writable file handle. **Board status drags and added tasks do not** — they mark the project unsaved, so finish with **Save**.

### Report status

1. Open **Dashboard** for health, overdue/blocked queues, and per-resource load.
2. Open **Calendar** with 1–3 months and **End Date Only** on to show what finishes this period.
3. **Save As** a dated copy for the record.

### Reschedule a slipping task

1. In Gantt, drag the task bar to the right, or drag its left edge to shorten it.
2. Confirm the new dates in the toast (or calendar confirmation).
3. Check successors — dependencies are not re-flowed automatically; move downstream tasks yourself.

---

## 14. Known limitations

These are deliberate gaps in the current build; plan around them.

- **No role toggle.** The internal state has a role field, but the Project Manager / Task Owner switch is not exposed in the UI. Anyone with the file can edit everything.
- **No project autosave or draft recovery.** Only the Gantt splitter width is stored in `localStorage`. There is no `beforeunload` warning, so unsaved work is lost if you close the tab.
- **Editing is via the task editor.** Table cells other than Complete% are not directly typeable; there are no indent/outdent or duplicate commands. Change hierarchy by editing **Task Level** or by dragging a row into a group.
- **Some actions do not auto-write the CSV.** If you rely on auto-save, remember that **+ Add Task**, Board status drags, and **Delete Task** only mark the project dirty. Every action reports its state in a toast; when in doubt, press **Save**.
- **Limited dependency validation.** Missing predecessor IDs and circular dependencies are not flagged. Only the "starts before predecessor finishes" case is corrected automatically.
- **`Constrain Type` is stored only.** Values are normalised (`As Soon As Possible`, `No Earlier Than`, …) and written back, but no constraint logic is applied beyond predecessor finish dates.
- **No sorting UI.** Rows always follow file order; reorder with drag-and-drop, and clear filters first.
- **Calendar days only.** Durations and the pace calculation count every calendar day — no working-day calendars, holidays, or non-working time.
- **Successors are exported but not used** to schedule anything.
- **Group dates are derived in charts.** Editing a group's Start/Finish is not possible; change the children instead.
- **Column widths and ordering are not persisted.** Gantt pane width is; table column order, resets on reload.
- **Best file experience is Chromium.** Other browsers download on save instead of writing in place, and cannot refresh from disk.
- **Notes are not searchable**, and no view exports to PDF, XLSX, or image formats.
- **Large plans are rendered eagerly.** Very large CSVs (thousands of rows) will feel slow because every view draws all filtered rows.

---

## 15. Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| "Use Open CSV to choose a project file." | The page was opened from `file://`, so directory listing is unavailable. Click **Open** — or serve the folder over HTTP to get the file list. |
| **Save** downloads a file instead of overwriting | Your browser does not support file handles, or the file was opened via a plain picker. Use Chromium and open with the native picker, or keep using **Save As**. |
| "CSV parse failed at row N." | An unclosed quote or malformed row near row N. Check quoting in a text editor. |
| "Start date cannot be after finish date." | The editor or a drag produced an inverted range; the save is blocked until corrected. |
| A dependency arrow is missing | Either the predecessor ID does not exist, or one of the two rows is hidden by a filter or collapsed group. |
| Drag-to-reorder does nothing | Filters or a search term are active. Clear them with **Clear all filters**. |
| "Start adjusted to … based on predecessor finish dates." | Expected behaviour: the task was scheduled before its predecessor could finish. |
| "Today is outside the current Gantt date range." | The plan's dates do not include today. Use **Fit**, or change zoom. |
| Group % will not change | Group completion is calculated from its leaf tasks; edit the children's % instead. |
| Changes disappeared after closing the tab | No project autosave and no close warning — save before leaving. |

---

*Version covered: 20261214i. For implementation notes and design decisions, see [`docs/`](docs/).*
