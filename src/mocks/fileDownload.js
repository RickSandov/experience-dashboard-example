import { findMockFile, mockRowsFor } from './files.js';
import appsHeader from '../domain/__fixtures__/appsHeader.js';

const quote = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

/**
 * Column order of each file type's original CSV. Applications use the real Slate export
 * header; the other types' mock fileRow keys are already in their CSV order.
 */
const headerFor = (file, rows) => (file?.type === 'applications' ? appsHeader : Object.keys(rows[0] ?? {}));

/**
 * GET slate-banner-file-download mock: { fileName, contentType, content } with the file
 * as CSV. Like the backend (spec D10), every original column is kept in order and the
 * redacted columns (ssn, birthdate) are present but blank, since mock rows never carry them.
 */
export function mockDownload(fileName) {
    const file = findMockFile(fileName);
    const rows = file ? mockRowsFor(file).map((row) => row.fileRow) : [];
    const header = headerFor(file, rows);
    const lines = [header, ...rows.map((row) => header.map((field) => row[field]))].map((cells) => cells.map(quote).join(','));
    return { fileName, contentType: 'text/csv', content: `${lines.join('\n')}\n` };
}
