import { pageFiles, pageRows } from './mockPager.js';
import { applicationsRows } from './applicationsRows.js';
import { bannerIdsRows } from './bannerIdsRows.js';
import { decisionsRows } from './decisionsRows.js';
import { depositsRows } from './depositsRows.js';
import { pendingRow } from './mockPeople.js';

const BUILDERS = Object.freeze({
    applications: applicationsRows,
    bannerIds: bannerIdsRows,
    decisions: decisionsRows,
    deposits: depositsRows,
});

const mockFile = (type, fileName, status, receivedAt, totalRows, seed, levelCode = 'UG') => ({
    fileName,
    type,
    levelCode,
    status,
    receivedAt,
    totalRows,
    seed,
});

/** FileSummary list for every type (the `seed` key is mock-only and stripped by mockFileSummary). */
export const MOCK_FILES = Object.freeze([
    mockFile('applications', 'applications_20261101.csv', 'processed', '2026-11-01T08:00:00Z', 32, 0),
    mockFile('applications', 'applications_20261105.csv', 'processed', '2026-11-05T08:00:00Z', 6, 100, 'GR'),
    mockFile('applications', 'applications_20261110.csv', 'pending', '2026-11-10T08:00:00Z', 4, 200, 'GR'),
    mockFile('bannerIds', 'bannerids_20261102.csv', 'processed', '2026-11-02T09:00:00Z', 10, 0),
    mockFile('bannerIds', 'bannerids_20261110.csv', 'pending', '2026-11-10T09:00:00Z', 3, 100, 'GR'),
    mockFile('decisions', 'decisions_20261104.csv', 'processed', '2026-11-04T10:00:00Z', 12, 0),
    mockFile('decisions', 'decisions_20261110.csv', 'pending', '2026-11-10T10:00:00Z', 5, 100, 'GR'),
    mockFile('deposits', 'deposits_20261106.csv', 'processed', '2026-11-06T11:00:00Z', 8, 0),
    mockFile('deposits', 'deposits_20261110.csv', 'pending', '2026-11-10T11:00:00Z', 3, 100, 'GR'),
]);

/**
 * The file as the API returns it: { filename, type, status, levelCode, receivedAt, fileSizeKb }.
 * Mock records keep fileName, totalRows and seed for building rows; none of them is sent.
 */
export const mockFileSummary = (file) => ({
    filename: file.fileName,
    type: file.type,
    status: file.status,
    levelCode: file.levelCode,
    receivedAt: file.receivedAt,
    // Roughly 2.4 KB per CSV row, at least 1 KB.
    fileSizeKb: Math.max(1, Math.round(file.totalRows * 2.4)),
});

export const findMockFile = (fileName) => MOCK_FILES.find((file) => file.fileName === fileName) ?? null;

/** RowEnvelope[] for a mock file; rows of pending files carry no Banner data. */
export function mockRowsFor(file) {
    const rows = BUILDERS[file.type](file.seed, file.totalRows);
    return file.status === 'pending' ? rows.map(pendingRow) : rows;
}

/** Mock of GET slate-banner-files. */
export const mockListResponse = (params) => pageFiles(MOCK_FILES.map(mockFileSummary), params);

/**
 * Mock of GET slate-<type>-pipeline. Throws for an unknown file, like the API's 404,
 * so the query surfaces an error.
 */
export function mockRowsResponse(fileName, params) {
    const file = findMockFile(fileName);
    if (!file) throw new Error(`File not found: ${fileName}`);
    return pageRows(mockFileSummary(file), mockRowsFor(file), params);
}
