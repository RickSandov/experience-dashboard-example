# Slate-Banner File Dashboard Implementation Plan

> **Superseded** by [2026-11-11-slate-banner-dashboard-v2.md](2026-11-11-slate-banner-dashboard-v2.md).

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 4-tab dashboard page (Applications Load, Apply Applications, Person-ID File, Decisions) that lets Slate-Banner administrators view, filter, and drill into file/record processing status, backed by mock fixtures until the real endpoints exist.

**Architecture:** A generic `FileProcessTab` organism (filter bar + file-list `AdvancedTable` + `Drawer` detail + download) is configured via per-tab config objects and reused for the three file-based tabs (Applications, Person-ID, Decisions); `ApplyApplicationsTab` is a separate, simpler flat-list organism for the API-only process. A Zustand store holds cross-cutting UI state (active tab, per-tab filters, single shared drawer). All data access goes through `useMockableEthosQuery`, a thin wrapper around the existing `useEthosQuery` that resolves a mock fixture instead of hitting the network when a tab's config has mocking enabled — so real endpoints can be swapped in per tab with no component changes.

**Tech Stack:** React 19 function components/hooks, `@ellucian/react-design-system` (Tabs, AdvancedTable, Drawer, Dropdown, DatePicker, TextField, Alert, CircularProgress), `@tanstack/react-query` (`useEthosQuery`/`useEthosMutation`), Zustand, `useConfiguredEthosFetch`. No new dependencies.

**Spec:** [docs/superpowers/specs/2026-09-25-slate-banner-dashboard-design.md](../specs/2026-09-25-slate-banner-dashboard-design.md)

## Global Constraints

- No new npm dependencies (no MUI, no test framework, no MSW) — see [copilot-instructions.md](../../../.github/copilot-instructions.md) and spec §2/§8.
- All authenticated data access goes through `useConfiguredEthosFetch`/`useEthosQuery`/`useEthosMutation` — never call `fetch` directly (spec §6).
- Filters and drawer open/close state live in Zustand, not local `useState` (spec §5, project convention).
- File-level `status` values are exactly: `pending`, `processed`, `error` (spec §3).
- react-router-dom is v5 — no v6-only APIs.
- This repo has no automated test framework. The Zustand store (pure JS, no React) gets real automated tests via Node's built-in `node --test` (zero new dependencies). Hooks and components are verified manually in the dev server (`npm start`) per exact repro steps in each task — this is an intentional deviation from typical TDD, per spec §8.
- Every task ends with `npm run lint` passing.

## Review Focus

- **Empty file list (no files match current filters):** table shows an explicit empty-state message, not a blank table or a spinner stuck forever. (Task 8, 9)
- **List/detail/download query fails (mock rejects or `enabled` misconfigured):** an EDS `Alert` (error variant) renders in place of the table/drawer content, not a blank screen or unhandled promise rejection. (Task 8, 9)
- **Switching tabs while the shared Drawer is open:** the drawer closes (or clearly does not show another tab's file against the new tab's context) rather than displaying stale data under the wrong tab. (Task 10)
- **Download action fails:** an inline `Alert` appears next to the download button and the button returns to its normal (non-spinning) state, rather than failing silently or spinning forever. (Task 3, 8)
- **Applications tab's ~16 detail columns:** only the core 7 columns are visible by default, and the column-visibility toggle actually reveals the remaining 10 (spec §3.1) rather than all 16 always showing or the hidden ones being unreachable. (Task 7, 8)

---

## Task 1: Mock data fixtures

**Files:**
- Create: `src/mocks/applicationsFiles.js`
- Create: `src/mocks/applicationsFileDetail.js`
- Create: `src/mocks/applyApplications.js`
- Create: `src/mocks/personIdFiles.js`
- Create: `src/mocks/personIdFileDetail.js`
- Create: `src/mocks/decisionsFiles.js`
- Create: `src/mocks/decisionsFileDetail.js`
- Create: `src/mocks/fileDownload.js`

**Interfaces:**
- Produces: each file's default export is a plain JS value matching the exact response shape from spec §3 for that endpoint. Later tasks import these directly, e.g. `import applicationsFiles from '../../../mocks/applicationsFiles';`.

