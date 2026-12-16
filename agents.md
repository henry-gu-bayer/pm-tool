# Agent Instructions

Guidance for AI coding agents working in this repository. Read this file fully before making changes.

## Project Overview

This repository contains **Project Plan Viewer**, a local, single-file, browser-based CSV project management tool for project managers, cutover managers, and workstream leads. It opens and edits local CSV project plans and presents the same data through six PM-oriented views: Gantt, Table, Board, Timeline, Calendar, and Dashboard. It also supports CSV import/export, template generation, baseline, critical path, filters, task details, and local file save workflows.

There is **no build system, no package manifest, no test suite, and no CI**. The entire application is one HTML file with embedded CSS and vanilla JavaScript.

## Repository Layout

- `project-plan-viewer.html` — the entire product (~9,900 lines). The only executable code in the repo.
- `docs/PROJECT_PLAN_VIEWER_PDD.md` — product design document; **the product source of truth**.
- `docs/AI_AGENT_BUILD_PROMPT.md` — AI agent build prompt for recreating the tool from scratch.
- `Project Plan Template.csv` — sample project plan data (matches the in-app Project Plan template).
- `CutoverPlan_Template.csv` — sample cutover plan data (adds `Site` and `Product` columns).
- `LICENSE` — MIT License text for the project.
- `CONTRIBUTING.md` — contribution workflow, verification, and PR expectations.
- `SECURITY.md` — local-only security policy and data-handling expectations.
- `README.md` — public project overview and setup guide.
- `.gitignore` — ignores `.DS_Store` only.
- Remote: `https://github.com/henry-gu/pm-tool`

## Source Of Truth And Documentation Sync

- Read `docs/PROJECT_PLAN_VIEWER_PDD.md` before changing product behavior.
- Any product capability, workflow, CSV schema, data mapping, view behavior, or visible UI change **must update `docs/PROJECT_PLAN_VIEWER_PDD.md` in the same change set**.
- If a change affects the instructions another AI agent would need to rebuild the same tool, update `docs/AI_AGENT_BUILD_PROMPT.md` as well.

## Technology Stack And Runtime Architecture

- Single self-contained HTML file: embedded `<style>` block, static HTML shell, and one `<script type="module">` block.
- Vanilla JavaScript (ES modules, browser-native). **No external JavaScript dependencies, no frameworks, no bundler, no transpiler.**
- Browser APIs only; all data manipulation is client-side. File open/save uses the File System Access API (`window.showOpenFilePicker`, file handles) where available, with download-based fallback behavior.
- Startup supports URL parameters: `?csv=<path-or-url>` to load a CSV and `?view=<view-name>` to select the initial view.
- No backend, database, authentication, telemetry, or cloud sync.

### Code Organization Within `project-plan-viewer.html`

The single file is internally divided as follows:

- Lines ~12–3337: embedded CSS (`<style>`), organized with `/* ── Section ── */` banner comments per view/component.
- HTML shell: top rail controls (Open CSV, New Template, Refresh, Save, Save As, view tabs, Search, Filter, Add Task), main content area, and a footer status bar containing the version string (line ~3407, `Version: YYYYMMDD`).
- Lines ~3413–9931: one `<script type="module">` block, organized top-down:
  - **Schema constants** — `PROJECT_COLUMNS` defines each known CSV column with its internal field name, label, and tolerated header aliases; companion sets (`BASELINE_COLUMNS`, `OPTIONAL_COLUMNS`, `LIST_COLUMNS`, `INTEGER_COLUMNS`, `DATE_COLUMNS`, `STATUS_OPTIONS`, etc.) drive parsing and serialization. `TABLE_COLUMNS` / `GANTT_COLUMNS` define view column layouts.
  - **State** — a single module-level `state` object (line ~3488) holding project data (tasks, columns, file handle, dirty flag) and UI state (`state.ui.currentView`, filters, selection).
  - **CSV parsing/serialization** — `parseCSV`, `parseCSVRows`, `createTaskFromRow`, `serialiseCSV`, `getExportColumns`; tolerant header alias matching while preserving original and unknown columns.
  - **Task model helpers** — `buildTree`, hierarchy/group logic (`Task Level` 1–5 = group, blank = leaf), status/percent derivation, group completion roll-up (duration-weighted over leaf tasks only).
  - **View renderers** — `renderGantt`, `renderTable`, `renderBoard`, `renderTimeline`, `renderCalendar`, `renderDashboard`, dispatched from a central render function keyed by `state.ui.currentView`; `switchView` changes views.
  - **Template generator** — `getTemplateDefinition`, `generateTemplateCSV` for Project Plan and Cutover Plan templates.
  - **Interaction handlers** — drag reorder (recalculates `Task#`), board card drag (updates status), calendar date drag (validated start/finish changes), inline table editing, task detail popup.

