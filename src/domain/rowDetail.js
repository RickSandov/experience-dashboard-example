import { isRedactedKey, redactDeep } from './redaction.js';
import { displayValue, formatDate } from './format.js';

const ROW_ALERTS = Object.freeze({
    error: { alertType: 'error', fallback: 'Banner returned an error for this row.' },
    notFound: { alertType: 'error', fallback: 'The record was not found in Banner.' },
    mismatch: { alertType: 'warning', fallback: 'Banner data differs from the file.' },
});

/**
 * Alert for a row result (spec § RowDetailPage): error and notFound as errors, mismatch
 * as a warning, using the backend message when there is one. Other statuses: null.
 * @param {{ status?: string, message?: string|null }|undefined} result
 * @returns {{ alertType: 'error'|'warning', text: string }|null}
 */
export function rowAlert(result) {
    const status = result?.status ?? '';
    if (!Object.hasOwn(ROW_ALERTS, status)) return null;
    const { alertType, fallback } = ROW_ALERTS[status];
    return { alertType, text: result.message || fallback };
}

/** Text for a row without Banner data. */
export const emptyBannerMessage = (status) => (status === 'pending'
    ? 'This file has not been processed yet, so there is no Banner data.'
    : 'Banner returned no data for this row.');

/**
 * Columns for a table of Banner records: the preferred keys that occur first, then every
 * other key found in any record, so no Banner field is hidden (spec D5). Redacted fields
 * are never listed (D9).
 * @param {object[]|null} records
 * @param {string[]} preferred
 * @returns {string[]}
 */
export function recordColumns(records, preferred) {
    const found = new Set((records ?? []).flatMap((record) => Object.keys(record)).filter((key) => !isRedactedKey(key)));
    const first = preferred.filter((key) => found.has(key));
    return [...first, ...[...found].filter((key) => !first.includes(key))];
}

const DATE_FIELD = /date/i;

/**
 * Text for one field value: nested values as JSON without redacted fields, dates readable
 * (formatDate; Slate's compact YYYYMMDD only when `key` names a date field), others via
 * displayValue.
 * @param {unknown} value
 * @param {string} [key] - field name
 */
export function fieldText(value, key) {
    if (value !== null && typeof value === 'object') return JSON.stringify(redactDeep(value));
    return formatDate(value, { compact: DATE_FIELD.test(key ?? '') }) ?? displayValue(value);
}

/**
 * [key, text] pairs of an object for a key/value table, in key order, without redacted
 * fields at any depth. Nested objects and arrays are shown as JSON.
 * @param {object|null} obj
 * @returns {[string, string][]}
 */
export const keyValueEntries = (obj) => Object.entries(redactDeep(obj) ?? {}).map(([key, value]) => [key, fieldText(value, key)]);

/**
 * StatusLabel props marking a Banner record in a matcher result: the matched record or a
 * candidate; null for records the matcher did not pick.
 * @param {{ status: string, indexes: number[] }} match
 * @param {number} index
 * @returns {{ text: string, type: 'success'|'pending' }|null}
 */
export function matchMarker(match, index) {
    if (!match.indexes.includes(index)) return null;
    return match.status === 'matched' ? { text: 'Matched', type: 'success' } : { text: 'Candidate', type: 'pending' };
}
