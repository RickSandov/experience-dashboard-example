import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rowAlert, emptyBannerMessage, recordColumns, keyValueEntries, matchMarker, fieldText } from './rowDetail.js';
import { EMPTY_VALUE } from './format.js';

test('rowAlert: error and notFound are errors, mismatch is a warning, with the backend message', () => {
    assert.deepEqual(rowAlert({ status: 'error', message: 'Banner API timed out.' }), { alertType: 'error', text: 'Banner API timed out.' });
    assert.deepEqual(rowAlert({ status: 'notFound', message: 'No deposit.' }), { alertType: 'error', text: 'No deposit.' });
    assert.deepEqual(rowAlert({ status: 'mismatch', message: 'Code differs.' }), { alertType: 'warning', text: 'Code differs.' });
});

test('rowAlert: a default text when the backend sends no message', () => {
    assert.equal(rowAlert({ status: 'notFound', message: null }).text, 'The record was not found in Banner.');
    assert.equal(rowAlert({ status: 'error' }).text, 'Banner returned an error for this row.');
    assert.equal(rowAlert({ status: 'mismatch' }).text, 'Banner data differs from the file.');
});

test('rowAlert: no alert for processed, pending, unknown or missing results', () => {
    assert.deepEqual(['processed', 'pending', 'retrying'].map((status) => rowAlert({ status })), [null, null, null]);
    assert.equal(rowAlert(undefined), null);
});

test('emptyBannerMessage explains a pending file differently from a missing record', () => {
    assert.equal(emptyBannerMessage('pending'), 'This file has not been processed yet, so there is no Banner data.');
    assert.equal(emptyBannerMessage('notFound'), 'Banner returned no data for this row.');
});

test('recordColumns lists preferred keys first, then every other key found, without duplicates', () => {
    const records = [{ b: 1, a: 2 }, { c: 3, a: 4 }];
    assert.deepEqual(recordColumns(records, ['a', 'z', 'b']), ['a', 'b', 'c']);
});

test('recordColumns of no records is empty', () => {
    assert.deepEqual(recordColumns([], ['a']), []);
    assert.deepEqual(recordColumns(null, ['a']), []);
});

test('keyValueEntries shows every key, formats empties and nested values, and drops redacted fields', () => {
    const entries = keyValueEntries({ sisId: '1', empty: '', ssn: '000000000', nested: { a: 1 }, list: [1, 2], zero: 0 });
    assert.deepEqual(entries, [
        ['sisId', '1'], ['empty', EMPTY_VALUE], ['nested', '{"a":1}'], ['list', '[1,2]'], ['zero', '0'],
    ]);
});

test('keyValueEntries of null is empty', () => {
    assert.deepEqual(keyValueEntries(null), []);
});

test('matchMarker labels the matched record and candidates, nothing for the rest', () => {
    assert.deepEqual(matchMarker({ status: 'matched', indexes: [1] }, 1), { text: 'Matched', type: 'success' });
    assert.deepEqual(matchMarker({ status: 'candidates', indexes: [0, 2] }, 2), { text: 'Candidate', type: 'pending' });
    assert.equal(matchMarker({ status: 'candidates', indexes: [0, 2] }, 1), null);
    assert.equal(matchMarker({ status: 'none', indexes: [] }, 0), null);
});

test('rowAlert ignores inherited object keys as statuses', () => {
    assert.equal(rowAlert({ status: 'toString' }), null);
});

test('recordColumns never lists a redacted field, whatever its case', () => {
    assert.deepEqual(recordColumns([{ ssn: '1', BirthDate: '2', termCode: '3' }], ['ssn', 'termCode']), ['termCode']);
});

test('keyValueEntries hides redacted fields inside nested values', () => {
    assert.deepEqual(keyValueEntries({ person: { birthDate: 'x', name: 'Ann' } }), [['person', '{"name":"Ann"}']]);
});

test('fieldText shows nested values as JSON without redacted fields, primitives as display text', async () => {
    const { fieldText } = await import('./rowDetail.js');
    assert.deepEqual([fieldText({ SSN: '1', a: 2 }), fieldText(''), fieldText('ADU1')], ['{"a":2}', EMPTY_VALUE, 'ADU1']);
});

test('fieldText shows ISO dates readably and keeps other values as received', () => {
    assert.equal(fieldText('2026-11-09'), 'Nov 9, 2026');
    assert.equal(fieldText('202820'), '202820');
});

test('fieldText reads compact Slate dates only in fields named like a date', () => {
    assert.equal(fieldText('20261102', 'applStatusDate'), 'Nov 2, 2026');
    assert.equal(fieldText('20261102', 'sisId'), '20261102');
});

test('keyValueEntries formats dates by field name', () => {
    assert.deepEqual(keyValueEntries({ decisionDate: '20261110', term: '202820' }), [['decisionDate', 'Nov 10, 2026'], ['term', '202820']]);
});
