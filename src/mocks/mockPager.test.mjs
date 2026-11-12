import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageFiles, pageRows } from './mockPager.js';

const file = (fileName, type, status, receivedAt, levelCode = 'UG') => ({ fileName, type, status, receivedAt, processedAt: null, totalRows: 1, levelCode });
const FILES = [
    file('apps_1.csv', 'applications', 'processed', '2026-11-01T10:00:00Z'),
    file('apps_2.csv', 'applications', 'pending', '2026-11-03T10:00:00Z', 'GR'),
    file('apps_3.csv', 'applications', 'processed', '2026-11-05T23:59:00Z'),
    file('dec_1.csv', 'decisions', 'processed', '2026-11-02T10:00:00Z'),
];
const names = (page) => page.data.map((f) => f.fileName);

test('pageFiles keeps only the requested type, newest first', () => {
    assert.deepEqual(names(pageFiles(FILES, { type: 'applications' })), ['apps_3.csv', 'apps_2.csv', 'apps_1.csv']);
});

test('pageFiles filters by level code', () => {
    assert.deepEqual(names(pageFiles(FILES, { type: 'applications', levelCode: 'GR' })), ['apps_2.csv']);
    assert.deepEqual(names(pageFiles(FILES, { type: 'applications', levelCode: 'UG' })), ['apps_3.csv', 'apps_1.csv']);
});

test('pageFiles sorts by receivedAt ascending with order=asc, descending otherwise', () => {
    assert.deepEqual(names(pageFiles(FILES, { type: 'applications', order: 'asc' })), ['apps_1.csv', 'apps_2.csv', 'apps_3.csv']);
    assert.deepEqual(names(pageFiles(FILES, { type: 'applications', order: 'desc' })), ['apps_3.csv', 'apps_2.csv', 'apps_1.csv']);
});

test('pageFiles filters by status', () => {
    assert.deepEqual(names(pageFiles(FILES, { type: 'applications', status: 'pending' })), ['apps_2.csv']);
});

test('pageFiles date range is inclusive on both ends by calendar day', () => {
    const page = pageFiles(FILES, { type: 'applications', receivedFrom: '2026-11-03', receivedTo: '2026-11-05' });
    assert.deepEqual(names(page), ['apps_3.csv', 'apps_2.csv']);
});

test('pageFiles filters by file name, ignoring case', () => {
    assert.deepEqual(names(pageFiles(FILES, { type: 'applications', fileName: 'APPS_1' })), ['apps_1.csv']);
});

test('pageFiles slices by offset and limit and reports the full total', () => {
    const page = pageFiles(FILES, { type: 'applications', offset: 1, limit: 1 });
    assert.deepEqual({ total: page.total, offset: page.offset, limit: page.limit, names: names(page) }, { total: 3, offset: 1, limit: 1, names: ['apps_2.csv'] });
});

test('pageFiles defaults to offset 0 and limit 25, and caps limit at 50', () => {
    assert.deepEqual([pageFiles(FILES, { type: 'decisions' }).offset, pageFiles(FILES, { type: 'decisions' }).limit], [0, 25]);
    assert.equal(pageFiles(FILES, { type: 'decisions', limit: 500 }).limit, 50);
});

const row = (rowNumber, fileRow) => ({ rowNumber, fileRow, bannerData: null, result: { status: 'processed', message: null } });
const ROWS = [
    row(1, { sisId: '910000001', refPersonId: '100000001', applicationId: '500000001', firstName: 'Ana', lastName: 'Rivera' }),
    row(2, { sisId: '910000002', refPersonId: '100000002', applicationId: '500000002', firstName: 'Ben', lastName: 'Okafor' }),
    row(3, { sisId: '910000003', refId: '100000003', firstName: 'Cleo', lastName: 'Nakamura' }),
];
const FILE = FILES[0];
const numbers = (page) => page.data.map((r) => r.rowNumber);

test('pageRows returns the file summary with every row by default', () => {
    const page = pageRows(FILE, ROWS, {});
    assert.deepEqual({ file: page.file, total: page.total, offset: page.offset, limit: page.limit, rows: numbers(page) }, { file: FILE, total: 3, offset: 0, limit: 25, rows: [1, 2, 3] });
});

test('pageRows q matches sisId, refPersonId, refId, applicationId and names, ignoring case', () => {
    assert.deepEqual(numbers(pageRows(FILE, ROWS, { q: '910000002' })), [2]);
    assert.deepEqual(numbers(pageRows(FILE, ROWS, { q: '100000001' })), [1]);
    assert.deepEqual(numbers(pageRows(FILE, ROWS, { q: '100000003' })), [3]);
    assert.deepEqual(numbers(pageRows(FILE, ROWS, { q: '500000002' })), [2]);
    assert.deepEqual(numbers(pageRows(FILE, ROWS, { q: 'okaFOR' })), [2]);
    assert.deepEqual(numbers(pageRows(FILE, ROWS, { q: 'cleo' })), [3]);
});

test('pageRows q does not match other fields', () => {
    const rows = [row(1, { sisId: '1', intendedMajor: 'AT32' })];
    assert.equal(pageRows(FILE, rows, { q: 'AT32' }).total, 0);
});

test('pageRows total counts every q match before slicing', () => {
    const page = pageRows(FILE, ROWS, { q: '9100', offset: 1, limit: 1 });
    assert.deepEqual({ total: page.total, rows: numbers(page) }, { total: 3, rows: [2] });
});

test('pageRows rowNumber returns that single row and ignores offset and q', () => {
    const page = pageRows(FILE, ROWS, { rowNumber: 3, offset: 2, q: 'nobody' });
    assert.deepEqual({ total: page.total, rows: numbers(page) }, { total: 1, rows: [3] });
});

test('pageRows accepts rowNumber as a route string', () => {
    assert.deepEqual(numbers(pageRows(FILE, ROWS, { rowNumber: '2' })), [2]);
});

test('pageRows out-of-range rowNumber returns no data', () => {
    const page = pageRows(FILE, ROWS, { rowNumber: 9999 });
    assert.deepEqual({ total: page.total, rows: numbers(page) }, { total: 0, rows: [] });
});
