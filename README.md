# Project Plan Viewer

Project Plan Viewer is a local, single-file, browser-based project planning tool for project managers, cutover managers, and workstream leads. It opens CSV project plans, preserves source columns, and presents the same project data through Gantt, Table, Board, Timeline, Calendar, and Dashboard views.

The app is designed for practical PM review work without Microsoft Project, a backend service, a database, or a build system.

## Highlights

- Single HTML application: `project-plan-viewer.html`
- CSV-only import/export
- Local browser execution with no required server
- Gantt, Table, Board, Timeline, Calendar, and Dashboard views
- Project plan and cutover plan template generation
- Task hierarchy through `Task Level`
- Duration-weighted group completion rollups over leaf tasks only
- Baseline support with optional Show Baseline and Set Baseline workflows
- Task editing, task reorder, date drag, calendar drag, and CSV save flows
- Product and Site/Tag filtering for cutover-style plans
- Unknown CSV column preservation on import/export
- Enterprise control-room visual style for dense PM workflows

## Repository Layout

```text
project-plan-viewer.html          Main single-file app
Project Plan Template.csv         Sample project plan CSV
CutoverPlan_Template.csv          Sample cutover plan CSV
README.md                         Project overview
LICENSE                           MIT License
CONTRIBUTING.md                   Contribution guidelines
SECURITY.md                       Security policy
agents.md                         Instructions for AI coding agents
project-plan-viewer-user-guide.md End-user guide
contextual-help.test.mjs          Checks for the in-app help text
gantt-pane-splitter.test.mjs      Checks for Gantt pane width helpers
logic-fixes.test.mjs              Checks for parsing and rollup behavior
docs/
  PROJECT_PLAN_VIEWER_PDD.md      Product design document and source of truth
  AI_AGENT_BUILD_PROMPT.md        Prompt for AI agents to rebuild the tool
```

## Run Locally

Open `project-plan-viewer.html` directly in a modern browser.

Chrome or Edge is recommended because the File System Access API gives the best local open/save experience.

For URL-based sample loading, serve the project folder:

```sh
python3 -m http.server 8765
```

Then open:

```text
http://127.0.0.1:8765/project-plan-viewer.html?csv=Project%20Plan%20Template.csv
```

Optional URL parameters:

- `csv`: CSV file path or URL to load on startup
- `view`: initial view, such as `gantt`, `table`, `board`, `timeline`, `calendar`, or `dashboard`

Example:

```text
http://127.0.0.1:8765/project-plan-viewer.html?csv=CutoverPlan_Template.csv&view=dashboard
```

## CSV Schema

The app maps known CSV headers to internal task fields while preserving unknown columns.

Common supported fields:

| CSV Field | Purpose |
| --- | --- |
| `Task#` | Task identifier and display order |
| `Complete%` | Percent complete |
| `Task Level` | Group hierarchy level, where blank means leaf task |
| `Task Name` | Task title |
| `Status` | Task status |
| `Duration` | Duration in days |
| `Start` | Current start date |
| `Finish` | Current finish date |
| `Baseline Start` | Baseline start date |
| `Baseline Finish` | Baseline finish date |
| `Baseline Duration` | Baseline duration |
| `Predecessors` | Dependency task IDs |
| `Successors` | Successor task IDs |
| `Constrain Type` | Scheduling constraint |
| `Resources` | Responsible people |
| `Priority` | Priority level |
| `Milestone` | Milestone flag |
| `Comment/Notes` | Task notes |
| `Site`, `Site/Tag`, `Tag` | Site or tag grouping |
| `Product` | Product grouping |

Unknown columns are preserved in CSV export and shown in Table view.

## Views

- **Gantt**: project schedule, hierarchy, task bars, milestones, baseline, collapse/expand, date drag, and zoom controls.
- **Table**: spreadsheet-like full data view with reorderable columns and task editing through the task editor.
- **Board**: task status board with blocked, not started, in progress, completed, on hold, and cancelled states.
- **Timeline**: compact time-based view with zoom, fit, and horizontal/vertical scrolling behavior aligned with Gantt.
- **Calendar**: month-based schedule view with start/finish markers and date drag validation.
- **Dashboard**: PM control-room summary with project health, status mix, KPIs, schedule risk queue, upcoming work, resource load, and priority exposure.

## Editing And Save Behavior

- Double-click a task in supported views to open the task editor.
- Drag tasks in Gantt or Table to reorder them and recalculate `Task#`.
- Drag task dates in Gantt or Calendar to update start/finish dates after validation.
- Task start dates are corrected against predecessor finish dates where applicable.
- Save writes back to the current CSV when the browser provides a writable file handle.
- Save As exports the current project as CSV.
- If the browser cannot write directly to the original file, the project remains dirty until the user saves or exports.

## Development

There is no build step and no package manifest. Keep the app as a single self-contained HTML file with embedded CSS and vanilla JavaScript.

Before finishing code changes, run:

```sh
sed -n '/<script type="module">/,/<\/script>/p' project-plan-viewer.html | sed '1d;$d' > /tmp/ppv-script.mjs
node --check /tmp/ppv-script.mjs
git diff --check
```

For layout or behavior changes, smoke test the affected views in a browser using the sample CSV files.

Documentation rule:

- Product behavior changes must update `docs/PROJECT_PLAN_VIEWER_PDD.md`.
- Changes that affect rebuild instructions must update `docs/AI_AGENT_BUILD_PROMPT.md`.
- Every change to `project-plan-viewer.html` must update the footer version in `YYYYMMDD` format.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution workflow, local verification commands, documentation requirements, and pull request expectations.

## Recommended Open Source Model

Recommended model: **permissive single-maintainer open source with the MIT License**.

Why MIT fits this project:

- The tool is a small, client-side utility with no backend or proprietary service dependency.
- Enterprise users can adopt, fork, and customize it with minimal legal friction.
- Contributors can submit improvements without requiring a heavy governance process.
- The license is simple and familiar for browser-based utilities.

Suggested operating model:

- Use `MIT` for application source code.
- Keep sample CSV data sanitized and non-sensitive.
- Accept issues and pull requests through GitHub.
- Require product behavior changes to update the PDD.
- Use short date-based product versions in the app footer, matching the existing `YYYYMMDD` convention.

Alternative: choose `Apache-2.0` if you want an explicit patent grant. For this project, MIT is simpler and likely sufficient unless patent concerns become important.

Open source support files:

- `LICENSE` contains the MIT License text.
- `CONTRIBUTING.md` contains local test and documentation requirements.
- `SECURITY.md` explains local-only data handling and reporting expectations.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).

## Privacy And Security

The app runs locally in the browser. It does not require a backend, database, authentication, telemetry, or cloud sync.

CSV files may contain sensitive project data. Keep real names, customer data, infrastructure details, credentials, and production notes out of sample files committed to the repository.

See [SECURITY.md](SECURITY.md) for the security policy.

## Project Documentation

Use `docs/PROJECT_PLAN_VIEWER_PDD.md` as the product source of truth. Use `docs/AI_AGENT_BUILD_PROMPT.md` when another AI agent needs to rebuild or extend the same tool.
