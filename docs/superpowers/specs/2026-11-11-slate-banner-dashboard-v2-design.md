# Slate-Banner File Dashboard v2 — Design Spec

Date: 2026-11-11
Status: Approved 2026-11-11
Supersedes: [2026-09-25-slate-banner-dashboard-design.md](2026-09-25-slate-banner-dashboard-design.md)
API contract: [docs/api/slate-banner-pipelines.openapi.yaml](../../api/slate-banner-pipelines.openapi.yaml)

## Goal

Give Slate-Banner integration admins a read-only view of every file exchanged
between Slate and Banner: which files exist and whether they are `pending` or
`processed`, and, for each row of a file, what Banner holds for that record, so
they can tell whether the record was loaded correctly.

The integration, in order:

1. **Applications** (Slate → Banner): person data plus the program applied to.
   Each row creates or updates one Banner admission application.
2. **Banner IDs** (Banner → Slate): the Banner ID assigned to each Slate app ID.
3. **Decisions** (Slate → Banner): a decision saved on the admission application.
4. **Deposits** (Slate → Banner): a deposit saved in Banner.

An applicant may apply to several programs, so one person can have several
admission applications, decisions and deposits.

## Non-goals

- Retry or reprocess actions. The dashboard is read-only.
- Building the backend pipelines. The user owns them; this spec only fixes
  their contract.
- KPI or summary widgets across files.
- Per-file success and error counts in the file list. Computing them takes two
  Banner API calls per row, so the list stays metadata-only.
- Filtering a file's rows by result status. With server pagination, the
  backend only looks up Banner for the requested page.
- Showing `ssn` or `birthdate` anywhere.

## Decisions

| # | Decision | Why | Cost if wrong |
|---|---|---|---|
| D1 | Revise the existing code in place: keep `useMockableEthosQuery`, tab configs, `useFileDownload` and the Zustand store, and replace the drawer with routed pages. | The patterns already fit; the user asked for improvements everywhere. | Low |
| D2 | Tabs: Applications, Banner IDs, Decisions, Deposits. Drop Apply Applications. | User decision. | — |
| D3 | File detail and row detail are routed pages with breadcrumbs, not drawers. | About 156 application columns need room, and URLs can be shared. | Low |
| D4 | The backend sets `result.status` on each row. The UI never derives success on its own and renders unknown values as a neutral chip. | The user owns the Banner logic; returning `bannerData` already means the row was processed. | Low |
| D5 | Decisions and deposits: the UI infers which Banner record matches the file row (pure functions in `src/domain/matchers.js`), highlights it, and **always shows every Banner record returned**. | User decision: infer now, adjust after user feedback. | Low (one function per type) |
| D6 | Pagination is server-side for both the file list and file rows (`offset`/`limit`, default 25). The backend makes Banner calls only for the requested page. Confirmed by the user. | Two Banner calls per row; up to about 150 application rows and about 260 decision rows per file. | Medium: no whole-file result counts (see Non-goals) |
| D7 | The row search `q` runs on the backend against `fileRow` **before** any Banner call. | Cheap, and it makes a large file navigable. | Low |
| D8 | Rows of a `pending` file open normally with `bannerData: null` and `result.status: "pending"`. The backend does not call Banner for them. | User decision (pending files can be opened); a Banner lookup before processing would be misleading. | Low |
| D9 | PII: the backend never sends `ssn` or `birthdate`. The UI also drops them in a `REDACTED_FIELDS` filter, as a second guard. | User decision. | — |
| D10 | Download returns the original file with the `ssn` and `birthdate` values blanked (headers and column order kept) in every row. | User decision; keeps D9 true for downloads too. | — |
| D12 | The Banner IDs `fileRow` is `{ sisId (Banner ID), refId (Slate ID), netId }`, taken from the existing Person-ID mock. There is no sample, so the UI treats `bannerData` as optional and generic: it is shown as key and value pairs when present, and `result.status` comes from the backend as for every other type. | User confirmed the row shape; there is no Banner lookup defined yet. | Low |
| D13 | Every file has a `levelCode` (GR, UG). The list takes `levelCode` and `order` (`desc` or `asc` by `receivedAt`, default `desc`) as backend params. The Banner IDs row page shows only the file row (no Banner section). Dates show as `Nov 10, 2026, 8:00 AM`; Banner midnight-UTC values and date-only values show as the day alone; Slate `YYYYMMDD` values are read as dates only in fields named `*Date`. | User request 2026-11-11. `levelCode` is a file-level attribute (ruling: one level per file; if files mix levels, it moves to the rows endpoint). | Medium |
| D14 | `FileSummary` is `{ fileName, type, status, levelCode, receivedAt, fileSizeKb }` (the live files pipeline, 2026-12-10). The list shows File size (KB → KB/MB/GB) instead of Processed and Rows. Level and Status have no "All" option; the list opens on Graduate (`GR`) and Pending, so both params are always sent. | User request. | Low |
| D15 | Rows pipelines also receive the open file's `type`, `levelCode` and `status`. Level and status come from the list entry; file and row links carry them as `?levelCode=&status=` (`src/pages/routes.js` file context) so they survive reloads; unknown values are dropped. | User request (2026-12-10). | Low |
| D16 | The list and the file header show Processed again: `processedAt` when sent, otherwise `receivedAt` for processed files (they land in the folder once processed); pending files show the placeholder. `src/domain/fileSummary.js`. | User request (2026-12-10). | Low |
| D11 | Each row has a stable `rowNumber` (1-based, header excluded). The row page fetches `rowNumber=N` instead of relying on the cache. | Deep links and reloads work. | Low |

