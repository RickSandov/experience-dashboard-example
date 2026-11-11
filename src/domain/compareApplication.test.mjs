import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareApplication } from './compareApplication.js';

const fileRow = {
    applTerm: '202820', studentType: 'B', admitType: '01', residence: 'R', level: 'UG',
    academicProgram: 'BS', degree: 'BS', college: 'NE', campus: 'U', intendedMajor: 'AT32',
};

const banner = () => ({
    applicationTermCode: '202820', studentTypeCode: 'B', admitCode: '01', residencyCode: 'R',
    curricula: [{
        levelCode: 'UG', program: 'BS', degreeCode: 'BS', collegeCode: 'NE', campusCode: 'U',
        fieldsOfStudy: [
            { fieldOfStudyType: 'MINOR', fieldOfStudyCode: 'MN01' },
            { fieldOfStudyType: 'MAJOR', fieldOfStudyCode: 'AT32' },
        ],
    }],
});

const byField = (rows) => Object.fromEntries(rows.map((row) => [row.field, row]));

test('compares the ten key fields in a fixed order', () => {
    assert.deepEqual(compareApplication(fileRow, banner()).map((row) => row.field), [
        'applTerm', 'studentType', 'admitType', 'residence', 'level',
        'academicProgram', 'degree', 'college', 'campus', 'intendedMajor',
    ]);
});

test('identical values are not flagged', () => {
    assert.deepEqual(compareApplication(fileRow, banner()).filter((row) => row.differs), []);
});

test('a changed major is flagged with both values', () => {
    const changed = banner();
    changed.curricula[0].fieldsOfStudy[1].fieldOfStudyCode = 'BIO1';
    const major = byField(compareApplication(fileRow, changed)).intendedMajor;
    assert.deepEqual({ fileValue: major.fileValue, bannerValue: major.bannerValue, differs: major.differs }, { fileValue: 'AT32', bannerValue: 'BIO1', differs: true });
});

test('the major comes from the MAJOR field of study, not the first one', () => {
    assert.equal(byField(compareApplication(fileRow, banner())).intendedMajor.bannerValue, 'AT32');
});

test('a changed top-level code is flagged', () => {
    assert.equal(byField(compareApplication(fileRow, { ...banner(), admitCode: '02' })).admitType.differs, true);
});

test('surrounding whitespace is not a difference', () => {
    assert.equal(byField(compareApplication({ ...fileRow, campus: ' U ' }, banner())).campus.differs, false);
});

test('a value missing in Banner is flagged', () => {
    assert.deepEqual(byField(compareApplication(fileRow, { ...banner(), curricula: [] })).level, {
        field: 'level', label: 'Level', fileValue: 'UG', bannerValue: '', differs: true,
    });
});

test('null banner data gives no comparison', () => {
    assert.deepEqual(compareApplication(fileRow, null), []);
});
