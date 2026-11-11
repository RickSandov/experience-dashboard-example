# Slate-Banner Dashboard v2 — implementation plan

**Spec:** docs/superpowers/specs/2026-11-11-slate-banner-dashboard-v2-design.md ·
**API:** docs/api/slate-banner-pipelines.openapi.yaml
**Goal:** Routed list → file detail → row detail pages for 4 file types, showing
every `fileRow` field and the Banner data per row, on mocks shaped like the API.
**Architecture:** Pure modules in `src/domain/` hold every rule (field groups,
redaction, matchers, comparison, status mapping), tested with `node --test`.
Per-type configs drive three generic pages under react-router v5. Data goes
through `useMockableEthosQuery`; mocks page through a pure pager that behaves
like the backend.

**Global constraints:**
- EDS only, used as in `src/components/examples/`; ask for docs before using a
  component not shown there.
- No new dependencies.
- Zustand for UI state; TanStack Query via `useEthosQuery` /
  `useMockableEthosQuery`; react-router-dom **v5** only; never `fetch`.
- `ssn` and `birthdate` are never rendered (D9).
- `src/domain/*` and `src/mocks/mockPager.js`:
  - have no React or EDS imports
  - use relative imports with `.js`
- English only. No AI co-author trailer.
- `node_modules` cannot be installed here:
  - `npm run test:domain` runs anywhere.
  - `npm run lint` and `npm run build-dev` run where the Ellucian packages are
    installed.

**Slices:**
- s1 = units 1–4 (~80k): mergeable alone, with no links to pages that do not
  exist yet.
- s2 = units 5–7 (~65k, after s1).

### Unit 1: Redaction and application field groups — ~15k
**Files:**
- create `src/domain/redaction.js`
- create `src/domain/applicationFieldGroups.js`
- create `src/domain/__fixtures__/appsHeader.js` (the 156 headers of `../apps.csv`)
- `package.json`: add the `test:domain` script,
  `node --test src/domain/*.test.mjs src/mocks/*.test.mjs src/store/*.test.mjs`

**Tests:** `src/domain/{redaction,applicationFieldGroups}.test.mjs`
**Produces:**
- `REDACTED_FIELDS`
- `redact(obj)` (shallow copy without those keys)
- `APPLICATION_FIELD_GROUPS: {key,label,fields}[]` (identity, contact, family,
  application, aidEvents, schools, institution, as in spec § RowDetailPage)
- `SCHOOL_COLUMNS: {suffix,label}[]`
- `groupApplicationFields(fileRow) → {key,label,entries}[]`, which appends
  `other` for keys that are not listed

**Tests first:**
- `redact` drops `ssn` and `birthdate`.
- Every header except `REDACTED_FIELDS` lands in exactly one group. This fails
  if a field is duplicated or dropped.
- No group lists a redacted field.
- An unknown key goes to `other`.

**Acceptance:** `npm run test:domain` passes. **Commit:** `feat: add application field groups and PII redaction`

### Unit 2: Matchers, comparison, result status — ~20k
**Files:**
- create `src/domain/{matchers,compareApplication,resultStatus}.js`
- tests `*.test.mjs` beside them

**Produces:**
- `matchDecision(fileRow, saradapList)` and `matchDeposit(fileRow, deposits)`
  → `{ status: 'matched'|'candidates'|'none', indexes }`
- `compareApplication(fileRow, banner) → {field,label,fileValue,bannerValue,differs}[]`
- `resultStatusView(status) → {label,tone}` (tone = success|warning|error|info|neutral; the EDS Chip example has no color prop, so the UI maps tone to styling)

**Invariants:**
- The rules are exactly those in spec § Matchers.
- Null or empty `bannerData` gives `none`.
- `amount` is compared numerically.
- `releaseDate` is compared by date part.

**Tests first:**
- decision: an exact match → `matched`; two SARADAP records for the same term
  → `candidates` with both indexes; no SARADAP for the term → `none`; null
  `bannerData` → `none`.
- deposit: `"500.0000"` matches `"500"`; a different `detailCodeDeposit` →
  `none`; a timestamped `releaseDate` matches a plain date.
- compare: term, studentType/admitType vs admitCode, residence, level,
  program, degree, college, campus, and major vs `curricula[0]` MAJOR; a
  changed major → `differs: true`.
- status: the 5 known values map to their views; `'weird'` → neutral view
  labelled `weird`.

**Acceptance:** `npm run test:domain` passes. **Commit:** `feat: add decision/deposit matchers and application comparison`

### Unit 3: Mocks and mock pager — ~20k
**Files:**
- create `src/mocks/{mockPager,files}.js`
- create `src/mocks/{applications,bannerIds,decisions,deposits}Rows.js`
- rewrite `src/mocks/fileDownload.js`
- modify `src/hooks/useMockableEthosQuery.js` so a function `mockData` is
  called at query time; keep the live/mock split at lines 16-24

**Tests:** `src/mocks/mockPager.test.mjs`
**Produces:**
- `pageFiles(files, {type,status,receivedFrom,receivedTo,fileName,offset,limit})`
  → `{total,offset,limit,data}`
- `pageRows(file, rows, {q,offset,limit,rowNumber})` → the OpenAPI
  `FileRowsResponse`

**Invariants:**
- Values are fictitious, with no `ssn` or `birthdate`.
- Every type has a pending file whose rows are `pending` with
  `bannerData: null`.
- Rows cover `processed`, `notFound`, `mismatch`, `error` and one unknown
  status.
- Decisions include a person with two SARADAP records in the same term.
- Applications have at least 30 rows, and one `mismatch` row has a different
  major.

