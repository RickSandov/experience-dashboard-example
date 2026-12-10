import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resultStatusView } from './resultStatus.js';

test('known statuses map to their label and tone', () => {
    assert.deepEqual(resultStatusView('pending'), { label: 'Pending', tone: 'info' });
    assert.deepEqual(resultStatusView('processed'), { label: 'Processed', tone: 'success' });
    assert.deepEqual(resultStatusView('notFound'), { label: 'Not found in Banner', tone: 'error' });
    assert.deepEqual(resultStatusView('mismatch'), { label: 'Mismatch', tone: 'warning' });
    assert.deepEqual(resultStatusView('error'), { label: 'Error', tone: 'error' });
});

test('an unknown status is neutral and keeps the raw value as label', () => {
    assert.deepEqual(resultStatusView('weird'), { label: 'weird', tone: 'neutral' });
});

test('a missing status is neutral and labelled Unknown', () => {
    assert.deepEqual(resultStatusView(undefined), { label: 'Unknown', tone: 'neutral' });
    assert.deepEqual(resultStatusView(''), { label: 'Unknown', tone: 'neutral' });
});

test('inherited object keys are not treated as known statuses', () => {
    assert.deepEqual(resultStatusView('toString'), { label: 'toString', tone: 'neutral' });
});

test('resultStatusView matches statuses in any case', () => {
    assert.deepEqual(resultStatusView('Processed'), resultStatusView('processed'));
    assert.deepEqual(resultStatusView('NOTFOUND'), resultStatusView('notFound'));
});
