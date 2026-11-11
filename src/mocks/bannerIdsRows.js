import { mockPerson } from './mockPeople.js';

/**
 * Rows of a processed Banner IDs file (Banner → Slate). sisId is the Banner ID and refId
 * the Slate ID. bannerData has no defined shape yet (spec D12), so it stays null.
 */
export function bannerIdsRows(seed, count) {
    return Array.from({ length: count }, (_, index) => {
        const rowNumber = index + 1;
        const person = mockPerson(seed + rowNumber);
        return {
            rowNumber,
            fileRow: { sisId: person.sisId, refId: person.refId, netId: person.netId },
            bannerData: null,
            result: { status: 'processed', message: null },
        };
    });
}
