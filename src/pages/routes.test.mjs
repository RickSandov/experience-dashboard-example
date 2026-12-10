import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FILE_ROUTE, ROW_ROUTE, filePath, rowPath, encodeSegment, decodeSegment, readRowsQuery, rowsSearch, readFileContext, contextSearch } from './routes.js';

test('route patterns follow the spec', () => {
    assert.equal(FILE_ROUTE, '/files/:type/:fileName');
    assert.equal(ROW_ROUTE, '/files/:type/:fileName/rows/:rowNumber');
});

test('filePath puts the file name in one segment with no percent signs', () => {
    assert.equal(filePath('decisions', 'dec 1/a#b%.csv'), '/files/decisions/dec~201~2Fa~23b~25.csv');
});

test('rowPath appends the row number', () => {
    assert.equal(rowPath('deposits', 'd.csv', 7), '/files/deposits/d.csv/rows/7');
});

// history v4 runs decodeURI on every pathname it stores and pushes; a segment must
// survive that unchanged and then decode back to the original name.
const NAMES = ['d 1.csv', 'a%2Fb.csv', '50%20off.csv', '100%.csv', 'x/y#z?.csv', 'Ríos & co.csv', 'tilde~7E~.csv', 'a~20b.csv', 'plain.csv'];

test('encoded segments survive history v4 decodeURI unchanged', () => {
    for (const name of NAMES) assert.equal(decodeURI(encodeSegment(name)), encodeSegment(name), name);
});

test('decodeSegment(encodeSegment(name)) returns the original name', () => {
    for (const name of NAMES) assert.equal(decodeSegment(encodeSegment(name)), name, name);
});

test('decodeSegment returns hand-typed invalid input as is and treats undefined as empty', () => {
    assert.equal(decodeSegment('bad~zz'), 'bad~zz');
    assert.equal(decodeSegment(undefined), '');
});

test('readRowsQuery reads q, offset and limit with defaults', () => {
    assert.deepEqual(readRowsQuery('?q=Ana&offset=25&limit=50'), { q: 'Ana', offset: 25, limit: 50, levelCode: '', status: '' });
    assert.deepEqual(readRowsQuery(''), { q: '', offset: 0, limit: 25, levelCode: '', status: '' });
});

test('readRowsQuery ignores invalid numbers', () => {
    assert.deepEqual(readRowsQuery('?offset=-5&limit=abc'), { q: '', offset: 0, limit: 25, levelCode: '', status: '' });
    assert.deepEqual(readRowsQuery('?offset=2.5&limit=0'), { q: '', offset: 0, limit: 25, levelCode: '', status: '' });
});

test('rowsSearch writes only non-default values', () => {
    assert.equal(rowsSearch({ q: '', offset: 0, limit: 25 }), '');
    assert.equal(rowsSearch({ q: 'ana b', offset: 25, limit: 25 }), '?q=ana+b&offset=25');
    assert.equal(rowsSearch({ q: '', offset: 0, limit: 50 }), '?limit=50');
});

test('rowsSearch and readRowsQuery round-trip', () => {
    const query = { q: 'Ríos & co', offset: 50, limit: 50, levelCode: 'UG', status: 'processed' };
    assert.deepEqual(readRowsQuery(rowsSearch(query)), query);
});

test('readRowsQuery ignores a fractional limit', () => {
    assert.equal(readRowsQuery('?limit=2.5').limit, 25);
});

test('readFileContext reads the file level and status from the query', () => {
    assert.deepEqual(readFileContext('?levelCode=GR&status=pending&q=x'), { levelCode: 'GR', status: 'pending' });
});

test('readFileContext drops unknown values and missing keys', () => {
    assert.deepEqual(readFileContext('?levelCode=XX&status=done'), { levelCode: '', status: '' });
    assert.deepEqual(readFileContext(''), { levelCode: '', status: '' });
});

test('contextSearch writes level and status, skipping empty ones', () => {
    assert.equal(contextSearch({ levelCode: 'UG', status: 'processed' }), '?levelCode=UG&status=processed');
    assert.equal(contextSearch({ levelCode: 'GR', status: '' }), '?levelCode=GR');
    assert.equal(contextSearch({}), '');
});

test('rowsSearch keeps the file context next to q and the page', () => {
    assert.equal(rowsSearch({ q: 'ana', offset: 25, limit: 25, levelCode: 'GR', status: 'pending' }), '?levelCode=GR&status=pending&q=ana&offset=25');
});

test('file context accepts the pipeline status in any case and sends it lowercase', () => {
    assert.equal(contextSearch({ levelCode: 'GR', status: 'Processed' }), '?levelCode=GR&status=processed');
    assert.deepEqual(readFileContext('?levelCode=gr&status=PENDING'), { levelCode: 'GR', status: 'pending' });
});
