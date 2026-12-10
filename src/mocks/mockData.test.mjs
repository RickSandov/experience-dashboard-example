import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOCK_FILES, mockRowsFor } from './files.js';
import { mockDownload } from './fileDownload.js';
import { REDACTED_FIELDS } from '../domain/redaction.js';
import appsHeader from '../domain/__fixtures__/appsHeader.js';
import { APPLICATION_FIELD_GROUPS } from '../domain/applicationFieldGroups.js';
import { matchDecision, matchDeposit } from '../domain/matchers.js';
import { compareApplication } from '../domain/compareApplication.js';

const TYPES = ['applications', 'bannerIds', 'decisions', 'deposits'];
const filesOf = (type) => MOCK_FILES.filter((file) => file.type === type);
const processedRows = (type) => filesOf(type).filter((f) => f.status === 'processed').flatMap((f) => mockRowsFor(f));

test('every type has at least one pending and one processed file', () => {
    for (const type of TYPES) {
        const statuses = filesOf(type).map((file) => file.status);
        assert.ok(statuses.includes('pending') && statuses.includes('processed'), type);
    }
});

test('file names are unique', () => {
    const fileNames = MOCK_FILES.map((file) => file.fileName);
    assert.equal(new Set(fileNames).size, fileNames.length);
});

test('totalRows equals the generated row count and rowNumbers run 1..n', () => {
    for (const file of MOCK_FILES) {
        const rows = mockRowsFor(file);
        assert.equal(rows.length, file.totalRows, file.fileName);
        assert.deepEqual(rows.map((r) => r.rowNumber), rows.map((_, i) => i + 1), file.fileName);
    }
});

test('rows of pending files are pending with no banner data', () => {
    for (const file of MOCK_FILES.filter((f) => f.status === 'pending')) {
        for (const row of mockRowsFor(file)) {
            assert.deepEqual([row.bannerData, row.result.status], [null, 'pending'], file.fileName);
        }
    }
});

test('no mock row carries a redacted field', () => {
    for (const file of MOCK_FILES) {
        for (const row of mockRowsFor(file)) {
            assert.deepEqual(Object.keys(row.fileRow).filter((k) => REDACTED_FIELDS.includes(k)), [], file.fileName);
        }
    }
});

const csvCells = (line) => line.slice(1, -1).split('","');

test('applications download keeps every original column in order, with redacted values blank (D10)', () => {
    for (const file of filesOf('applications')) {
        const [header, ...lines] = mockDownload(file.fileName).content.trim().split('\n');
        assert.deepEqual(csvCells(header), appsHeader, file.fileName);
        const redactedIndexes = REDACTED_FIELDS.map((field) => appsHeader.indexOf(field));
        for (const line of lines) {
            const cells = csvCells(line);
            assert.equal(cells.length, appsHeader.length, file.fileName);
            assert.deepEqual(redactedIndexes.map((index) => cells[index]), ['', ''], file.fileName);
        }
    }
});

test('applications download keeps the row values under their own columns', () => {
    const [file] = filesOf('applications');
    const [header, firstLine] = mockDownload(file.fileName).content.trim().split('\n');
    const columns = csvCells(header);
    const cells = csvCells(firstLine);
    const [firstRow] = mockRowsFor(file);
    assert.equal(cells[columns.indexOf('sisId')], firstRow.fileRow.sisId);
    assert.equal(cells[columns.indexOf('intendedMajor')], firstRow.fileRow.intendedMajor);
});

test('processed rows cover every known result status plus an unknown one', () => {
    for (const type of ['applications', 'decisions', 'deposits']) {
        const statuses = new Set(processedRows(type).map((r) => r.result.status));
        for (const expected of ['processed', 'notFound', 'mismatch', 'error']) assert.ok(statuses.has(expected), `${type} ${expected}`);
        assert.ok([...statuses].some((s) => !['processed', 'notFound', 'mismatch', 'error', 'pending'].includes(s)), `${type} unknown`);
    }
});

test('application rows fill every grouped field', () => {
    const fields = APPLICATION_FIELD_GROUPS.flatMap((group) => group.fields);
    const [first] = processedRows('applications');
    assert.deepEqual(fields.filter((field) => !(field in first.fileRow)), []);
});

test('one applications file has more than one page of rows', () => {
    assert.ok(filesOf('applications').some((file) => file.totalRows > 25));
});

test('a mismatch application row differs from Banner on the major', () => {
    const mismatch = processedRows('applications').find((r) => r.result.status === 'mismatch');
    const major = compareApplication(mismatch.fileRow, mismatch.bannerData).find((c) => c.field === 'intendedMajor');
    assert.equal(major.differs, true);
});

test('processed application rows match Banner on every compared field', () => {
    for (const row of processedRows('applications').filter((r) => r.result.status === 'processed')) {
        assert.deepEqual(compareApplication(row.fileRow, row.bannerData).filter((c) => c.differs), [], `row ${row.rowNumber}`);
    }
});

test('decisions include a clean match', () => {
    const results = processedRows('decisions').filter((r) => r.bannerData).map((r) => matchDecision(r.fileRow, r.bannerData.SARADAP).status);
    assert.ok(results.includes('matched'));
});

test('decisions include a person with two applications in the same term (ambiguous)', () => {
    const results = processedRows('decisions').filter((r) => r.bannerData).map((r) => matchDecision(r.fileRow, r.bannerData.SARADAP));
    assert.ok(results.some((m) => m.status === 'candidates' && m.indexes.length >= 2));
});

test('deposits include a clean match and an amount that only matches as a candidate', () => {
    const results = processedRows('deposits').filter((r) => r.bannerData).map((r) => matchDeposit(r.fileRow, r.bannerData).status);
    assert.ok(results.includes('candidates') && results.includes('matched'));
});

test('mockDownload returns the OpenAPI download shape with one CSV line per row', () => {
    const file = filesOf('decisions')[0];
    const download = mockDownload(file.fileName);
    assert.equal(download.fileName, file.fileName);
    assert.equal(download.contentType, 'text/csv');
    assert.equal(download.content.trim().split('\n').length, file.totalRows + 1);
});

test('mockListResponse pages API-shaped files without mock-only keys', async () => {
    const { mockListResponse } = await import('./files.js');
    const page = mockListResponse({ type: 'applications', limit: 2 });
    assert.deepEqual({ total: page.total, count: page.data.length }, { total: 3, count: 2 });
    assert.deepEqual(Object.keys(page.data[0]).sort(), ['fileSizeKb', 'filename', 'levelCode', 'receivedAt', 'status', 'type']);
    assert.ok(page.data.every((file) => Number.isInteger(file.fileSizeKb) && file.fileSizeKb > 0));
});

test('mockRowsResponse pages a file and returns its API-shaped summary', async () => {
    const { mockRowsResponse } = await import('./files.js');
    const page = mockRowsResponse('applications_20261101.csv', { offset: 25 });
    assert.deepEqual({ total: page.total, rows: page.data.map((r) => r.rowNumber) }, { total: 32, rows: [26, 27, 28, 29, 30, 31, 32] });
    assert.equal('seed' in page.file, false);
});

test('mockRowsResponse rejects an unknown file like the API 404', async () => {
    const { mockRowsResponse } = await import('./files.js');
    assert.throws(() => mockRowsResponse('nope.csv', {}), /File not found: nope.csv/);
});

test('the default list view (Graduate, Pending) has a file for every type', async () => {
    const { mockListResponse } = await import('./files.js');
    for (const type of TYPES) {
        assert.ok(mockListResponse({ type, levelCode: 'GR', status: 'pending' }).total > 0, type);
    }
});
