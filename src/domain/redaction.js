/**
 * PII fields that must never be rendered, even if a response includes them (spec D9).
 * The backend is expected to omit them; this is the UI-side second guard.
 */
export const REDACTED_FIELDS = Object.freeze(['ssn', 'birthdate']);

/**
 * Returns a shallow copy of `obj` without any REDACTED_FIELDS key.
 * null/undefined are returned unchanged.
 * @param {object|null|undefined} obj
 * @returns {object|null|undefined}
 */
export function redact(obj) {
    if (obj == null) return obj;
    return Object.fromEntries(
        Object.entries(obj).filter(([key]) => !REDACTED_FIELDS.includes(key)),
    );
}
