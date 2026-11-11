import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statusLabelType } from './statusLabelType.js';

test('tones map to the StatusLabel types shown in the EDS examples', () => {
    assert.deepEqual(
        ['success', 'error', 'warning', 'info', 'neutral'].map(statusLabelType),
        ['success', 'error', 'pending', 'pending', 'draft'],
    );
});

test('an unknown tone falls back to draft', () => {
    assert.equal(statusLabelType('purple'), 'draft');
    assert.equal(statusLabelType(undefined), 'draft');
});

test('inherited object keys are not treated as tones', () => {
    assert.equal(statusLabelType('toString'), 'draft');
});
