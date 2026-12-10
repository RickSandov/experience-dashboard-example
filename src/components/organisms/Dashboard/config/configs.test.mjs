import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIGS, TYPE_ORDER } from './index.js';
import { FILE_TYPES } from '../../../../store/dashboardState.js';
import { mockRowsResponse } from '../../../../mocks/files.js';

const parse = (url) => {
    const [path, query = ''] = url.split('?');
    return { path, params: Object.fromEntries(new URLSearchParams(query)) };
};
const FILTERS = { status: '', receivedFrom: '', receivedTo: '', fileName: '', offset: 0, limit: 25 };

test('one config per file type, in tab order', () => {
    assert.deepEqual(TYPE_ORDER, FILE_TYPES);
    assert.deepEqual(Object.keys(CONFIGS).sort(), [...FILE_TYPES].sort());
    for (const type of FILE_TYPES) assert.equal(CONFIGS[type].type, type);
});

test('listUrl sends the level code and sort order when set', () => {
    assert.deepEqual(parse(CONFIGS.deposits.listUrl({ ...FILTERS, levelCode: 'GR', order: 'asc' })).params, {
        type: 'deposits', levelCode: 'GR', order: 'asc', offset: '0', limit: '25',
    });
});

test('mock list honours the level code filter', () => {
    const files = CONFIGS.applications.mockList({ ...FILTERS, levelCode: 'GR' }).data;
    assert.ok(files.length > 0);
    assert.ok(files.every((file) => file.levelCode === 'GR'));
});

test('only Banner IDs rows hide the Banner data section', () => {
    assert.deepEqual(TYPE_ORDER.filter((type) => !CONFIGS[type].showBannerData), ['bannerIds']);
});

test('row pipelines follow the OpenAPI names', () => {
    assert.deepEqual(TYPE_ORDER.map((type) => parse(CONFIGS[type].rowsUrl('f.csv', {})).path), [
        'slate-applications-pipeline', 'slate-bannerids-pipeline', 'slate-decisions-pipeline', 'slate-deposits-pipeline',
    ]);
});

test('listUrl sends the type and page and omits empty filters', () => {
    assert.deepEqual(parse(CONFIGS.decisions.listUrl(FILTERS)), {
        path: 'slate-banner-files', params: { type: 'decisions', offset: '0', limit: '25' },
    });
});

test('listUrl sends every set filter, encoded', () => {
    const url = CONFIGS.deposits.listUrl({ ...FILTERS, status: 'pending', receivedFrom: '2026-11-01', receivedTo: '2026-11-10', fileName: 'dep & co', offset: 25 });
    assert.ok(url.includes('fileName=dep+%26+co'));
    assert.deepEqual(parse(url).params, {
        type: 'deposits', status: 'pending', receivedFrom: '2026-11-01', receivedTo: '2026-11-10', fileName: 'dep & co', offset: '25', limit: '25',
    });
});

test('rowsUrl sends fileName, the file type, level and status, q and page', () => {
    assert.deepEqual(parse(CONFIGS.applications.rowsUrl('a b.csv', { q: 'Ana', offset: 25, limit: 25, levelCode: 'GR', status: 'pending' })).params, {
        fileName: 'a b.csv', type: 'applications', levelCode: 'GR', status: 'pending', q: 'Ana', offset: '25', limit: '25',
    });
});

test('rowsUrl omits an empty q', () => {
    assert.equal('q' in parse(CONFIGS.applications.rowsUrl('a.csv', { q: '', offset: 0, limit: 25 })).params, false);
});

test('rowsUrl with rowNumber sends the file identity and rowNumber, no search or page', () => {
    assert.deepEqual(parse(CONFIGS.decisions.rowsUrl('d.csv', { rowNumber: 7, offset: 25, q: 'x', levelCode: 'UG', status: 'processed' })).params, {
        fileName: 'd.csv', type: 'decisions', levelCode: 'UG', status: 'processed', rowNumber: '7',
    });
});

test('downloadUrl sends type and fileName', () => {
    assert.deepEqual(parse(CONFIGS.bannerIds.downloadUrl('b.csv')), {
        path: 'slate-banner-file-download', params: { type: 'bannerIds', fileName: 'b.csv' },
    });
});

test('every config starts with the row number, has a result column and unique column ids', () => {
    for (const type of TYPE_ORDER) {
        const ids = CONFIGS[type].rowColumns.map((column) => column.id);
        assert.equal(ids[0], 'rowNumber', type);
        assert.ok(ids.includes('result'), type);
        assert.equal(new Set(ids).size, ids.length, type);
    }
});