### CSV Schema Essentials

Core columns: `Task#`, `Complete%`, `Task Level`, `Task Name`, `Status`, `Duration`, `Start`, `Finish`, `Baseline Start`, `Baseline Finish`, `Baseline Duration`, `Predecessors`, `Successors`, `Constrain Type`, `Resources`, `Milestone`, `Comment/Notes`, `Site`/`Site/Tag`/`Tag`, `Product`. Header matching tolerates known aliases. **Unknown columns must be preserved on import/export and shown in Table view.** Full schema rules (hierarchy, group completion, cancelled-task display) are specified in the PDD §7.

## Implementation Constraints

- Keep the application as a single self-contained HTML file.
- Use embedded HTML, CSS, and vanilla JavaScript.
- Do not add external JavaScript dependencies.
- Do not reintroduce Excel/XLSX support; the app supports CSV only.
- Preserve unknown CSV columns on import/export.
- Do not add a backend, build system, database, authentication, telemetry, or cloud sync unless explicitly requested.
- Keep the Enterprise Control Room visual direction: dense, calm, PM-oriented, and spreadsheet-precise (deep navy top rail, white data surfaces, graphite text, cobalt primary actions, restrained borders/shadows, 4–6px radii).

## Build And Run

There is no build step. To run the app, open `project-plan-viewer.html` in a browser (Chrome/Edge recommended for full File System Access API support). Optionally serve the directory (e.g. `python3 -m http.server`) to use `?csv=` startup loading against local sample files.

## Version Rule

Every time `project-plan-viewer.html` is changed, update the footer version in `YYYYMMDD` format (the `status-version` span near line 3407). Documentation-only changes do not require changing the footer version.

## License And Open Source Model

- This project uses the MIT License. Preserve `LICENSE` when copying or redistributing source.
- New source files should be compatible with MIT licensing.
- Public documentation should point to `LICENSE`, `CONTRIBUTING.md`, and `SECURITY.md` where relevant.
- Keep sample CSV data sanitized and non-sensitive.

## Code Style Guidelines

- Follow the existing style inside the HTML file: 2-space indentation in JavaScript, `const`/`let`, descriptive camelCase function names, banner comments for CSS sections.
- Keep rendering code as plain DOM construction (no template literals frameworks, no innerHTML-based rendering where the surrounding code builds nodes).
- Match the surrounding file's comment density and naming; do not introduce new tooling, linters, or formatters.
- Git commit messages are short imperative summaries (e.g. `Add CSV template generator`, `Refine Gantt outline controls`).

## Testing And Verification

There is no automated test suite. Before finishing code changes:

1. Run a JavaScript syntax check by extracting the module script from `project-plan-viewer.html`:

   ```sh
   sed -n '/<script type="module">/,/<\/script>/p' project-plan-viewer.html | sed '1d;$d' > /tmp/ppv-script.mjs && node --check /tmp/ppv-script.mjs
   ```

2. Run `git diff --check`.
3. Smoke test the affected views in a browser when behavior or layout changes. A valid smoke test is opening `Project Plan Template.csv` or `CutoverPlan_Template.csv` and checking the views touched.
4. Confirm CSV import/export still preserves known and unknown columns when data behavior changes (save and reopen a CSV, then compare).

The PDD §15 lists acceptance criteria for the main workflows (all six views render, collapse/expand in Gantt, baseline off by default, critical path skips group rows, calendar hides cancelled tasks, etc.) — use it as the manual test checklist for product changes.

## Security Considerations

- The app runs entirely client-side; there is no server, telemetry, or network call other than optional user-initiated `?csv=` URL loading. Do not add any.
- File access is user-initiated via browser pickers; honor the existing permission/fallback paths rather than requesting broader access.
- Sample CSVs are sanitized fixtures — keep real names, notes, and production data out of them.
