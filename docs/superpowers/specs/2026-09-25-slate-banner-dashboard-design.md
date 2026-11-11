# Slate-Banner File Dashboard — Design Spec

Date: 2026-09-25
Status: Superseded by 2026-11-11-slate-banner-dashboard-v2-design.md

## 1. Purpose & Context

Slate and Banner communicate through files exchanged on an SFTP server, across four
processes:

1. **Applications Load** (Slate → Banner): Slate drops a CSV/file into `/Inbound/`,
   it's processed and moved to `/Processed/`, producing a success log and an error
   log under `/Reports/`. A Banner person record is created and the admission
   application is later submitted to Apply.
2. **Apply → Banner admission application creation**: a separate process reads
   applications from the Apply Applications Ethos API and attempts to create the
   corresponding Admission Application in Banner. No SFTP file is involved.
3. **Person/ID File** (Banner → Slate): Banner generates a file containing the
   Slate ID and the newly created Banner Person ID for each admission application.
4. **Decisions** (Slate → Banner): once Slate has a Banner Person ID, it submits a
   decision file (`decisionCode`, `decisionDate`, `personId`, `slateId`) to
   `/Inbound/`; it's processed the same way as (1), producing two report logs.

Slate-Banner integration administrators currently have no UI to see the status of
these files/records. This project adds a dashboard page (Ellucian Experience SDK
extension) with one tab per process, structured tables, filters, and drill-down
into row-level detail — read-only (no retry/reprocess actions in this phase, but
row-level actions are left extensible for later).

