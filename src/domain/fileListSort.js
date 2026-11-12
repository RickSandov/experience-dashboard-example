/*
 * The file list is sorted by the backend (`order` param, by receivedAt). The AdvancedTable
 * shows that order as the Received column sort, and a header click becomes a new order.
 */

/** The only sortable column of the file list. */
export const SORT_COLUMN = 'receivedAt';

/**
 * Table sorting state for a backend order.
 * @param {'asc'|'desc'} order
 * @returns {{ id: string, desc: boolean }[]}
 */
export const sortingState = (order) => [{ id: SORT_COLUMN, desc: order !== 'asc' }];

/**
 * Backend order after a table sorting change. The table may send an updater function or a
 * value; a cleared sort flips the order (the backend list is always sorted), and a change
 * that does not involve the sort column keeps the current order.
 * @param {Function|{ id: string, desc: boolean }[]} updaterOrValue
 * @param {'asc'|'desc'} order - current order
 * @returns {'asc'|'desc'}
 */
export function orderFromSorting(updaterOrValue, order) {
    const next = typeof updaterOrValue === 'function' ? updaterOrValue(sortingState(order)) : updaterOrValue;
    if (!next?.length) return order === 'asc' ? 'desc' : 'asc';
    const entry = next.find((item) => item.id === SORT_COLUMN);
    if (!entry) return order;
    return entry.desc ? 'desc' : 'asc';
}
