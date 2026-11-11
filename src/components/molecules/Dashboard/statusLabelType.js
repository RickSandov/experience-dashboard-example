/**
 * Maps a semantic status tone (src/domain/resultStatus.js) to an EDS StatusLabel `type`.
 * Only the types used in src/components/examples are relied on: success, error, pending, draft.
 */
const TONE_TO_TYPE = Object.freeze({
    success: 'success',
    error: 'error',
    warning: 'pending',
    info: 'pending',
    neutral: 'draft',
});

export const statusLabelType = (tone) => (Object.hasOwn(TONE_TO_TYPE, tone ?? '') ? TONE_TO_TYPE[tone] : 'draft');
