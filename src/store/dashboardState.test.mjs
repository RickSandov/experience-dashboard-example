import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FILE_TYPES, DEFAULT_LIMIT, initialDashboardState, withActiveTab, withFilter, withOffset } from './dashboardState.js';

const EMPTY = { levelCode: 'GR', status: 'pending', receivedFrom: '', receivedTo: '', fileName: '', order: 'desc', offset: 0, limit: DEFAULT_LIMIT };

test('file types come in tab order', () => {
    assert.deepEqual(FILE_TYPES, ['applications', 'bannerIds', 'decisions', 'deposits']);
});

test('initial state opens applications with empty filters for every type', () => {
    const state = initialDashboardState();
    assert.equal(state.activeTab, 'applications');
    assert.equal(DEFAULT_LIMIT, 25);
    for (const type of FILE_TYPES) assert.deepEqual(state.filters[type], EMPTY, type);
});

test('initial state is a fresh object each time', () => {
    const a = initialDashboardState();
    a.filters.decisions.status = 'processed';
    assert.equal(initialDashboardState().filters.decisions.status, 'pending');
});

test('withActiveTab switches to a known type', () => {
    assert.equal(withActiveTab(initialDashboardState(), 'deposits').activeTab, 'deposits');
});

test('withActiveTab ignores an unknown type', () => {
    assert.equal(withActiveTab(initialDashboardState(), 'apply').activeTab, 'applications');
});

test('withFilter merges into one type, resets its offset and leaves others alone', () => {
    let state = withOffset(initialDashboardState(), 'decisions', 50);
    state = withOffset(state, 'deposits', 25);
    state = withFilter(state, 'decisions', { status: 'processed' });
    assert.deepEqual(state.filters.decisions, { ...EMPTY, status: 'processed' });
    assert.deepEqual(state.filters.deposits, { ...EMPTY, offset: 25 });
});

test('withFilter can change the page size, which also resets the offset', () => {
    const state = withFilter(withOffset(initialDashboardState(), 'applications', 25), 'applications', { limit: 50 });
    assert.deepEqual([state.filters.applications.limit, state.filters.applications.offset], [50, 0]);
});

test('withOffset changes only that type offset', () => {
    const state = withOffset(withFilter(initialDashboardState(), 'deposits', { fileName: 'dep' }), 'deposits', 25);
    assert.deepEqual(state.filters.deposits, { ...EMPTY, fileName: 'dep', offset: 25 });
    assert.deepEqual(state.filters.decisions, EMPTY);
});

test('updates do not mutate the previous state', () => {
    const before = initialDashboardState();
    withFilter(before, 'applications', { status: 'pending' });
    withOffset(before, 'applications', 25);
    assert.deepEqual(before.filters.applications, EMPTY);
});
