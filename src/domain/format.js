/** Placeholder for empty cells. */
export const EMPTY_VALUE = '—';

/** Locale date-time for an ISO string; empty → placeholder; unparseable → shown as received. */
export function formatDateTime(value) {
    if (!value) return EMPTY_VALUE;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

/** Cell text: the placeholder for '', null or undefined; everything else as a string. */
export const displayValue = (value) => (value === '' || value == null ? EMPTY_VALUE : String(value));
