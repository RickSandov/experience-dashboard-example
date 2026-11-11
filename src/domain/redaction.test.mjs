import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REDACTED_FIELDS, redact } from './redaction.js';

test('REDACTED_FIELDS lists ssn and birthdate', () => {
    assert.deepEqual([...REDACTED_FIELDS].sort(), ['birthdate', 'ssn']);
});

test('redact drops ssn and birthdate and keeps every other key', () => {
    const row = { sisId: '1', ssn: '000000000', birthdate: '20090109', firstName: 'Ann' };
    assert.deepEqual(redact(row), { sisId: '1', firstName: 'Ann' });
});

test('redact does not mutate its input', () => {
    const row = { ssn: '000000000', sisId: '1' };
    redact(row);
    assert.equal(row.ssn, '000000000');
});

test('redact returns null and undefined unchanged', () => {
    assert.equal(redact(null), null);
    assert.equal(redact(undefined), undefined);
});
