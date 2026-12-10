/**
 * Display data for row result statuses and file statuses. `tone` is semantic; the UI
 * maps it to EDS styling. The backend may add statuses later, so unknown values fall
 * back to a neutral view that shows the raw value (spec D4).
 */
export const RESULT_STATUS = Object.freeze({
    pending: Object.freeze({ label: 'Pending', tone: 'info' }),
    processed: Object.freeze({ label: 'Processed', tone: 'success' }),
    notFound: Object.freeze({ label: 'Not found in Banner', tone: 'error' }),
    mismatch: Object.freeze({ label: 'Mismatch', tone: 'warning' }),
    error: Object.freeze({ label: 'Error', tone: 'error' }),
});

/**
 * @param {string|null|undefined} status
 * @returns {{ label: string, tone: 'info'|'success'|'warning'|'error'|'neutral' }}
 */
export function resultStatusView(status) {
    // Case-insensitive: the files pipeline may send "Processed".
    const wanted = String(status ?? '').trim().toLowerCase();
    const key = Object.keys(RESULT_STATUS).find((name) => name.toLowerCase() === wanted);
    if (key) return { ...RESULT_STATUS[key] };
    return { label: status ? String(status) : 'Unknown', tone: 'neutral' };
}
