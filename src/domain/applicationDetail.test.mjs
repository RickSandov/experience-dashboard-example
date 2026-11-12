import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applicationTabs, applicationSummaryEntries, curriculumColumns, fieldOfStudyColumns, schoolRows, differenceCount } from './applicationDetail.js';
import { APPLICATION_FIELD_GROUPS, SCHOOL_COLUMNS } from './applicationFieldGroups.js';
import { EMPTY_VALUE } from './format.js';
import { mockRowsResponse } from '../mocks/files.js';

const [row] = mockRowsResponse('applications_20261101.csv', { rowNumber: 1 }).data;

test('tabs: Banner first, then every field group in order', () => {
    assert.deepEqual(applicationTabs(row.fileRow).map((tab) => tab.key), ['banner', ...APPLICATION_FIELD_GROUPS.map((group) => group.key)]);
});

test('tabs: Other comes last, only when the row has unlisted fields', () => {
    const tabs = applicationTabs({ ...row.fileRow, newSlateColumn: 'x' });
    assert.deepEqual(tabs[tabs.length - 1], { key: 'other', label: 'Other', entries: [['newSlateColumn', 'x']] });
});

test('tabs: group entries carry display text, empty values as the placeholder', () => {
    const identity = applicationTabs({ sisId: '9', casId: '' }).find((tab) => tab.key === 'identity');
    assert.deepEqual(identity.entries.slice(0, 4), [['sisId', '9'], ['refPersonId', EMPTY_VALUE], ['applicationId', EMPTY_VALUE], ['casId', EMPTY_VALUE]]);
});

test('summary: key Banner fields first, then every other scalar field, never curricula', () => {
    const keys = applicationSummaryEntries(row.bannerData).map(([key]) => key);
    assert.deepEqual(keys.slice(0, 4), ['bannerId', 'applicationNumber', 'applicationTermCode', 'applicationStatusCode']);
    assert.ok(keys.includes('admissionApplicationsId') && keys.includes('id'));
    assert.equal(keys.includes('curricula'), false);
    assert.equal(new Set(keys).size, keys.length);
});

test('summary: redacted Banner fields are never listed', () => {
    assert.deepEqual(applicationSummaryEntries({ bannerId: '1', birthDate: 'x' }), [['bannerId', '1']]);
});

test('curriculum columns list every curriculum field except the nested fields of study', () => {
    const columns = curriculumColumns(row.bannerData.curricula);
    assert.equal(columns[0], 'priorityNo');
    assert.equal(columns.includes('fieldsOfStudy'), false);
    assert.ok(columns.includes('programDesc') && columns.includes('campusDesc'));
});

test('field of study columns start with type and code', () => {
    assert.deepEqual(fieldOfStudyColumns(row.bannerData.curricula[0].fieldsOfStudy).slice(0, 3), ['fieldOfStudyType', 'fieldOfStudyCode', 'fieldOfStudyDesc']);
});

test('schools: always five rows with every column, empty values as the placeholder', () => {
    const rows = schoolRows({ school1Institution: 'Example High School', school1Type: 'H', school3Code: '0001' });
    assert.equal(rows.length, 5);
    assert.deepEqual(rows.map((school) => school.number), [1, 2, 3, 4, 5]);
    assert.deepEqual(rows[0].cells.slice(0, 3), ['Example High School', 'H', EMPTY_VALUE]);
    assert.equal(rows[2].cells[2], '0001');
    assert.ok(rows.every((school) => school.cells.length === SCHOOL_COLUMNS.length));
});

test('differenceCount counts the compared fields that differ', () => {
    const mismatch = mockRowsResponse('applications_20261101.csv', { rowNumber: 3 }).data[0];
    assert.equal(differenceCount(mismatch.fileRow, mismatch.bannerData), 1);
    assert.equal(differenceCount(row.fileRow, row.bannerData), 0);
    assert.equal(differenceCount(row.fileRow, null), 0);
});

test('acceptance: a full apps.csv row shows all 154 non-redacted fields across the tabs, each once', async () => {
    const { default: appsHeader } = await import('./__fixtures__/appsHeader.js');
    const fullRow = Object.fromEntries(appsHeader.map((field) => [field, `v-${field}`]));
    const shown = applicationTabs(fullRow).flatMap((tab) => (tab.entries ?? []).map(([field]) => field));
    assert.equal(shown.length, 154);
    assert.equal(new Set(shown).size, 154);
    assert.deepEqual(shown.filter((field) => ['ssn', 'birthdate'].includes(field)), []);
});

test('tabs: compact Slate dates in date fields are shown readably', () => {
    const application = applicationTabs({ applStatusDate: '20261102' }).find((tab) => tab.key === 'application');
    assert.deepEqual(application.entries.find(([field]) => field === 'applStatusDate'), ['applStatusDate', 'Nov 2, 2026']);
});
