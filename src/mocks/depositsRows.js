import { mockPerson } from './mockPeople.js';

const deposit = (receiptNumber, termCode, amount, releaseDate) => ({
    receiptNumber, termCode, amount, depositBalance: amount, detailCodeDeposit: 'ADU1', detailCodePayment: 'DCOP',
    desc: 'Admission Deposit', effectiveDate: '2026-11-10T13:00:47.000+0000', entryDate: '2026-11-10T13:00:47.000+0000',
    releaseDate: `${releaseDate}T00:00:00.000+0000`, autoReleaseInd: 'Y', acctFeedInd: 'F', createSource: 'Banner',
});

/**
 * Rows of a processed deposits file. Some people also hold a deposit from another term.
 * Variety by position (1-based, mod 6): 2 amount differs (mismatch), 3 notFound,
 * 4 error, 5 unknown status, else processed.
 */
export function depositsRows(seed, count) {
    return Array.from({ length: count }, (_, index) => {
        const rowNumber = index + 1;
        const person = mockPerson(seed + rowNumber);
        const fileRow = { amount: '500.0000', releaseDate: '2027-06-01', detailCodePayment: 'DCOP', detailCodeDeposit: 'ADU1', sisId: person.sisId, applTerm: '202820' };
        const receipt = String(1255300 + seed + rowNumber);
        const previous = rowNumber % 2 ? [deposit(`9${receipt}`, '202740', '300', '2026-12-01')] : [];
        const kind = rowNumber % 6;
        if (kind === 2) return { rowNumber, fileRow, bannerData: [...previous, deposit(receipt, '202820', '250', '2027-06-01')], result: { status: 'mismatch', message: 'Deposit amount in Banner differs from the file.' } };
        if (kind === 3) return { rowNumber, fileRow, bannerData: null, result: { status: 'notFound', message: 'No deposit found in Banner.' } };
        if (kind === 4) return { rowNumber, fileRow, bannerData: null, result: { status: 'error', message: 'Banner API timed out.' } };
        const status = kind === 5 ? 'retrying' : 'processed';
        return { rowNumber, fileRow, bannerData: [...previous, deposit(receipt, '202820', '500', '2027-06-01')], result: { status, message: null } };
    });
}
