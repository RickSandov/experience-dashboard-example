import { test } from 'node:test';
import assert from 'node:assert/strict';
import appsHeader from './__fixtures__/appsHeader.js';
import { REDACTED_FIELDS } from './redaction.js';
import {
    APPLICATION_FIELD_GROUPS,
    SCHOOL_COLUMNS,
    groupApplicationFields,
} from './applicationFieldGroups.js';

const listedFields = APPLICATION_FIELD_GROUPS.flatMap((group) => group.fields);

test('groups come in the spec order', () => {
    assert.deepEqual(
        APPLICATION_FIELD_GROUPS.map((group) => group.key),
        ['identity', 'contact', 'family', 'application', 'aidEvents', 'schools', 'institution'],
    );
});

test('no field is listed in more than one group', () => {
    const duplicates = listedFields.filter((field, index) => listedFields.indexOf(field) !== index);
    assert.deepEqual(duplicates, []);
});

test('every apps.csv header except redacted fields is listed in a group', () => {
    const missing = appsHeader.filter(
        (field) => !REDACTED_FIELDS.includes(field) && !listedFields.includes(field),
    );
    assert.deepEqual(missing, []);
});

test('no group lists a redacted field', () => {
    assert.deepEqual(listedFields.filter((field) => REDACTED_FIELDS.includes(field)), []);
});

test('the schools group holds school1..5 for every SCHOOL_COLUMNS suffix', () => {
    const schools = APPLICATION_FIELD_GROUPS.find((group) => group.key === 'schools');
    const expected = [1, 2, 3, 4, 5].flatMap((n) => SCHOOL_COLUMNS.map(({ suffix }) => `school${n}${suffix}`));
    assert.deepEqual([...schools.fields].sort(), [...expected].sort());
});

test('groupApplicationFields shows every header of a full row exactly once, minus redacted fields', () => {
    const row = Object.fromEntries(appsHeader.map((field) => [field, `v-${field}`]));
    const groups = groupApplicationFields(row);
    const shown = groups.flatMap((group) => group.entries.map(([field]) => field));
    const expected = appsHeader.filter((field) => !REDACTED_FIELDS.includes(field));
    assert.equal(shown.length, expected.length);
    assert.deepEqual([...shown].sort(), [...expected].sort());
    assert.equal(groups.some((group) => group.key === 'other'), false);
});

test('groupApplicationFields keeps the row value next to its field', () => {
    const groups = groupApplicationFields({ firstName: 'Ann' });
    const identity = groups.find((group) => group.key === 'identity');
    assert.deepEqual(identity.entries.find(([field]) => field === 'firstName'), ['firstName', 'Ann']);
});

test('groupApplicationFields puts unknown keys in a trailing other group', () => {
    const groups = groupApplicationFields({ firstName: 'Ann', brandNewSlateColumn: 'x' });
    const last = groups[groups.length - 1];
    assert.equal(last.key, 'other');
    assert.deepEqual(last.entries, [['brandNewSlateColumn', 'x']]);
});

test('groupApplicationFields never shows redacted fields, even in other', () => {
    const groups = groupApplicationFields({ ssn: '000000000', birthdate: '20090109', sisId: '1' });
    const shown = groups.flatMap((group) => group.entries.map(([field]) => field));
    assert.deepEqual(shown.filter((field) => REDACTED_FIELDS.includes(field)), []);
    assert.equal(groups.some((group) => group.key === 'other'), false);
});

test('groupApplicationFields shows listed fields missing from the row as empty', () => {
    const groups = groupApplicationFields({});
    const identity = groups.find((group) => group.key === 'identity');
    assert.deepEqual(identity.entries.find(([field]) => field === 'sisId'), ['sisId', '']);
});
