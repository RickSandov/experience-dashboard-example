import { create } from 'zustand';

const useDashboardStore = create((set) => ({
    activeTab: 'applications',
    filters: {
        applications: { levelCode: '', status: '' },
        apply: { status: '', source: '', externalId: '', email: '' },
        personId: { status: '', dateFrom: '', dateTo: '' },
        decisions: { levelCode: '', status: '' },
    },
    drawer: { open: false, tab: null, fileName: null },
    setActiveTab: (tab) => set({ activeTab: tab }),
    setFilter: (tab, patch) => set((state) => ({
        filters: { ...state.filters, [tab]: { ...state.filters[tab], ...patch } },
    })),
    openDrawer: (tab, fileName) => set({ drawer: { open: true, tab, fileName } }),
    closeDrawer: () => set({ drawer: { open: false, tab: null, fileName: null } }),
}));

export default useDashboardStore;
