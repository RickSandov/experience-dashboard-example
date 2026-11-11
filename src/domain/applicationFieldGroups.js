import { redact } from './redaction.js';

/** Column suffixes of the school1..school5 blocks, in display order. */
export const SCHOOL_COLUMNS = Object.freeze([
    { suffix: 'Institution', label: 'Institution' },
    { suffix: 'Type', label: 'Type' },
    { suffix: 'Code', label: 'Code' },
    { suffix: 'From', label: 'From' },
    { suffix: 'To', label: 'To' },
    { suffix: 'Degree', label: 'Degree' },
    { suffix: 'DegreeDate', label: 'Degree date' },
]);

const range = (count) => Array.from({ length: count }, (_, index) => index + 1);
const parentFields = (n) => ['Type', 'FirstName', 'MiddleName', 'LastName', 'Prefix', 'Deceased', 'EmailAddress']
    .map((suffix) => `parent${n}${suffix}`);
const addressFields = (prefix) => ['Street1', 'Street2', 'Street3', 'City', 'Region', 'Postal', 'Country']
    .map((suffix) => `${prefix}${suffix}`);

/**
 * Tabs of the applications row detail page (spec § RowDetailPage). Every Slate
 * applications column belongs to exactly one group; ssn and birthdate are never listed.
 */
export const APPLICATION_FIELD_GROUPS = Object.freeze([
    {
        key: 'identity',
        label: 'Identity',
        fields: [
            'sisId', 'refPersonId', 'applicationId', 'casId', 'une_user_id',
            'nameType', 'prefix', 'firstName', 'middleName', 'lastName', 'otherLastName', 'suffix', 'preferred',
            'gender', 'genderMarker', 'genderIdentity', 'pronoun',
            'hispanic', 'race', 'citizenshipStatus', 'primaryCitizenship',
            'birthCity', 'birthState', 'birthCountry', 'deceased', 'deceasedDate',
        ],
    },
    {
        key: 'contact',
        label: 'Contact',
        fields: ['emailAddress', 'primaryPhone', 'mobilePhone', ...addressFields('permanent'), ...addressFields('mailing')],
    },
    {
        key: 'family',
        label: 'Family',
        fields: [...parentFields(1), ...parentFields(2), 'firstGen'],
    },
    {
        key: 'application',
        label: 'Application',
        fields: [
            'applSubmitted', 'applTerm', 'studentType', 'academicProgram', 'level', 'intendedMajor',
            'department', 'campus', 'college', 'degree', 'concentration', 'site',
            'applStatus', 'applStatusDate', 'admitType', 'fullPartTime', 'residence', 'housing',
            'detailCode1', 'detailCode2',
        ],
    },
    {
        key: 'aidEvents',
        label: 'Aid & events',
        fields: [
            'faMeritAwardAmount', 'faTransferGPA', 'highSchoolGPA', 'gradVantage', 'usArmedForceStatus',
            'honorsCollegeOffered', 'honorsCollegeOfferAccepted', 'honorsCollegeOfferDeclined',
            'openHouseDate', 'campusVisitDate', 'acceptedStudentDayDate',
        ],
    },
    {
        key: 'schools',
        label: 'Schools',
        fields: range(5).flatMap((n) => SCHOOL_COLUMNS.map(({ suffix }) => `school${n}${suffix}`)),
    },
    {
        key: 'institution',
        label: 'Institution fields',
        fields: [...range(10).map((n) => `instFlag${n}`), ...range(20).map((n) => `instData${n}`)],
    },
].map((group) => Object.freeze({ ...group, fields: Object.freeze(group.fields) })));

const LISTED_FIELDS = new Set(APPLICATION_FIELD_GROUPS.flatMap((group) => group.fields));

/**
 * Splits an applications fileRow into the display groups. Listed fields missing from
 * the row show as ''. Unlisted keys go to a trailing `other` group (omitted when empty)
 * so new Slate columns are never hidden. Redacted fields are dropped first.
 * @param {Record<string, string>} fileRow
 * @returns {{ key: string, label: string, entries: [string, string][] }[]}
 */
export function groupApplicationFields(fileRow) {
    const row = redact(fileRow) ?? {};
    const groups = APPLICATION_FIELD_GROUPS.map(({ key, label, fields }) => ({
        key,
        label,
        entries: fields.map((field) => [field, row[field] ?? '']),
    }));
    const otherEntries = Object.entries(row).filter(([field]) => !LISTED_FIELDS.has(field));
    if (otherEntries.length > 0) {
        groups.push({ key: 'other', label: 'Other', entries: otherEntries });
    }
    return groups;
}
