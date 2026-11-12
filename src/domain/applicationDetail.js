import { groupApplicationFields, SCHOOL_COLUMNS } from './applicationFieldGroups.js';
import { compareApplication } from './compareApplication.js';
import { displayValue } from './format.js';
import { fieldText, recordColumns } from './rowDetail.js';

/*
 * View model of the applications row detail page (spec § RowDetailPage, Applications):
 * a Banner tab first, then one tab per file field group, so every fileRow field shows.
 */

const SUMMARY_FIRST = Object.freeze([
    'bannerId', 'applicationNumber', 'applicationTermCode', 'applicationStatusCode', 'applicationStatusDate',
    'applicationDecisionCode', 'applicationDecisionDate', 'admitCode', 'studentTypeCode', 'residencyCode',
    'outstandingRequirement', 'admissionApplicationsId', 'id',
]);
const CURRICULUM_FIRST = Object.freeze([
    'priorityNo', 'curriculaTermCode', 'termCodeCatalog', 'levelCode', 'levelDesc', 'program', 'programDesc',
    'degreeCode', 'degreeDesc', 'collegeCode', 'collegeDesc', 'campusCode', 'campusDesc',
]);
const FIELD_OF_STUDY_FIRST = Object.freeze([
    'fieldOfStudyType', 'fieldOfStudyCode', 'fieldOfStudyDesc', 'fieldOfStudyPriorityNo', 'fieldOfStudyTermCode',
    'departmentCode', 'departmentDesc',
]);

/**
 * Tabs: Banner, then every field group of the file row (Other last, only when needed).
 * Group tabs carry their [field, text] entries; redacted fields are already gone.
 * @param {Record<string, string>} fileRow
 * @returns {{ key: string, label: string, entries?: [string, string][] }[]}
 */
export const applicationTabs = (fileRow) => [
    { key: 'banner', label: 'Banner' },
    ...groupApplicationFields(fileRow).map(({ key, label, entries }) => ({
        key,
        label,
        entries: entries.map(([field, value]) => [field, fieldText(value, field)]),
    })),
];

/**
 * [field, text] pairs of the Banner admission application: key fields first, then every
 * other field except the curricula (shown as their own table). Redacted fields excluded.
 * @param {object} banner - BannerAdmissionApplication
 * @returns {[string, string][]}
 */
export const applicationSummaryEntries = (banner) => recordColumns([banner], SUMMARY_FIRST)
    .filter((key) => key !== 'curricula')
    .map((key) => [key, fieldText(banner[key], key)]);

/** Columns of the curricula table: every curriculum field except the nested fields of study. */
export const curriculumColumns = (curricula) => recordColumns(curricula, CURRICULUM_FIRST).filter((key) => key !== 'fieldsOfStudy');

/** Columns of a fields-of-study table: every field, type and code first. */
export const fieldOfStudyColumns = (fieldsOfStudy) => recordColumns(fieldsOfStudy, FIELD_OF_STUDY_FIRST);

/**
 * The five school blocks of an applications row as table rows, in SCHOOL_COLUMNS order.
 * All five are returned, empty or not, so every column of the file is visible.
 * @param {Record<string, string>} fileRow
 * @returns {{ number: number, cells: string[] }[]}
 */
export const schoolRows = (fileRow) => [1, 2, 3, 4, 5].map((number) => ({
    number,
    cells: SCHOOL_COLUMNS.map(({ suffix }) => displayValue(fileRow?.[`school${number}${suffix}`])),
}));

/** How many compared fields differ between the file row and Banner (0 without Banner data). */
export const differenceCount = (fileRow, banner) => compareApplication(fileRow, banner).filter((item) => item.differs).length;
