import { mockListResponse, mockRowsResponse } from '../../../../mocks/files.js';
import { mockDownload } from '../../../../mocks/fileDownload.js';

/*
 * Pipeline names (docs/api/slate-banner-pipelines.openapi.yaml), passed bare to authenticatedEthosFetch:
 * no leading slash, as in Ellucian's Data Connect examples. Provisional
 * names: change them here when the backend pipelines are published.
 */
export const FILES_PIPELINE = 'slate-banner-files';
export const DOWNLOAD_PIPELINE = 'slate-banner-file-download';

const withQuery = (path, entries) => {
    const params = new URLSearchParams();
    for (const [key, value] of entries) {
        if (value !== undefined && value !== null && value !== '') params.append(key, String(value));
    }
    return `${path}?${params.toString()}`;
};

/** Columns every file type shares: the row number first, the backend result status. */
export const ROW_NUMBER_COLUMN = Object.freeze({ id: 'rowNumber', header: '#', value: (row) => row.rowNumber });
export const RESULT_COLUMN = Object.freeze({ id: 'result', header: 'Result', kind: 'result', value: (row) => row.result?.status });
export const MATCH_COLUMN = Object.freeze({ id: 'match', header: 'Match', kind: 'match' });

/** A column that reads one fileRow field. */
export const fileRowColumn = (id, header) => ({ id, header, value: (row) => row.fileRow?.[id] ?? '' });

/**
 * Builds the config that drives the list, file and row pages for one file type.
 * `bannerRecords`/`bannerRecordColumns` are set only for types whose Banner data is a list
 * of records (decisions, deposits); the row page renders every record. `showBannerData: false`
 * drops the Banner section of the row page (Banner IDs: the file itself comes from Banner).
 * @param {{ type: string, title: string, rowsPipeline: string, rowColumns: object[], matchRow?: (row: object) => { status: string, indexes: number[] }, bannerRecords?: (row: object) => object[], bannerRecordColumns?: string[], showBannerData?: boolean }} spec
 */
export function makeFileTypeConfig({ type, title, rowsPipeline, rowColumns, matchRow, bannerRecords, bannerRecordColumns, showBannerData = true }) {
    const columns = [ROW_NUMBER_COLUMN, ...rowColumns, RESULT_COLUMN];
    if (matchRow) columns.push({ ...MATCH_COLUMN, value: (row) => matchRow(row).status });

    return Object.freeze({
        type,
        title,
        rowColumns: Object.freeze(columns),
        matchRow,
        bannerRecords,
        showBannerData,
        bannerRecordColumns: bannerRecordColumns ? Object.freeze(bannerRecordColumns) : undefined,
        listUrl: ({ levelCode, status, receivedFrom, receivedTo, fileName, order, offset, limit }) => withQuery(FILES_PIPELINE, [
            ['type', type], ['levelCode', levelCode], ['status', status], ['receivedFrom', receivedFrom], ['receivedTo', receivedTo],
            ['fileName', fileName], ['order', order], ['offset', offset], ['limit', limit],
        ]),
        // The file's identity (type, level, status) goes with every rows call; level and
        // status come from the list via the page URL (src/pages/routes.js, file context).
        rowsUrl: (fileName, { q, offset, limit, rowNumber, levelCode, status } = {}) => {
            const file = [['fileName', fileName], ['type', type], ['levelCode', levelCode], ['status', status]];
            return rowNumber != null
                ? withQuery(rowsPipeline, [...file, ['rowNumber', rowNumber]])
                : withQuery(rowsPipeline, [...file, ['q', q], ['offset', offset], ['limit', limit]]);
        },
        downloadUrl: (fileName) => withQuery(DOWNLOAD_PIPELINE, [['type', type], ['fileName', fileName]]),
        // Flip an endpoint to false once its pipeline is live (spec § Data flow).
        mock: Object.freeze({ list: true, rows: true, download: true }),
        mockList: (filters) => mockListResponse({ ...filters, type }),
        mockRows: (fileName, params) => mockRowsResponse(fileName, params),
        mockDownload: (fileName) => mockDownload(fileName),
    });
}
