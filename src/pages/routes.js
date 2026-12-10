/**
 * Page routes (spec § Routes) and the file page's URL query. Pure, so it is tested
 * under node --test; react-router-dom v5 consumes the patterns.
 */
export const FILE_ROUTE = '/files/:type/:fileName';
export const ROW_ROUTE = '/files/:type/:fileName/rows/:rowNumber';

const DEFAULT_LIMIT = 25;

/*
 * Path segment codec. history v4 runs decodeURI on every pathname it stores and pushes,
 * which decodes %25 and %20 but keeps %2F, so a percent-encoded file name cannot be
 * recovered reliably from route params. Segments therefore carry no '%': the
 * encodeURIComponent escapes use '~' instead (a literal '~' is escaped first as ~7E).
 * decodeURI leaves such a segment unchanged, so useParams returns it intact.
 */
export const encodeSegment = (value) => encodeURIComponent(String(value)).replace(/~/g, '~7E').replace(/%/g, '~');

/** Reverses encodeSegment; hand-typed invalid input is returned as is. */
export function decodeSegment(value) {
    if (value == null) return '';
    try {
        return decodeURIComponent(String(value).replace(/~/g, '%'));
    } catch {
        return String(value);
    }
}

/** Path of a file detail page. */
export const filePath = (type, fileName) => `/files/${encodeSegment(type)}/${encodeSegment(fileName)}`;

/** Path of a row detail page. */
export const rowPath = (type, fileName, rowNumber) => `${filePath(type, fileName)}/rows/${encodeSegment(rowNumber)}`;

const nonNegativeInt = (value, fallback) => {
    const number = Number(value);
    return Number.isInteger(number) && number >= 0 ? number : fallback;
};
const positiveInt = (value, fallback) => {
    const number = Number(value);
    return Number.isInteger(number) && number > 0 ? number : fallback;
};

const LEVEL_CODES = Object.freeze(['GR', 'UG']);
const FILE_STATUSES = Object.freeze(['pending', 'processed']);
const oneOf = (value, allowed) => (allowed.includes(value) ? value : '');
// The files pipeline may send any case ("Processed"); the rows pipelines get GR/UG and pending/processed.
const levelOf = (value) => oneOf(String(value ?? '').trim().toUpperCase(), LEVEL_CODES);
const statusOf = (value) => oneOf(String(value ?? '').trim().toLowerCase(), FILE_STATUSES);

/*
 * File context: the level and status of the open file, which only the list response
 * knows. Links from the list carry them in the query (?levelCode=&status=) so the file
 * and row pages can send them to the rows pipeline, also after a reload.
 */

/** Reads ?levelCode=&status=; unknown or missing values become ''. */
export function readFileContext(search) {
    const params = new URLSearchParams(search);
    return {
        levelCode: levelOf(params.get('levelCode')),
        status: statusOf(params.get('status')),
    };
}

const appendContext = (params, { levelCode, status } = {}) => {
    const level = levelOf(levelCode);
    const fileStatus = statusOf(status);
    if (level) params.set('levelCode', level);
    if (fileStatus) params.set('status', fileStatus);
};

/** '?levelCode=&status=' for a file link, skipping empty values; '' when both are empty. */
export function contextSearch(context) {
    const params = new URLSearchParams();
    appendContext(params, context);
    const query = params.toString();
    return query ? `?${query}` : '';
}

/** Reads the file page query (file context, ?q=&offset=&limit=) with defaults for missing or invalid values. */
export function readRowsQuery(search) {
    const params = new URLSearchParams(search);
    return {
        q: params.get('q') ?? '',
        offset: nonNegativeInt(params.get('offset'), 0),
        limit: positiveInt(params.get('limit'), DEFAULT_LIMIT),
        ...readFileContext(search),
    };
}

/** Writes the file page query, keeping the file context and omitting default values; '' when empty. */
export function rowsSearch({ q, offset, limit, levelCode, status }) {
    const params = new URLSearchParams();
    appendContext(params, { levelCode, status });
    if (q) params.set('q', q);
    if (offset) params.set('offset', String(offset));
    if (limit && limit !== DEFAULT_LIMIT) params.set('limit', String(limit));
    const query = params.toString();
    return query ? `?${query}` : '';
}
