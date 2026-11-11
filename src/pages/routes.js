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

/** Reads the file page query (?q=&offset=&limit=) with defaults for missing or invalid values. */
export function readRowsQuery(search) {
    const params = new URLSearchParams(search);
    return {
        q: params.get('q') ?? '',
        offset: nonNegativeInt(params.get('offset'), 0),
        limit: positiveInt(params.get('limit'), DEFAULT_LIMIT),
    };
}

/** Writes the file page query, omitting default values; '' when everything is default. */
export function rowsSearch({ q, offset, limit }) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (offset) params.set('offset', String(offset));
    if (limit && limit !== DEFAULT_LIMIT) params.set('limit', String(limit));
    const query = params.toString();
    return query ? `?${query}` : '';
}
