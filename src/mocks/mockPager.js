/**
 * Pure re-implementation of the backend paging/filter rules from
 * docs/api/slate-banner-pipelines.openapi.yaml, so mocks behave like the live pipelines.
 */

const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 50;
const SEARCHABLE_ROW_FIELDS = Object.freeze(['sisId', 'refPersonId', 'refId', 'applicationId', 'firstName', 'lastName']);

const toPage = ({ offset, limit }) => ({
    offset: Math.max(0, Number(offset) || 0),
    limit: Math.min(MAX_LIMIT, Math.max(1, Number(limit) || DEFAULT_LIMIT)),
});
const lower = (value) => String(value ?? '').toLowerCase();
const day = (iso) => String(iso ?? '').slice(0, 10);

/**
 * GET slate-banner-files
 * @param {object[]} files - FileSummary[]
 * @param {{ type: string, levelCode?: string, status?: string, receivedFrom?: string, receivedTo?: string, fileName?: string, order?: 'asc'|'desc', offset?: number, limit?: number }} params
 * @returns {{ total: number, offset: number, limit: number, data: object[] }}
 */
export function pageFiles(files, params) {
    const { type, levelCode, status, receivedFrom, receivedTo, fileName, order } = params;
    const direction = order === 'asc' ? 1 : -1;
    const page = toPage(params);
    const matches = files
        .filter((file) => file.type === type)
        .filter((file) => !levelCode || file.levelCode === levelCode)
        .filter((file) => !status || file.status === status)
        .filter((file) => !receivedFrom || day(file.receivedAt) >= receivedFrom)
        .filter((file) => !receivedTo || day(file.receivedAt) <= receivedTo)
        .filter((file) => !fileName || lower(file.filename).includes(lower(fileName)))
        .sort((a, b) => direction * a.receivedAt.localeCompare(b.receivedAt));
    return { total: matches.length, ...page, data: matches.slice(page.offset, page.offset + page.limit) };
}

/**
 * GET slate-<type>-pipeline
 * With rowNumber: at most one row, offset/limit/q ignored.
 * @param {object} file - FileSummary
 * @param {object[]} rows - RowEnvelope[]
 * @param {{ q?: string, offset?: number, limit?: number, rowNumber?: number|string }} params
 * @returns {{ file: object, total: number, offset: number, limit: number, data: object[] }}
 */
export function pageRows(file, rows, params) {
    if (params.rowNumber != null) {
        const data = rows.filter((row) => row.rowNumber === Number(params.rowNumber));
        return { file, total: data.length, offset: 0, limit: 1, data };
    }
    const page = toPage(params);
    const q = lower(params.q).trim();
    const matches = q
        ? rows.filter((row) => SEARCHABLE_ROW_FIELDS.some((field) => lower(row.fileRow[field]).includes(q)))
        : rows;
    return { file, total: matches.length, ...page, data: matches.slice(page.offset, page.offset + page.limit) };
}