**Tests first:**
- `q` matches IDs and names, ignoring case.
- `offset`/`limit` slice correctly and `total` counts every match.
- `rowNumber` returns one item and ignores `offset`; out of range → empty.
- The status and inclusive date filters work.

**Acceptance:** `npm run test:domain` passes. **Commit:** `feat: add contract-shaped mocks and mock pager`

### Unit 4: Configs, store, dashboard list — ~25k
**Files:**
- create `organisms/Dashboard/config/{applications,bannerIds,decisions,deposits,index}.js`
- rewrite `src/store/useDashboardStore.js` and its test
- rewrite `SlateBannerDashboard.jsx` and `DashboardFilterBar.jsx`
- `useFileDownload.js`: keep only the `content` branch
- delete `FileProcessTab`, `ApplyApplicationsTab`, `FileDetailDrawer`, the old
  tab configs and the mocks nothing imports any more

**Produces:**
- Config: `{type,title,listUrl(filters),rowsUrl(fileName,{q,offset,limit,rowNumber}),downloadUrl(fileName),rowColumns,mock:{list,rows,download}}`
- `CONFIGS`, `TYPE_ORDER`
- Store: `{activeTab, filters[type]:{status,receivedFrom,receivedTo,fileName,offset}, setActiveTab, setFilter, setOffset}`

**Invariants:**
- Pipeline names follow the OpenAPI file.
- `limit` is 25.
- `setFilter` resets `offset` to 0.

**Tests first:**
- Default state holds all 4 types.
- `setFilter` merges into one type and resets its offset.
- `setOffset` touches only that type.

**Implementation:**
- `Tabs` and the filter bar (status `Dropdown`, two `DatePicker`s, a
  `TextField`).
- `AdvancedTable` with the columns from spec § DashboardPage, a status `Chip`,
  the download action and `Pagination`.
- No row navigation yet.

**Acceptance:**
- test:domain, lint and build-dev pass.
- `npm start`: the 4 tabs list files, the filters and pagination work, and
  Download saves a CSV.

**Commit:** `feat: rebuild dashboard list for four file types`

### Unit 5: Routes, breadcrumbs, FileDetailPage — ~20k
**Files:**
- `src/pages/router.jsx`
- create `molecules/Dashboard/DashboardBreadcrumbs.jsx`
- create `src/pages/FileDetailPage.jsx`
- the list row click navigates

**Produces:**
- Routes: `/files/:type/:fileName` and `/files/:type/:fileName/rows/:rowNumber`
  (a stub with the breadcrumb and a "Row N" heading, replaced in unit 6)
- `DashboardBreadcrumbs({type,fileName,rowNumber?})`

**Invariants:**
- Path segments go through `encodeSegment` / `decodeSegment` (no `%` in the path; history v4 decodes pathnames).
- `q` and `offset` live in the URL query.
- The type crumb sets `activeTab`.
- An unknown `:type` shows an error `Alert`.

**Implementation:**
- Breadcrumbs as in `examples/Breadcrumbs.jsx`, using `useHistory().push`.
- The header shows status, dates, total rows and Download.
- A debounced search resets `offset`.
- Rows use `config.rowColumns`, with Result from `resultStatusView` and Match
  from the matchers for decisions and deposits.

**Acceptance:**
- lint and build pass.
- Manual check: a deep link reload works, search by `sisId` finds the row,
  page 2 of applications works, and a pending file shows every row as
  `pending`.

**Commit:** `feat: add routed file detail page with breadcrumbs`

### Unit 6: RowDetailPage and non-application panels — ~20k
**Files:**
- create `src/pages/RowDetailPage.jsx`
- create `organisms/RowDetail/{DecisionsBannerPanel,DepositsBannerPanel,KeyValueTable}.jsx`

**Interfaces:** fetches `rowsUrl(fileName,{rowNumber})` and dispatches on
`type`.

**Invariants:**
- An `Alert` with `result.message` is shown for `error`, `notFound` and
  `mismatch`.
- Banner is the first tab.
- **Every** SARADAP record or deposit is rendered, and only the matcher
  indexes are highlighted.
- Empty `data` shows "Row not found".
- Every `fileRow` goes through `redact`.
- Banner IDs show the `fileRow`, plus `bannerData` in a `KeyValueTable` when
  it is present.

**Acceptance:**
- lint and build pass.
- Manual check: the ambiguous decision highlights 2 records as `candidates`, a
  matching deposit is highlighted, a `notFound` row shows the alert, and
  `/rows/9999` shows "Row not found".

**Commit:** `feat: add row detail page for decisions, deposits and banner IDs`

### Unit 7: Applications row detail — ~25k
**Files:**
- create `organisms/RowDetail/{ApplicationBannerPanel,ApplicationFieldTabs,SchoolsTable}.jsx`
- modify `RowDetailPage.jsx`

**Consumes:** `groupApplicationFields`, `SCHOOL_COLUMNS`, `compareApplication`,
`redact`.

**Invariants:**
- The Banner tab comes first: the application summary, the curricula with
  nested fields of study, and File vs Banner with differences flagged.
- Then one tab per group, with Other last and only when it is not empty.
- Schools render as a five-row table.

**Acceptance:**
- lint and build pass.
- Manual check: one mock row shows all 154 `fileRow` fields across the tabs,
  with no `ssn` and no `birthdate`, and the mismatch row flags the major.

**Commit:** `feat: add applications row detail with field tabs and banner comparison`

## Review focus (whole branch)

- `bannerData: null`: no crash in Match or the Banner panels.
- An unknown status shows a neutral chip.
- A tab or filter change resets the page; a reload keeps `q` and `offset`.
- No render path shows `ssn` or `birthdate`.
