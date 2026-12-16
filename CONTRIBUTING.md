# Contributing

Thanks for helping improve Project Plan Viewer.

This project is intentionally small and local-first. Keep changes aligned with the existing single-file application model unless a maintainer explicitly accepts a larger architecture change.

## Development Model

- Main app file: `project-plan-viewer.html`
- Product source of truth: `docs/PROJECT_PLAN_VIEWER_PDD.md`
- AI rebuild prompt: `docs/AI_AGENT_BUILD_PROMPT.md`
- Sample data: `Project Plan Template.csv` and `CutoverPlan_Template.csv`

There is no build system, package manifest, or CI. A few dependency-free Node scripts under `*.test.mjs` cover parsing, rollups, Gantt pane sizing, and the in-app help text.

## Before Making Changes

Read:

- `README.md`
- `docs/PROJECT_PLAN_VIEWER_PDD.md`
- `agents.md`

For product behavior changes, confirm the expected behavior in the PDD before editing code.

## Change Rules

- Keep the app as a single self-contained HTML file.
- Use embedded HTML, CSS, and vanilla JavaScript.
- Do not add external JavaScript dependencies, a backend, telemetry, authentication, or cloud sync unless explicitly approved.
- Preserve unknown CSV columns on import/export.
- Do not reintroduce Excel/XLSX support; this project supports CSV only.
- Keep sample CSV files sanitized.
- Keep the Enterprise Control Room visual direction: dense, calm, and PM-oriented.

Documentation requirements:

- Product capability, workflow, CSV schema, data mapping, view behavior, or visible UI changes must update `docs/PROJECT_PLAN_VIEWER_PDD.md`.
- Changes that affect rebuild instructions must update `docs/AI_AGENT_BUILD_PROMPT.md`.
- Every change to `project-plan-viewer.html` must update the footer version in `YYYYMMDD` format.

## Local Verification

Before submitting code changes, run:

```sh
sed -n '/<script type="module">/,/<\/script>/p' project-plan-viewer.html | sed '1d;$d' > /tmp/ppv-script.mjs
node --check /tmp/ppv-script.mjs
git diff --check
node contextual-help.test.mjs
node gantt-pane-splitter.test.mjs
node logic-fixes.test.mjs
```

For UI or behavior changes, also smoke test the affected views in a browser with at least one sample CSV:

```sh
python3 -m http.server 8765
```

Then open:

```text
http://127.0.0.1:8765/project-plan-viewer.html?csv=Project%20Plan%20Template.csv
```

## Pull Request Guidelines

Keep pull requests focused. A good PR includes:

- Clear summary of the user-facing change
- Files changed
- Manual verification performed
- Screenshots for visual changes
- Notes about CSV compatibility when relevant

## License

By contributing, you agree that your contributions are licensed under the MIT License.