- [ ] **Step 1: Create `src/mocks/applicationsFiles.js`**

Default-export an array of 4-6 objects shaped `{ fileName, date, status }` (spec §3.1), covering at least one of each status (`pending`, `processed`, `error`) and both `levelCode` values (encode level in the fileName, e.g. `UG_20260901.csv`).

- [ ] **Step 2: Create `src/mocks/applicationsFileDetail.js`**

Default-export an object `{ fileName, rows: [...] }` where each row has all fields from spec §3.1's detail table (both the 7 core and 10 hidden columns), with 3-5 rows, at least one row with a non-empty `status` error message and varied `applyStatus`/`bannerAdmissionStatus` values.

- [ ] **Step 3: Create `src/mocks/applyApplications.js`**

Default-export an array whose first element is exactly the real sample response the user provided (id `5bd3e081-9abd-47c2-a8fb-70a6e68d870b`, status `COMPLETE`), plus 2-3 additional synthetic entries covering `status` values `STARTED`, `PENDING`, and `INTEGRATION_ERROR` (for the `INTEGRATION_ERROR` entry, include a `transferJobs[].log[]` entry with `success: false` and an `error` message).

- [ ] **Step 4: Create `src/mocks/personIdFiles.js` and `src/mocks/personIdFileDetail.js`**

Same pattern as Steps 1-2 but shaped per spec §3.3: files list `{ fileName, date, status }`, detail `{ fileName, rows: [{ sisId, refId, netId }] }` (3-5 rows).

- [ ] **Step 5: Create `src/mocks/decisionsFiles.js` and `src/mocks/decisionsFileDetail.js`**

Same pattern per spec §3.4: files list `{ fileName, date, status }`, detail `{ fileName, rows: [{ sisId, refId, term, decisionDate, decisionCode, result? }] }` (3-5 rows, at least one with `result` present and one without).

- [ ] **Step 6: Create `src/mocks/fileDownload.js`**

