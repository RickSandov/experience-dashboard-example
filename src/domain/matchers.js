/**
 * Infers which Banner record a decisions/deposits file row was applied to (spec D5,
 * § Matchers). The UI highlights the returned indexes but always renders every record,
 * so these rules can be tuned after user feedback without hiding data.
 *
 * Result for both matchers:
 * - `matched`    exactly one candidate also matches on value → that index
 * - `candidates` several candidates match on value → those indexes; none matches on
 *                value → every candidate index (same term and key)
 * - `none`       no candidate, or no Banner records at all
 */

function match(records, isCandidate, isExact) {
    const candidates = (records ?? [])
        .map((record, index) => ({ record, index }))
        .filter(({ record }) => isCandidate(record));
    if (candidates.length === 0) return { status: 'none', indexes: [] };
    const exact = candidates.filter(({ record }) => isExact(record));
    if (exact.length === 1) return { status: 'matched', indexes: [exact[0].index] };
    const indexes = (exact.length > 1 ? exact : candidates).map(({ index }) => index);
    return { status: 'candidates', indexes };
}

const datePart = (value) => String(value ?? '').slice(0, 10);

/**
 * Candidates: SARADAP records whose termCodeEntry equals the row term.
 * Exact: a candidate whose sarappdApdcCode equals the row decisionCode.
 * @param {{ term: string, decisionCode: string }} fileRow
 * @param {Array<{ termCodeEntry: string, sarappdApdcCode: string }>|null} saradapList
 * @returns {{ status: 'matched'|'candidates'|'none', indexes: number[] }}
 */
export function matchDecision(fileRow, saradapList) {
    return match(
        saradapList,
        (record) => record.termCodeEntry === fileRow.term,
        (record) => record.sarappdApdcCode === fileRow.decisionCode,
    );
}

/**
 * Candidates: deposits with termCode equal to applTerm and the same detailCodeDeposit.
 * Exact: a candidate with the same numeric amount and the same release date (date part).
 * @param {{ applTerm: string, detailCodeDeposit: string, amount: string, releaseDate: string }} fileRow
 * @param {Array<{ termCode: string, detailCodeDeposit: string, amount: string, releaseDate: string }>|null} deposits
 * @returns {{ status: 'matched'|'candidates'|'none', indexes: number[] }}
 */
export function matchDeposit(fileRow, deposits) {
    return match(
        deposits,
        (record) => record.termCode === fileRow.applTerm && record.detailCodeDeposit === fileRow.detailCodeDeposit,
        (record) => Number(record.amount) === Number(fileRow.amount)
            && datePart(record.releaseDate) === datePart(fileRow.releaseDate),
    );
}

const MATCH_LABELS = Object.freeze({ matched: 'Matched', candidates: 'Candidates', none: 'No match' });

/** Display label for a matcher status; an unknown status is shown as is. */
export const matchLabel = (status) => (Object.hasOwn(MATCH_LABELS, status ?? '') ? MATCH_LABELS[status] : String(status));
