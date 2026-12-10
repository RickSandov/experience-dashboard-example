import { contextSearch, filePath, rowPath } from '../../../pages/routes.js';

const crumb = (label, to, { search = '', tab = null, current = false } = {}) => ({ label, to, search, tab, current });

/**
 * Breadcrumb trail for the detail pages (spec § Routes): Dashboard › {Type} › {fileName}
 * [› Row {n}]. The type crumb goes to the dashboard with `tab` active. An unknown type
 * (no title) leaves only Dashboard. File and row crumbs keep the file context (level, status).
 * @param {{ type: string, typeTitle?: string, fileName: string, rowNumber?: number|string, context?: { levelCode?: string, status?: string } }} params
 * @returns {{ label: string, to: string, search: string, tab: string|null, current: boolean }[]}
 */
export function breadcrumbItems({ type, typeTitle, fileName, rowNumber, context }) {
    if (!typeTitle) return [crumb('Dashboard', '/', { current: true })];
    const search = contextSearch(context);
    const items = [
        crumb('Dashboard', '/'),
        crumb(typeTitle, '/', { tab: type }),
        crumb(fileName, filePath(type, fileName), { search, current: rowNumber == null }),
    ];
    if (rowNumber != null) items.push(crumb(`Row ${rowNumber}`, rowPath(type, fileName, rowNumber), { search, current: true }));
    return items;
}
