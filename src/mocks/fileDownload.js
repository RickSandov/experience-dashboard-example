import { findMockFile, mockRowsFor } from './files.js';

const quote = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

/**
 * GET slate-banner-file-download mock: { fileName, contentType, content } with the
 * file rows as CSV. Mock rows never carry ssn/birthdate, matching the blanked download.
 */
export function mockDownload(fileName) {
    const file = findMockFile(fileName);
    const rows = file ? mockRowsFor(file).map((row) => row.fileRow) : [];
    const header = Object.keys(rows[0] ?? {});
    const lines = [header, ...rows.map((row) => header.map((field) => row[field]))].map((cells) => cells.map(quote).join(','));
    return { fileName, contentType: 'text/csv', content: `${lines.join('\n')}\n` };
}

/** Static payload kept for the v1 tab configs until unit 4 replaces them. */
export default mockDownload('decisions_20261104.csv');