test('only decisions and deposits have a match column and a matcher', () => {
    for (const type of TYPE_ORDER) {
        const hasMatch = CONFIGS[type].rowColumns.some((column) => column.id === 'match');
        assert.equal(hasMatch, ['decisions', 'deposits'].includes(type), type);
        assert.equal(typeof CONFIGS[type].matchRow === 'function', hasMatch, type);
    }
});

const rowsOf = (fileName) => mockRowsResponse(fileName, { limit: 50 }).data;
const valueOf = (type, id, row) => CONFIGS[type].rowColumns.find((column) => column.id === id).value(row);

test('applications columns read the file row and the Banner application number', () => {
    const [row] = rowsOf('applications_20261101.csv');
    assert.equal(valueOf('applications', 'name', row), `${row.fileRow.firstName} ${row.fileRow.lastName}`);
    assert.equal(valueOf('applications', 'bannerApplicationNumber', row), row.bannerData.applicationNumber);
    assert.equal(valueOf('applications', 'result', row), row.result.status);
});

test('a column that reads Banner data is empty when the row has none', () => {
    const notFound = rowsOf('applications_20261101.csv').find((row) => row.bannerData === null);
    assert.equal(valueOf('applications', 'bannerApplicationNumber', notFound), '');
});

test('bannerIds columns label sisId as Banner ID and refId as Slate ID', () => {
    const columns = Object.fromEntries(CONFIGS.bannerIds.rowColumns.map((column) => [column.id, column.header]));
    assert.deepEqual([columns.sisId, columns.refId], ['Banner ID', 'Slate ID']);
});

test('decisions matcher finds the ambiguous applicant and copes with missing Banner data', () => {
    const statuses = rowsOf('decisions_20261104.csv').map((row) => CONFIGS.decisions.matchRow(row).status);
    assert.ok(statuses.includes('candidates') && statuses.includes('matched') && statuses.includes('none'));
});

test('deposits matcher finds a clean match and copes with missing Banner data', () => {
    const statuses = rowsOf('deposits_20261106.csv').map((row) => CONFIGS.deposits.matchRow(row).status);
    assert.ok(statuses.includes('matched') && statuses.includes('none'));
});

test('mock handlers answer with the contract shapes for their type', () => {
    const list = CONFIGS.deposits.mockList(FILTERS);
    assert.ok(list.data.length > 0 && list.data.every((file) => file.type === 'deposits'));
    assert.equal(CONFIGS.deposits.mockRows('deposits_20261106.csv', { rowNumber: 2 }).data[0].rowNumber, 2);
    assert.equal(CONFIGS.deposits.mockDownload('deposits_20261106.csv').contentType, 'text/csv');
});

test('mock is on for every endpoint until the pipelines exist', () => {
    for (const type of TYPE_ORDER) assert.deepEqual(CONFIGS[type].mock, { list: true, rows: true, download: true }, type);
});

test('decisions and deposits expose their Banner records as a list, empty without Banner data', () => {
    const [decision] = rowsOf('decisions_20261104.csv');
    assert.equal(CONFIGS.decisions.bannerRecords(decision), decision.bannerData.SARADAP);
    const [deposit] = rowsOf('deposits_20261106.csv');
    assert.equal(CONFIGS.deposits.bannerRecords(deposit), deposit.bannerData);
    assert.deepEqual(CONFIGS.decisions.bannerRecords({ bannerData: null }), []);
    assert.deepEqual(CONFIGS.deposits.bannerRecords({ bannerData: null }), []);
});

test('Banner record columns start with the fields the matchers compare', () => {
    assert.deepEqual(CONFIGS.decisions.bannerRecordColumns.slice(0, 3), ['applNo', 'termCodeEntry', 'sarappdApdcCode']);
    assert.deepEqual(CONFIGS.deposits.bannerRecordColumns.slice(0, 5), ['receiptNumber', 'termCode', 'detailCodeDeposit', 'amount', 'releaseDate']);
});

test('applications and bannerIds have no Banner record list', () => {
    assert.equal(CONFIGS.applications.bannerRecords, undefined);
    assert.equal(CONFIGS.bannerIds.bannerRecords, undefined);
});

test('every URL is a bare pipeline name, as authenticatedEthosFetch expects (no leading slash)', () => {
    for (const type of TYPE_ORDER) {
        const config = CONFIGS[type];
        for (const url of [config.listUrl(FILTERS), config.rowsUrl('f.csv', {}), config.rowsUrl('f.csv', { rowNumber: 1 }), config.downloadUrl('f.csv')]) {
            assert.match(url, /^slate-[a-z-]+\?/, url);
        }
    }
});
