import { mockPerson } from './mockPeople.js';

const saradap = (termCodeEntry, sarappdApdcCode, applNo) => ({
    applNo, applDate: '2026-10-09T21:14:40.000+0000', termCodeEntry,
    apstCode: 'D', stvapstDesc: 'Decision Made', sarappdApdcCode, stvapdcDesc: sarappdApdcCode === '00' ? 'Applicant accepted' : 'Other decision',
    admtCode: '01', stvadmtDesc: 'New Applicant', stypCode: 'B', stvstypDesc: 'New Freshman',
    resdCode: 'R', stvresdDesc: 'Resident', fullPartInd: 'F', fullpartDesc: 'Full Time', reqDocInd: 'Y',
});

/**
 * Rows of a processed decisions file. Every person also has an older application in
 * another term. Variety by position (1-based, mod 6): 2 two applications in the same term
 * (ambiguous), 3 notFound, 4 error, 5 mismatch (Banner code differs), 0 unknown status.
 */
export function decisionsRows(seed, count) {
    return Array.from({ length: count }, (_, index) => {
        const rowNumber = index + 1;
        const person = mockPerson(seed + rowNumber);
        const fileRow = { sisId: person.sisId, refId: person.refId, term: '202820', decisionDate: '20261110', decisionCode: '00' };
        const older = saradap('202740', 'AD', '1');
        const kind = rowNumber % 6;
        if (kind === 2) return { rowNumber, fileRow, bannerData: { SARADAP: [older, saradap('202820', '00', '2'), saradap('202820', '00', '3')] }, result: { status: 'processed', message: null } };
        if (kind === 3) return { rowNumber, fileRow, bannerData: null, result: { status: 'notFound', message: 'Person not found in Banner.' } };
        if (kind === 4) return { rowNumber, fileRow, bannerData: null, result: { status: 'error', message: 'Banner API returned 500.' } };
        if (kind === 5) return { rowNumber, fileRow, bannerData: { SARADAP: [older, saradap('202820', 'WL', '2')] }, result: { status: 'mismatch', message: 'Decision code in Banner differs from the file.' } };
        const status = kind === 0 ? 'retrying' : 'processed';
        return { rowNumber, fileRow, bannerData: { SARADAP: [older, saradap('202820', '00', '2')] }, result: { status, message: null } };
    });
}
