import { test } from 'node:test';
import assert from 'node:assert/strict';
import { processedAtOf } from './fileSummary.js';

const RECEIVED = '2026-11-10T08:00:00Z';

test('processedAtOf: a processed file without processedAt uses receivedAt', () => {
    assert.equal(processedAtOf({ status: 'processed', receivedAt: RECEIVED, processedAt: '' }), RECEIVED);
    assert.equal(processedAtOf({ status: 'processed', receivedAt: RECEIVED }), RECEIVED);
    assert.equal(processedAtOf({ status: 'processed', receivedAt: RECEIVED, processedAt: null }), RECEIVED);
});

test('processedAtOf: a processed file keeps its own processedAt when sent', () => {
    assert.equal(processedAtOf({ status: 'processed', receivedAt: RECEIVED, processedAt: '2026-11-11T09:00:00Z' }), '2026-11-11T09:00:00Z');
});

test('processedAtOf: a pending file has no processed date', () => {
    assert.equal(processedAtOf({ status: 'pending', receivedAt: RECEIVED, processedAt: '2026-11-11T09:00:00Z' }), null);
    assert.equal(processedAtOf(null), null);
});

test('processedAtOf: status is read in any case', () => {
    assert.equal(processedAtOf({ status: 'Processed', receivedAt: RECEIVED }), RECEIVED);
});
