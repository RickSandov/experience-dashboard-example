/**
 * Pure dashboard UI state transitions. useDashboardStore wraps them with Zustand; keeping
 * them pure lets them run under plain `node --test`.
 */

/** File types, in tab order. */
export const FILE_TYPES = Object.freeze(['applications', 'bannerIds', 'decisions', 'deposits']);
export const DEFAULT_LIMIT = 25;

const emptyFilters = () => ({ status: '', receivedFrom: '', receivedTo: '', fileName: '', offset: 0, limit: DEFAULT_LIMIT });

/** @returns {{ activeTab: string, filters: Record<string, { status: string, receivedFrom: string, receivedTo: string, fileName: string, offset: number, limit: number }> }} */
export const initialDashboardState = () => ({
    activeTab: FILE_TYPES[0],
    filters: Object.fromEntries(FILE_TYPES.map((type) => [type, emptyFilters()])),
});

const withTypeFilters = (state, type, next) => ({ ...state, filters: { ...state.filters, [type]: next } });

/** Switches tabs; an unknown type (e.g. from a stale link) is ignored. */
export const withActiveTab = (state, type) => (FILE_TYPES.includes(type) ? { ...state, activeTab: type } : state);

/** Merges filter values (status, dates, fileName, limit) into one type and goes back to the first page. */
export const withFilter = (state, type, patch) => withTypeFilters(state, type, { ...state.filters[type], ...patch, offset: 0 });

/** Moves one type's list to another page. */
export const withOffset = (state, type, offset) => withTypeFilters(state, type, { ...state.filters[type], offset });
