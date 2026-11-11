import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_VALUE, formatDateTime, displayValue } from './format.js';

test('a missing date shows the empty placeholder', () => {
    assert.equal(formatDateTime(null), EMPTY_VALUE);
    assert.equal(formatDateTime(''), EMPTY_VALUE);
});

test('an unparseable date is shown as received instead of Invalid Date', () => {
    assert.equal(formatDateTime('20261110'), '20261110');
});

test('a valid ISO date is formatted for the locale', () => {
    const iso = '2026-11-01T08:00:00Z';
    assert.equal(formatDateTime(iso), new Date(iso).toLocaleString());
});

test('displayValue shows the placeholder only for empty values', () => {
    assert.deepEqual([displayValue(''), displayValue(null), displayValue(undefined), displayValue(0), displayValue('UG')], [EMPTY_VALUE, EMPTY_VALUE, EMPTY_VALUE, '0', 'UG']);
});
