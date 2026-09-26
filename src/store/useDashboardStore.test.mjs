import { test } from 'node:test';
import assert from 'node:assert/strict';
import useDashboardStore from './useDashboardStore.js';

test('default state', () => {
    const state = useDashboardStore.getState();
    assert.equal(state.activeTab, 'applications');
    assert.deepEqual(state.drawer, { open: false, tab: null, fileName: null });
    assert.deepEqual(state.filters.applications, { levelCode: '', status: '' });
});

test('setActiveTab updates activeTab only', () => {
    useDashboardStore.getState().setActiveTab('decisions');
    assert.equal(useDashboardStore.getState().activeTab, 'decisions');
});

test('setFilter shallow-merges into the named tab only', () => {
    useDashboardStore.getState().setFilter('decisions', { status: 'processed' });
    const { filters } = useDashboardStore.getState();
    assert.deepEqual(filters.decisions, { levelCode: '', status: 'processed' });
    assert.deepEqual(filters.applications, { levelCode: '', status: '' });
});

test('openDrawer and closeDrawer', () => {
    useDashboardStore.getState().openDrawer('decisions', 'file.csv');
    assert.deepEqual(useDashboardStore.getState().drawer, { open: true, tab: 'decisions', fileName: 'file.csv' });
    useDashboardStore.getState().closeDrawer();
    assert.deepEqual(useDashboardStore.getState().drawer, { open: false, tab: null, fileName: null });
});