## Design

### Routes (react-router-dom v5)

| Path | Page | Breadcrumbs |
|---|---|---|
| `/` | `DashboardPage`: tabs plus the file list | — |
| `/files/:type/:fileName` | `FileDetailPage`: file header plus the rows table | Dashboard › {Type} › {fileName} |
| `/files/:type/:fileName/rows/:rowNumber` | `RowDetailPage` | Dashboard › {Type} › {fileName} › Row {n} |

`:type` ∈ `applications | bannerIds | decisions | deposits`. `fileName` is
encoded with `encodeSegment` (`src/pages/routes.js`): `encodeURIComponent` with `~` in
place of `%`, because history v4 runs `decodeURI` on pathnames and would corrupt names
like `a%2Fb.csv`. The "{Type}" crumb goes back to `/` with that tab active (active
tab is stored in Zustand).

### DashboardPage

- EDS `Tabs`, one per type.
- Backend filter bar (EDS `Grid`, full-width controls: 1 per line on phones, 2 on
  small, 3 on medium, one row from large): `levelCode` (GR, UG), `status`
  (pending, processed), `receivedFrom` / `receivedTo` (`DatePicker`), and a file
  name `TextField`.
- `AdvancedTable` columns: File name (link) · Level · Received · Processed · Status
  (`StatusLabel`) · File size · Download action. Column filters run in the browser on the
  loaded page (`initialState.showColumnFilters`; the `showColumnFilters` prop would
  turn on `manualFiltering`). Only Received sorts, and its sort is the backend
  `order` (`manualSorting`, `onSortingChange`).
- `Pagination` sits below the table.

### FileDetailPage

- Header: file name, status chip, received and processed dates, total rows, and
  a Download button.
- Search field (`q`) and a paginated rows table. Columns come from the type
  config:
  - **applications:** # · Application ID · Ref person ID · SIS ID · Name ·
    Term · Program · Major · Level · Result · Banner appl. no.
  - **bannerIds:** # · Banner ID (`sisId`) · Slate ID (`refId`) · Net ID · Result
  - **decisions:** # · SIS ID · Ref ID · Term · Decision code · Decision date ·
    Result · Match (`matched | candidates | none`)
  - **deposits:** # · SIS ID · Term · Amount · Deposit code · Payment code ·
    Release date · Result · Match
- Clicking a row navigates to the row detail page.

### RowDetailPage

The header shows the result chip and `result.message` (EDS `Alert` when the
status is `error`, `notFound` or `mismatch`), then the tabs below. **The first
tab is always Banner.**

**Applications:**

- **Banner** tab: the admission application summary (bannerId,
  applicationNumber, term, status code and date, decision code and date,
  admitCode, studentTypeCode, residencyCode, outstandingRequirement), the
  `curricula` table with nested `fieldsOfStudy`, and a **File vs Banner**
  comparison for key fields (term, studentType/admitType, residence,
  level, program, degree, college, campus, major → fieldOfStudy). Fields that
  differ are flagged.
- File tabs, defined in `src/domain/applicationFieldGroups.js`, so that **every
  `fileRow` key is shown exactly once**:
  - Identity: IDs (sisId, refPersonId, applicationId, casId, une_user_id), name fields, gender and pronoun, ethnicity, citizenship, birthplace, deceased
  - Contact: email, phones, permanent and mailing addresses
  - Family: parent1*, parent2*, firstGen
  - Application: applSubmitted, applTerm, studentType, academicProgram, level, intendedMajor, department, campus, college, degree, concentration, site, applStatus, applStatusDate, admitType, fullPartTime, residence, housing, detailCode1, detailCode2
  - Aid & events: faMeritAwardAmount, faTransferGPA, highSchoolGPA, gradVantage, usArmedForceStatus, honorsCollege*, openHouseDate, campusVisitDate, acceptedStudentDayDate
  - Schools: school1–5 as a five-row table (Institution, Type, Code, From, To, Degree, Degree date)
  - Institution fields: instFlag1–10, instData1–20
  - **Other**: any key not listed above, so new Slate columns are never hidden

