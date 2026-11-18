# slate_banner_dashboard — map for Claude sessions

Read on every turn of every session in this repo: keep it under 4 KB. Point to sources
(file and doc paths); never restate what a file already says. Check it with
`python3 ~/.claude/roles/flowctl.py repo-doc check .`

## Purpose
Ellucian Experience extension (React card + pages) showing the Slate↔Banner integration
files (applications, Banner IDs, decisions, deposits), their rows and Banner results.
The backend pipelines are built by the user from the contract in `docs/api/`.

## Map
- `src/components/organisms/Dashboard/` — tabs, file list (AdvancedTable), per-type configs in `src/components/organisms/Dashboard/config/`
- `src/components/organisms/RowDetail/` — row detail tables and application tabs
- `src/pages/` — routes (`src/pages/routes.js`, `~` segment codec), file and row detail pages
- `src/domain/` — pure logic (redaction, matchers, formatting, paging), node-tested
- `src/mocks/` — contract-shaped mocks and the mock pager
- `src/store/` — Zustand dashboard state (pure transitions in `src/store/dashboardState.js`)
- `src/hooks/` — `useMockableEthosQuery`, `useFileDownload`
- `src/components/examples/` — EDS usage examples to copy from
- `docs/api/slate-banner-pipelines.openapi.yaml` — backend contract

## Commands
- `npm run test:domain` — every `*.test.mjs` (pure modules, `node --test`)
- `npm run lint`
- `npm run build-dev`
- `npm start` — live reload on port 8082

## Invariants
- EDS components, TanStack Query via `useMockableEthosQuery`, react-router v5, no direct
  `fetch`, no new dependencies — `.github/copilot-instructions.md`
- Never render or send `ssn`/`birthdate` — `src/domain/redaction.js` (spec D9, D10)
- Each config's `mock` flags flip to `false` per endpoint once its pipeline is live —
  `src/components/organisms/Dashboard/config/fileTypeConfig.js`
- No AI attribution in commits.

## Gotchas
- `npm install` needs Ellucian CDN tarballs; logic lives in pure modules so
  `node --test` runs without `node_modules`.
- EDS `AdvancedTable`: the `showColumnFilters` prop turns on `manualFiltering` (use
  `initialState`); function `muiTableBodyRowProps` are dropped — link cells instead.
- history v4 decodes pathnames: route segments use `encodeSegment` (`~` for `%`).
- Pipeline names go bare to `authenticatedEthosFetch` (`slate-banner-files?…`, no leading `/`);
  a leading slash gave 404 on the CORS preflight.
- `.mjs` tests must be in the ESLint `files` glob, or eslint-plugin-import parses them as ES2018.

## Pointers
- Skill `experience-extension` (`~/.claude/skills/experience-extension/`) — the general
  SDK/EDS/Data Connect playbook this repo was built with; EDS and pipeline gotchas live there.
- Spec: `docs/superpowers/specs/2026-11-11-slate-banner-dashboard-v2-design.md`
- Plan: `docs/superpowers/plans/2026-11-11-slate-banner-dashboard-v2.md`
- Contract: `docs/api/slate-banner-pipelines.openapi.yaml`
