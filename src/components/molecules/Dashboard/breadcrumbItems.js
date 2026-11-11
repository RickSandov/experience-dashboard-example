import { filePath, rowPath } from '../../../pages/routes.js';

const crumb = (label, to, { tab = null, current = false } = {}) => ({ label, to, tab, current });

/**
 * Breadcrumb trail for the detail pages (spec § Routes): Dashboard › {Type} › {fileName}
 * [› Row {n}]. The type crumb goes to the dashboard with `tab` active. An unknown type
 * (no title) leaves only Dashboard.
 * @param {{ type: string, typeTitle?: string, fileName: string, rowNumber?: number|string }} params
 * @returns {{ label: string, to: string, tab: string|null, current: boolean }[]}
 */
export function breadcrumbItems({ type, typeTitle, fileName, rowNumber }) {
    if (!typeTitle) return [crumb('Dashboard', '/', { current: true })];
    const items = [
        crumb('Dashboard', '/'),
        crumb(typeTitle, '/', { tab: type }),
        crumb(fileName, filePath(type, fileName), { current: rowNumber == null }),
    ];
    if (rowNumber != null) items.push(crumb(`Row ${rowNumber}`, rowPath(type, fileName, rowNumber), { current: true }));
    return items;
}