**Decisions, deposits, Banner IDs:** no tabs (few fields). A Banner section comes
first: every SARADAP record or deposit, each field as a column, with a leading Match
column marking the matched record or the candidates (Banner IDs: no Banner section, D13). The file row follows as key and value pairs.

### Matchers (`src/domain/matchers.js`, pure)

- `matchDecision(fileRow, saradapList)` → `{ status, indexes }`
  - The candidates are the SARADAP records with `termCodeEntry === fileRow.term`.
  - Status is `matched` when exactly one candidate also has
    `sarappdApdcCode === fileRow.decisionCode`.
  - Status is `candidates` when there are several candidates (all are
    highlighted).
  - Status is `none` when there are no candidates.
- `matchDeposit(fileRow, deposits)` → the same shape.
  - The candidates are deposits with `termCode === applTerm` and the same
    `detailCodeDeposit`.
  - Status is `matched` when exactly one candidate also has the same numeric
    `amount` and the same `releaseDate` (date part).

### State

Zustand (`useDashboardStore`):
`{ activeTab, filters[type]: { levelCode, status, receivedFrom, receivedTo, fileName, order, offset, limit }, setActiveTab, setFilter, setOffset }`.
The `drawer` slot is removed. The file page's `q` and `offset` live in the URL
query (`?q=&offset=`) so a link reopens the same page.

### Data flow

- Every call goes through `useMockableEthosQuery`. Each tab config holds its
  `mock` flag per endpoint, so endpoints can switch to live one at a time.
- Query keys:
  - `['files', type, filters]`
  - `['fileRows', type, fileName, q, offset, limit]`
  - `['fileRow', type, fileName, rowNumber]`
- The download uses the existing `useFileDownload`. The response shape is fixed
  to `{ fileName, contentType, content }` (text); the `url` branch is removed.

### Errors and loading

- `CircularProgress` while loading.
- An `Alert` (error) with the message on failure.
- An empty state when there are no files or no rows.
- An unknown `result.status` renders as a neutral chip showing the raw value.
- A row page whose `rowNumber` is out of range shows "Row not found" plus a
  breadcrumb back.

## Data and migrations

None. The UI has no persistence. Mocks are rewritten from the provided samples
with fictitious values and no `ssn` or `birthdate`.

## Interfaces

The full contract is in the OpenAPI file. Pipeline names are provisional;
change them in `src/components/organisms/Dashboard/config/*.js`.

| Pipeline (GET) | Params | Returns |
|---|---|---|
| `slate-banner-files` | `type`*, `status`, `receivedFrom`, `receivedTo`, `fileName`, `offset`, `limit` | `{ total, offset, limit, data: FileSummary[] }` |
| `slate-applications-pipeline` | `fileName`*, `q`, `offset`, `limit`, `rowNumber` | `FileRowsResponse<ApplicationRow, ApplicationBanner \| null>` |
| `slate-bannerids-pipeline` | same | `FileRowsResponse<{ sisId, refId, netId }, object \| null>` |
| `slate-decisions-pipeline` | same | `FileRowsResponse<DecisionRow, { SARADAP: Saradap[] } \| null>` |
| `slate-deposits-pipeline` | same | `FileRowsResponse<DepositRow, Deposit[] \| null>` |
| `slate-banner-file-download` | `type`*, `fileName`* | `{ fileName, contentType, content }` |

```ts
FileSummary = { fileName, type, status: 'pending'|'processed',
                receivedAt: ISO, processedAt: ISO|null, totalRows: number|null }
FileRowsResponse<R,B> = { file: FileSummary, total, offset, limit,
                          data: { rowNumber, fileRow: R, bannerData: B,
                                  result: { status: 'pending'|'processed'|'notFound'|'mismatch'|'error',
                                            message: string|null } }[] }
```

With `rowNumber` set, `data` holds at most one item and `offset` and `limit`
are ignored. `q` matches `sisId`, `refPersonId`/`refId`, `applicationId`,
`firstName` and `lastName`, case-insensitively.

No operation writes state, so no input × branch table is needed.

## Test strategy

- `node --test` (already used for the store; no new dependencies) on pure
  modules:
  - matchers: every branch of each, plus string and number `amount`.
  - `applicationFieldGroups`: every column of the real `apps.csv` header lands
    in exactly one group or in Other, and never in `ssn` or `birthdate`.
  - the `REDACTED_FIELDS` filter.
  - the store.
- `npm run lint` and `npm run build-dev` pass.
- Manual QA with `npm start` on mocks:
  - every tab, filter and page
  - the breadcrumbs
  - a deep link reload
  - a pending file
  - `notFound`, `error`, ambiguous-decision and unknown-status rows
  - an out-of-range row

## Risks

- Several SARADAP records for the same term make a decision ambiguous. The UI
  shows `candidates` instead of guessing.
- Banner latency: a 25-row page costs about 50 Banner calls on the backend.
  `limit` is capped at 50.

## Open questions

None. The Banner IDs `bannerData` shape (D12) will be added when a sample exists.
