import { create } from 'zustand';
import { initialDashboardState, withActiveTab, withFilter, withOffset } from './dashboardState.js';

/**
 * Dashboard UI state: active tab plus per-type list filters and page (spec § State).
 * Transitions live in dashboardState.js, where they are tested.
 */
const useDashboardStore = create((set) => ({
    ...initialDashboardState(),
    setActiveTab: (type) => set((state) => withActiveTab(state, type)),
    setFilter: (type, patch) => set((state) => withFilter(state, type, patch)),
    setOffset: (type, offset) => set((state) => withOffset(state, type, offset)),
}));

export default useDashboardStore;