Retrieval of the underlying SFTP files/DB records is out of scope for this
project — all data comes from Ethos API endpoints that will be implemented
separately (some already spec'd, some still to be built). This dashboard consumes
those endpoints and, until they exist, renders mock fixtures shaped exactly like
the intended contracts so the endpoints can be swapped in without UI changes.

## 2. Scope

**In scope:**
- Card: minimal launcher (title only), no summary content.
- Page: full tabbed dashboard, 4 tabs (Applications Load, Apply Applications,
  Person-ID File, Decisions).
- Per-tab file-list table with filters, row click → Drawer with row-level detail
  table (for the 3 file-based tabs), download-original-file action.
- Apply Applications tab: flat list table with filters, no drawer, no file
  concept.
- Mock data fixtures for all endpoints, toggleable per-query, so the UI can be
  built and demoed before every endpoint is live.

**Out of scope (this phase):**
- Building/retrieving actual SFTP files or the Ethos endpoints themselves (owned
  by the user, outside this repo's dashboard code — though this repo may end up
  hosting them; not addressed here).
- Row actions beyond download (retry/reprocess) — column/action slot reserved but
  unimplemented.
- KPI/summary section above the tabs.
- Automated test suite (none exists in this repo currently; verification is via
  lint + manual QA in the dev server).
- Authentication/authorization beyond what the Experience SDK already provides.

## 3. Tabs & Endpoint Contracts

All list/detail endpoints are called via `useConfiguredEthosFetch`, wrapped by
`useEthosQuery` (see `src/hooks/useEthosQuery.js`). Download calls use
`useEthosMutation`. Query keys always include the tab name and the active filter
values so TanStack Query caches per filter combination.

File-level `status` values (used across tabs 1, 3, 4): `pending` | `processed` |
`error`.

### 3.1 Applications Load (proc 1)

- `GET /applications/files?levelCode=UG|GR&status=`
  → `[{ fileName, date, status }]`
- `GET /applications/files/detail?fileName=&levelCode=`
  → `{ fileName, rows: [{ applicationId, refPersonId, applTerm, firstName,
     lastName, submittedOn, status, studentType, termCode, majorCode,
     academicProgramCode, level, department, residence, concentration, degree,
     detailCode1, detailCode2, applyStatus, bannerAdmissionStatus }] }`
  - `applyStatus`/`bannerAdmissionStatus` are joined server-side from the Apply
    Applications data (see 3.2). `applyStatus` = Apply's literal `status`
    field; `bannerAdmissionStatus` is derived from `person.erpId.identifier`
    (Banner Person ID assigned) and the `SLATE-APS-Banner` transfer job's log
    (e.g. a `check-existing-applications` note means the admission application
    already existed rather than being newly created). The join key is the
    `alternativeCredentials` entry with `type: "SLAT"` (Slate ID) rather than
    parsing `externalId`.
- `GET /applications/files/download?fileName=` → `{ url }` or `{ fileName,
  content, contentType }` (exact shape confirmed once implemented; UI handles
  both: open `url` in a new tab, or build a `Blob` from `content`).

**Detail table columns** (AdvancedTable, column-visibility toggle):
- Visible by default: applicationId, refPersonId, name (first+last), applTerm,
  status, applyStatus, bannerAdmissionStatus.
- Hidden by default (toggle on): studentType, termCode, majorCode,
  academicProgramCode, level, department, residence, concentration, degree,
  detailCode1, detailCode2, submittedOn.

### 3.2 Apply Applications (proc 2)

Backed by the Apply Applications Ethos API (`GET /api/apply-applications`,
`criteria` query param). No file/drawer — flat, paginated list.

Confirmed from a real sample response (supersedes the OpenAPI schema where they
disagree): `status` **is** a literal top-level field (e.g. `"COMPLETE"` seen in
the sample; the criteria doc also documents `STARTED`, `PENDING`,
`INTEGRATION_ERROR` as filterable values — treat it as an open enum). No
derivation needed.

Other fields confirmed present: `id`, `name.firstName/lastName`, `externalId`,
`source`/`templateSourceCode`, `submissionConfirmationCode`,
`person.id`, `person.erpId.identifier` (the **Banner Person ID**, populated once
Banner has created/matched the person — this is the value to join against
proc 1's `refPersonId`/`sisId`), `personQuery.id`,
`alternativeCredentials[]` (entries with `type: "SLAT"` hold the **Slate ID** —
the most reliable join key back to proc 1/proc 3 rows, more reliable than
parsing `externalId`), `enrollment.{studentType, academicPeriod, academicPrograms,
major, academicLevel, admissionType, applicationType}`, and
`transferJobs[].{runId, runDate, pipeline, log[].{resource, success, error}}`
(log entries can have `success: true` **and** an informational `error` message,
e.g. "Existing application found ... skip creating again" — this is not a
failure. Only `success: false` indicates an actual failure). `submittedOn` and
`targetSystemData` from the OpenAPI schema were not present in the sample —
treat as optional/nullable.

**Columns:** name, externalId, source, status, `person.erpId.identifier`
(Banner ID), SLAT credential (Slate ID), last transfer job's `runDate` +
`pipeline`, last log note (most recent log entry with a non-empty `error`,
labeled as a failure only when that entry's `success` is `false`).
**Filters:** status, source, externalId, email (maps to the `prospect.email`
criteria field).

The sample response is used verbatim as the seed record for the
`src/mocks/applyApplications.js` fixture.

### 3.3 Person-ID File (proc 3)

- `GET /person-id/files?status=&dateFrom=&dateTo=` → `[{ fileName, date,
  status }]` (no levelCode filter).
- `GET /person-id/files/detail?fileName=` → `{ fileName, rows: [{ sisId, refId,
  netId }] }` (`sisId` = Banner Person ID, `refId` = Slate ID, `netId` = user
  email).
- `GET /person-id/files/download?fileName=` → same shape as 3.1's download.

### 3.4 Decisions (proc 4) — already defined by the user

- `GET /decisions/files?levelCode=UG|GR&status=processed|pending|null` →
  `[{ fileName, date, status }]`
- `GET /decisions/files/detail?fileName=&levelCode=` → `{ fileName, rows: [{
  sisId, refId, term, decisionDate, decisionCode, result? }] }`
- `GET /decisions/files/download?fileName=` → same shape as 3.1's download.

## 4. Component & File Structure

```
src/pages/Home.jsx                          - renders <SlateBannerDashboard />
src/components/organisms/Dashboard/
  SlateBannerDashboard.jsx                  - EDS Tabs shell, renders active tab panel
  FileProcessTab.jsx                        - generic: filter bar + file list table
                                               + Drawer + download, driven by config
  ApplyApplicationsTab.jsx                  - flat list table + filter bar, no drawer
  config/
    applicationsTab.js                      - columns/filters/query urls for proc 1
    personIdTab.js                          - same for proc 3
    decisionsTab.js                         - same for proc 4
src/components/molecules/Dashboard/
  DashboardFilterBar.jsx                    - renders Dropdown/DatePicker/TextField
                                               filters from a declarative config array
  FileDetailDrawer.jsx                      - EDS Drawer + AdvancedTable for row
                                               detail, download button in header
src/store/useDashboardStore.js              - Zustand store (see §5)
src/hooks/useMockableEthosQuery.js          - wraps useEthosQuery, resolves a mock
                                               fixture instead of calling the real
                                               endpoint when mocking is enabled
src/mocks/
  applicationsFiles.js / applicationsFileDetail.js
  applyApplications.js
  personIdFiles.js / personIdFileDetail.js
  decisionsFiles.js / decisionsFileDetail.js
  fileDownload.js
```

`SlateBannerDashboardCard.jsx` stays a minimal launcher (title/description only);
no changes needed beyond what already exists.

## 5. State Management

Per project convention, filters and drawer open/close state are UI state and
belong in Zustand (`src/store/useDashboardStore.js`):

```js
{
  activeTab: 'applications' | 'apply' | 'personId' | 'decisions',
  filters: {
    applications: { levelCode: '', status: '' },
    apply: { status: '', source: '', externalId: '', email: '' },
    personId: { status: '', dateFrom: '', dateTo: '' },
    decisions: { levelCode: '', status: '' },
  },
  drawer: { open: false, tab: null, fileName: null },
  setActiveTab(tab),
  setFilter(tab, patch),
  openDrawer(tab, fileName),
  closeDrawer(),
}
```

Only one Drawer is open at a time across the whole dashboard, so a single
`drawer` slot (rather than one per tab) is sufficient.

## 6. Data Flow

- `FileProcessTab` (and `ApplyApplicationsTab`) reads `filters[tab]` from the
  store, builds the list URL via the tab's config, and calls
  `useMockableEthosQuery(['dashboard', tab, 'files', filters], listUrl, mockList,
  options)`.
- Row click on a file → `openDrawer(tab, fileName)`. `FileDetailDrawer` reads
  `drawer` state; when `drawer.open && drawer.tab === tab`, it fetches
  `useMockableEthosQuery(['dashboard', tab, 'files', 'detail', fileName,
  levelCode], detailUrl, mockDetail, { enabled: drawer.open })`.
- Download button (in the file-list row and in the Drawer header) calls
  `useEthosMutation` against the download endpoint; on success, opens `url` in a
  new tab or constructs a `Blob` from `content` + triggers an `<a download>`
  click, depending on which shape the response has.
- `useMockableEthosQuery(queryKey, url, mockData, options)`: if a mocking flag is
  on for that call, `queryFn` resolves `mockData` (optionally after a short
  `setTimeout` to simulate latency) instead of invoking
  `useConfiguredEthosFetch`. Each tab's config controls its own mock flag so
  tabs can be flipped to live data independently as endpoints come online.

## 7. Error & Loading Handling

- List/detail queries: EDS `CircularProgress`/`Backdrop` while loading, EDS
  `Alert` (error variant) on failure, an empty-state message when there are no
  rows.
- Download mutation: inline `Alert` near the action button on failure; button
  shows a spinner while the mutation is pending.

## 8. Testing / Verification

No automated test framework exists in this repo. Verification for this project
is: `npm run lint`, manual QA via `npm start` against the mock fixtures, and a
successful `npm run build-dev`. Adding a test framework is out of scope unless
requested separately.

## 9. Open Assumptions To Confirm Later

- Exact response shape of the download endpoints (`{ url }` vs `{ fileName,
  content, contentType }`) — UI handles both, confirm which when built.
- Full enum of Apply's `status` field (known values so far: `STARTED`,
  `PENDING`, `INTEGRATION_ERROR`, `COMPLETE`) — confirm the complete set once
  more samples are available, for status-badge color mapping.
- Exact field names for `applyStatus`/`bannerAdmissionStatus` on the proc 1
  detail endpoint once you build the join (this spec assumes `person.erpId.identifier`
  + `alternativeCredentials[type=SLAT]` as the join basis).