Default-export `{ url: 'https://example.com/mock-files/sample.csv' }` (spec §3.1's first download shape option).

- [ ] **Step 7: Lint**

Run: `npm run lint`
Expected: no errors in the new `src/mocks/*.js` files.

- [ ] **Step 8: Commit**

```bash
git add src/mocks
git commit -m "feat: add mock fixtures for dashboard endpoints"
```

---

## Task 2: `useDashboardStore` (Zustand) with automated tests

**Files:**
- Create: `src/store/useDashboardStore.js`
- Test: `src/store/useDashboardStore.test.mjs`
- Modify: `package.json` (add `"test:store": "node --test src/store"` script)

**Interfaces:**
- Produces: `useDashboardStore` — a Zustand store hook, default export, created with `create()`. State shape and actions exactly as in spec §5:
  ```
  {
    activeTab: 'applications' | 'apply' | 'personId' | 'decisions', // default 'applications'
    filters: {
      applications: { levelCode: '', status: '' },
      apply: { status: '', source: '', externalId: '', email: '' },
      personId: { status: '', dateFrom: '', dateTo: '' },
      decisions: { levelCode: '', status: '' },
    },
    drawer: { open: false, tab: null, fileName: null },
    setActiveTab(tab): void,
    setFilter(tab, patch): void,   // shallow-merges patch into filters[tab]
    openDrawer(tab, fileName): void, // sets drawer = { open: true, tab, fileName }
    closeDrawer(): void,             // sets drawer = { open: false, tab: null, fileName: null }
  }
  ```
- Consumed by: Task 5 (`FileDetailDrawer`), Task 8 (`FileProcessTab`), Task 9 (`ApplyApplicationsTab`), Task 10 (`SlateBannerDashboard`).

- [ ] **Step 1: Write the failing tests in `src/store/useDashboardStore.test.mjs`**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import useDashboardStore from './useDashboardStore.js';

test('default state', () => {
    const state = useDashboardStore.getState();
    assert.equal(state.activeTab, 'applications');
    assert.deepEqual(state.drawer, { open: false, tab: null, fileName: null });
    assert.deepEqual(state.filters.applications, { levelCode: '', status: '' });
});

test('setActiveTab updates activeTab only', () => {
    useDashboardStore.getState().setActiveTab('decisions');
    assert.equal(useDashboardStore.getState().activeTab, 'decisions');
});

test('setFilter shallow-merges into the named tab only', () => {
    useDashboardStore.getState().setFilter('decisions', { status: 'processed' });
    const { filters } = useDashboardStore.getState();
    assert.deepEqual(filters.decisions, { levelCode: '', status: 'processed' });
    assert.deepEqual(filters.applications, { levelCode: '', status: '' });
});

test('openDrawer and closeDrawer', () => {
    useDashboardStore.getState().openDrawer('decisions', 'file.csv');
    assert.deepEqual(useDashboardStore.getState().drawer, { open: true, tab: 'decisions', fileName: 'file.csv' });
    useDashboardStore.getState().closeDrawer();
    assert.deepEqual(useDashboardStore.getState().drawer, { open: false, tab: null, fileName: null });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test src/store/useDashboardStore.test.mjs`
Expected: FAIL — `useDashboardStore.js` does not exist yet.

- [ ] **Step 3: Implement `src/store/useDashboardStore.js`**

Use `create` from `zustand`. Export default. Implement the shape and actions exactly as specified in the Interfaces block above; `setFilter(tab, patch)` does `set((state) => ({ filters: { ...state.filters, [tab]: { ...state.filters[tab], ...patch } } }))`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test src/store/useDashboardStore.test.mjs`
Expected: PASS (4 tests).

- [ ] **Step 5: Add the `test:store` script to `package.json` and lint**

Add `"test:store": "node --test src/store"` to `scripts`. Run: `npm run lint`.
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/store package.json
git commit -m "feat: add dashboard Zustand store with tests"
```

---

## Task 3: `useMockableEthosQuery` and `useFileDownload` hooks

**Files:**
- Create: `src/hooks/useMockableEthosQuery.js`
- Create: `src/hooks/useFileDownload.js`

**Interfaces:**
- Consumes: `useEthosQuery(queryKey, url, options)` from `src/hooks/useEthosQuery.js`; `useEthosMutation(config)` from `src/hooks/useEthosMutation.js`.
- Produces:
  - `useMockableEthosQuery(queryKey, url, { mock = false, mockData, mockDelay = 300, ...options } = {})` → same return shape as `useQuery`/`useEthosQuery` (`{ data, isLoading, isError, error, ... }`). Consumed by Task 5, 8, 9.
  - `useFileDownload({ url, mock = false, mockData, mockDelay = 300 })` → `{ download: (fileName) => void, isDownloading: boolean, error: Error | null }`. Consumed by Task 5, 8.

- [ ] **Step 1: Implement `useMockableEthosQuery` in `src/hooks/useMockableEthosQuery.js`**

Call `useEthosQuery(queryKey, mock ? undefined : url, options)` (passing `undefined` for `url` keeps `useEthosQuery`'s own `enabled: Boolean(url)` guard from firing a real request) and, separately, `useQuery({ queryKey, queryFn: () => new Promise((resolve) => setTimeout(() => resolve(mockData), mockDelay)), ...options, enabled: mock && (options.enabled ?? true) })` from `@tanstack/react-query`. Return the mock query's result when `mock` is `true`, otherwise the live query's result. Both hooks must be called unconditionally on every render (rules of hooks) — only which result is *returned* is conditional.

- [ ] **Step 2: Implement `useFileDownload` in `src/hooks/useFileDownload.js`**

Build on `useEthosMutation` for the live path (`method: 'GET'`, no body) and a `setTimeout`-based mock resolver for the mock path (mirroring Step 1's pattern), unified behind one `mutate`-like `download(fileName)` function so callers don't branch on `mock`. On success, inspect the resolved payload: if it has a `url` field, call `window.open(url, '_blank', 'noopener')`; if it has a `content` field, build a `Blob` (using `contentType` if present, else `'text/plain'`) and trigger a synthetic `<a download>` click. Expose `isDownloading` (mutation/mock pending state) and `error` (last failure, cleared on next successful call).

- [ ] **Step 3: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 4: Manual verification (dev server)**

This step is deferred to Task 8/9, where these hooks are first rendered — note here only that no standalone verification is possible before a consuming component exists (no React test renderer is installed, per Global Constraints).

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useMockableEthosQuery.js src/hooks/useFileDownload.js
git commit -m "feat: add mockable query and file download hooks"
```

---

## Task 4: `DashboardFilterBar` molecule

**Files:**
- Create: `src/components/molecules/Dashboard/DashboardFilterBar.jsx`

**Interfaces:**
- Consumes: EDS `Dropdown`/`DropdownItem`, `DatePicker`, `TextField`, `FormControl` (per `src/components/examples/Dropdown.jsx` and `src/components/examples/DatePicker.jsx` patterns).
- Produces: `DashboardFilterBar({ filters, values, onChange })` where `filters` is `Array<{ key: string, label: string, type: 'dropdown' | 'date' | 'text', options?: Array<{ label: string, value: string }> }>`, `values` is `{ [key]: string }`, and `onChange` is `(key: string, value: string) => void`. Consumed by Task 8, 9.

- [ ] **Step 1: Implement `DashboardFilterBar`**

Render one form control per `filters` entry: `type: 'dropdown'` → EDS `Dropdown` with a `DropdownItem` per `options` entry (plus a blank/"All" item); `type: 'date'` → EDS `DatePicker`; `type: 'text'` → EDS `TextField`. Each control's `value` comes from `values[key] ?? ''` and its change handler calls `onChange(key, newValue)`. Lay controls out in a flex row (reuse the `makeStyles` pattern from the examples) that wraps on narrow widths.

- [ ] **Step 2: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/molecules/Dashboard/DashboardFilterBar.jsx
git commit -m "feat: add DashboardFilterBar molecule"
```

---

## Task 5: `FileDetailDrawer` molecule

**Files:**
- Create: `src/components/molecules/Dashboard/FileDetailDrawer.jsx`

**Interfaces:**
- Consumes: `useDashboardStore` (Task 2) for `drawer` state and `closeDrawer`; `useMockableEthosQuery` and `useFileDownload` (Task 3); EDS `Drawer`, `AdvancedTable`, `CircularProgress`/`Backdrop`, `Alert`, `IconButton` (download icon), `Typography`.
- Produces: `FileDetailDrawer({ tab, columns, defaultHiddenColumnKeys = [], buildDetailUrl, mock, mockData, downloadUrl, downloadMock, downloadMockData })` where `buildDetailUrl(fileName)` returns the detail URL string for the current tab. Renders nothing (`null`) when `drawer.tab !== tab`. Consumed by Task 8 (one instance per file-based tab).

- [ ] **Step 1: Implement `FileDetailDrawer`**

Read `{ drawer, closeDrawer } = useDashboardStore()`. Compute `isOpenForThisTab = drawer.open && drawer.tab === tab`. Call `useMockableEthosQuery(['dashboard', tab, 'files', 'detail', drawer.fileName], buildDetailUrl(drawer.fileName), { mock, mockData, enabled: isOpenForThisTab })`. Render an EDS `Drawer` with `open={isOpenForThisTab}` and `onClose={closeDrawer}`; inside, show a header with the file name and a download `IconButton` wired to `useFileDownload({ url: downloadUrl, mock: downloadMock, mockData: downloadMockData }).download(drawer.fileName)`; below the header, while the detail query is loading show `CircularProgress`, on `isError` show an `Alert` (error variant) with retry-less message "Unable to load file detail.", otherwise render `AdvancedTable` with the given `columns`, `data.rows`, and `initialState={{ columnVisibility: Object.fromEntries(defaultHiddenColumnKeys.map((key) => [key, false])) }}`; if the download hook's `error` is set, show an inline `Alert` (error variant) near the download button.

- [ ] **Step 2: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/molecules/Dashboard/FileDetailDrawer.jsx
git commit -m "feat: add FileDetailDrawer molecule"
```

---

## Task 6: Tab configs (applications, personId, decisions)

**Files:**
- Create: `src/components/organisms/Dashboard/config/applicationsTab.js`
- Create: `src/components/organisms/Dashboard/config/personIdTab.js`
- Create: `src/components/organisms/Dashboard/config/decisionsTab.js`

**Interfaces:**
- Consumes: mock fixtures from Task 1.
- Produces: each file's default export matches this shape (consumed by Task 8):
  ```
  {
    tab: 'applications' | 'personId' | 'decisions',
    title: string,                       // tab label
    listMock: { mock: true, mockData },  // spread into useMockableEthosQuery's options
    detailMock: { mock: true, mockData },
    downloadMock: { mock: true, mockData },
    buildListUrl(filters): string,
    buildDetailUrl(fileName, filters): string,
    buildDownloadUrl(fileName): string,
    filterFields: Array<FilterFieldConfig>,   // shape from Task 4
    fileListColumns: Array<AdvancedTableColumn>,  // { accessorKey: 'fileName'|'date'|'status', header }
    detailColumns: Array<AdvancedTableColumn>,    // includes `enableHiding: true` on the "hidden by default" set
    defaultHiddenDetailColumnKeys: Array<string>, // accessorKeys of the columns hidden until toggled on
  }
  ```

- [ ] **Step 1: Implement `src/components/organisms/Dashboard/config/applicationsTab.js`**

`filterFields`: `levelCode` (dropdown: UG/GR), `status` (dropdown: pending/processed/error). `fileListColumns`: fileName, date, status. `detailColumns`: the 7 core columns from spec §3.1, plus the 10 hidden-by-default columns, every one of the 17 with `enableHiding: true` (AdvancedTable wraps `@tanstack/react-table`, whose columns take this flag to permit toggling). Also export `defaultHiddenDetailColumnKeys`: the `accessorKey` of each of the 10 hidden-by-default columns — Task 8 uses this list to build `AdvancedTable`'s initial `columnVisibility` state (`{ [key]: false }` for each). `buildListUrl`/`buildDetailUrl`/`buildDownloadUrl` build query strings against `/applications/files`, `/applications/files/detail`, `/applications/files/download` per spec §3.1. Import `applicationsFiles`/`applicationsFileDetail`/`fileDownload` mocks and wire into `listMock`/`detailMock`/`downloadMock` each with `mock: true`.

- [ ] **Step 2: Implement `src/components/organisms/Dashboard/config/personIdTab.js`**

Same pattern per spec §3.3: `filterFields` = status (dropdown), dateFrom/dateTo (date). `fileListColumns` = fileName, date, status. `detailColumns` = sisId, refId, netId (no hidden columns). URLs against `/person-id/files`, `/person-id/files/detail`, `/person-id/files/download`. Wire `personIdFiles`/`personIdFileDetail`/`fileDownload` mocks.

- [ ] **Step 3: Implement `src/components/organisms/Dashboard/config/decisionsTab.js`**

Same pattern per spec §3.4: `filterFields` = levelCode, status. `fileListColumns` = fileName, date, status. `detailColumns` = sisId, refId, term, decisionDate, decisionCode, result. URLs against `/decisions/files`, `/decisions/files/detail`, `/decisions/files/download`. Wire `decisionsFiles`/`decisionsFileDetail`/`fileDownload` mocks.

- [ ] **Step 4: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add src/components/organisms/Dashboard/config
git commit -m "feat: add tab configs for applications, personId, decisions"
```

---

## Task 7: `applyTab` config

**Files:**
- Create: `src/components/organisms/Dashboard/config/applyTab.js`

**Interfaces:**
- Consumes: `applyApplications` mock from Task 1.
- Produces: default export `{ title, listMock: { mock: true, mockData }, buildListUrl(filters), filterFields, columns }` (no detail/download config — this tab has neither, per spec §3.2). `columns` render: name (derived `${firstName} ${lastName}` via a `Cell` component per `src/components/examples/AdvancedTable.jsx`'s custom-cell pattern), externalId, source, status, `person.erpId.identifier` (label "Banner ID"), SLAT credential (derived: find `alternativeCredentials` entry with `type === 'SLAT'`, show its `value`, label "Slate ID"), last transfer job info (derived: last entry of `transferJobs` → `runDate` + `pipeline`), last log note (derived: scan the last transfer job's `log[]` for the last entry with a non-empty `error`; label it "Error" if that entry's `success === false`, otherwise "Note"). `filterFields`: status (dropdown: STARTED/PENDING/INTEGRATION_ERROR/COMPLETE), source (text), externalId (text), email (text, label "Prospect Email").

- [ ] **Step 1: Implement `src/components/organisms/Dashboard/config/applyTab.js`**

Follow the Interfaces block exactly; derived-value columns use small pure helper functions colocated in this file (e.g. `getSlateId(row)`, `getLastLogNote(row)`) so Task 9 can reference them for cell rendering without duplicating the logic.

- [ ] **Step 2: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/organisms/Dashboard/config/applyTab.js
git commit -m "feat: add Apply Applications tab config"
```

---

## Task 8: `FileProcessTab` organism (generic file-based tab)

**Files:**
- Create: `src/components/organisms/Dashboard/FileProcessTab.jsx`

**Interfaces:**
- Consumes: `useDashboardStore` (Task 2, for `filters[tab]`/`setFilter`/`openDrawer`), `useMockableEthosQuery`/`useFileDownload` (Task 3), `DashboardFilterBar` (Task 4), `FileDetailDrawer` (Task 5), one of the Task 6 tab configs; EDS `AdvancedTable`, `CircularProgress`/`Backdrop`, `Alert`, `IconButton` (download icon).
- Produces: `FileProcessTab({ config })` where `config` is one of Task 6's exports. Consumed by Task 10 (three instances: applications, personId, decisions).

- [ ] **Step 1: Implement `FileProcessTab`**

Read `filters = useDashboardStore((s) => s.filters[config.tab])`, `setFilter`, `openDrawer` from the store. Call `useMockableEthosQuery(['dashboard', config.tab, 'files', filters], config.buildListUrl(filters), { ...config.listMock })`. Render `DashboardFilterBar` bound to `config.filterFields`/`filters`/`(key, value) => setFilter(config.tab, { [key]: value })`. While loading, show `CircularProgress`; on `isError`, show an `Alert` (error variant, message "Unable to load files."); when loaded with an empty array, show a `Typography` empty-state message ("No files match the current filters."); otherwise render `AdvancedTable` with `config.fileListColumns` plus a download `IconButton` column wired to a per-tab `useFileDownload({ url: config.buildDownloadUrl(row.fileName), ...config.downloadMock })`, and a row-click handler calling `openDrawer(config.tab, row.original.fileName)`. Render `FileDetailDrawer` below the table, passing `tab={config.tab}`, `columns={config.detailColumns}`, `buildDetailUrl={(fileName) => config.buildDetailUrl(fileName, filters)}`, `defaultHiddenColumnKeys={config.defaultHiddenDetailColumnKeys ?? []}`, and the detail/download mock config (only `applicationsTab`'s config populates `defaultHiddenDetailColumnKeys`; `personIdTab`/`decisionsTab` omit it, defaulting to `[]`, a no-op).

- [ ] **Step 2: Manual verification — happy path (dev server)**

Run: `npm start`, open the dashboard, select each of the Applications/Person-ID/Decisions tabs in turn.
Expected: each tab shows its mock file list; changing a filter narrows/changes the visible rows; clicking a file row opens the Drawer with that file's mock detail rows; for the Applications tab, confirm only the 7 core columns show by default and the remaining 10 are reachable via the column-visibility control (Review Focus item 5).

- [ ] **Step 3: Manual verification — empty state**

Set filters to a combination with zero matching mock rows (e.g. a `status` value not present in the fixture).
Expected: the empty-state message renders, not a blank table (Review Focus item 1).

- [ ] **Step 4: Manual verification — query error**

Temporarily set one tab's config `listMock.mock` to `false` without a real endpoint available (or point `buildListUrl` at a clearly invalid path) to force `isError`.
Expected: the error `Alert` renders in place of the table. Revert the temporary change afterward.

- [ ] **Step 5: Manual verification — download failure**

Temporarily make a `downloadMock.mockData` be `undefined`/throw (or point the mock download hook at a rejecting promise) for one tab.
Expected: an inline `Alert` appears near the download button and the button is not stuck in a spinning state (Review Focus item 4). Revert the temporary change afterward.

- [ ] **Step 6: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add src/components/organisms/Dashboard/FileProcessTab.jsx
git commit -m "feat: add generic FileProcessTab organism"
```

---

## Task 9: `ApplyApplicationsTab` organism

**Files:**
- Create: `src/components/organisms/Dashboard/ApplyApplicationsTab.jsx`

**Interfaces:**
- Consumes: `useDashboardStore` (`filters.apply`/`setFilter`), `useMockableEthosQuery` (Task 3), `DashboardFilterBar` (Task 4), `applyTab` config (Task 7); EDS `AdvancedTable`, `CircularProgress`/`Backdrop`, `Alert`.
- Produces: `ApplyApplicationsTab()` (no props — reads its own config internally). Consumed by Task 10.

- [ ] **Step 1: Implement `ApplyApplicationsTab`**

Mirror Task 8's list-side logic (filter bar, loading/error/empty states) but with no drawer and no download: read `filters = useDashboardStore((s) => s.filters.apply)` and `setFilter`, call `useMockableEthosQuery(['dashboard', 'apply', 'applications', filters], applyTabConfig.buildListUrl(filters), { ...applyTabConfig.listMock })`, render `DashboardFilterBar` and `AdvancedTable` with `applyTabConfig.columns`.

- [ ] **Step 2: Manual verification — happy path, empty state, query error**

Same three checks as Task 8 Steps 2-4, scoped to this tab only (no download check — this tab has no download action).

- [ ] **Step 3: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/organisms/Dashboard/ApplyApplicationsTab.jsx
git commit -m "feat: add ApplyApplicationsTab organism"
```

---

## Task 10: `SlateBannerDashboard` organism (Tabs shell)

**Files:**
- Create: `src/components/organisms/Dashboard/SlateBannerDashboard.jsx`

**Interfaces:**
- Consumes: `useDashboardStore` (`activeTab`/`setActiveTab`/`closeDrawer`), Task 6 configs, `FileProcessTab` (Task 8), `ApplyApplicationsTab` (Task 9); EDS `Tabs`, `Tab`.
- Produces: `SlateBannerDashboard()`. Consumed by Task 11 (`Home.jsx`).

- [ ] **Step 1: Implement `SlateBannerDashboard`**

Render EDS `Tabs`/`Tab` (4 tabs: Applications Load, Apply Applications, Person-ID File, Decisions — labels from each config's `title` where applicable) bound to `activeTab`/`setActiveTab`. On tab change, also call `closeDrawer()` before switching, so a drawer opened under one tab never appears to belong to another (Review Focus item 3). Render the panel for the active tab only: `<FileProcessTab config={applicationsTabConfig} />`, `<ApplyApplicationsTab />`, `<FileProcessTab config={personIdTabConfig} />`, or `<FileProcessTab config={decisionsTabConfig} />`.

- [ ] **Step 2: Manual verification — drawer/tab-switch interaction**

In the dev server, open a file's Drawer on the Applications tab, then switch to the Decisions tab without closing the drawer.
Expected: the drawer is closed (not showing the Applications file under the Decisions tab).

- [ ] **Step 3: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/organisms/Dashboard/SlateBannerDashboard.jsx
git commit -m "feat: add SlateBannerDashboard tabs shell"
```

---

## Task 11: Wire dashboard into `Home.jsx`

**Files:**
- Modify: `src/pages/Home.jsx`

**Interfaces:**
- Consumes: `SlateBannerDashboard` (Task 10).

- [ ] **Step 1: Replace the placeholder content in `Home.jsx` with `<SlateBannerDashboard />`**

Remove the current props/hooks dump content; keep `setPageTitle(...)` (update the title string to something dashboard-appropriate, e.g. `'Slate-Banner Dashboard'`) and render `<SlateBannerDashboard />` in place of the removed `<pre>` blocks.

- [ ] **Step 2: Full manual QA pass (dev server)**

Run: `npm start`. Walk through all 4 tabs, all filters, drawer open/close, and download actions once more end-to-end in the wired page (not in isolation).
Expected: matches spec §3-§7 behavior; no console errors.

- [ ] **Step 3: Lint and build**

Run: `npm run lint && npm run build-dev`
Expected: both succeed with no errors.

- [ ] **Step 4: Commit**

```bash
git add src/pages/Home.jsx
git commit -m "feat: wire SlateBannerDashboard into Home page"
```
