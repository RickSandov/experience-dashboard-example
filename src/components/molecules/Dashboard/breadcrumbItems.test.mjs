import { test } from 'node:test';
import assert from 'node:assert/strict';
import { breadcrumbItems } from './breadcrumbItems.js';

test('file page: Dashboard › type › file, with the file as current page', () => {
    assert.deepEqual(breadcrumbItems({ type: 'decisions', typeTitle: 'Decisions', fileName: 'd 1.csv' }), [
        { label: 'Dashboard', to: '/', search: '', tab: null, current: false },
        { label: 'Decisions', to: '/', search: '', tab: 'decisions', current: false },
        { label: 'd 1.csv', to: '/files/decisions/d~201.csv', search: '', tab: null, current: true },
    ]);
});

test('row page: adds Row N as the current page and links the file', () => {
    const items = breadcrumbItems({ type: 'deposits', typeTitle: 'Deposits', fileName: 'd.csv', rowNumber: 3 });
    assert.deepEqual(items.map((item) => [item.label, item.current]), [
        ['Dashboard', false], ['Deposits', false], ['d.csv', false], ['Row 3', true],
    ]);
    assert.equal(items[2].to, '/files/deposits/d.csv');
    assert.equal(items[3].to, '/files/deposits/d.csv/rows/3');
});

test('file and row crumbs carry the file level and status', () => {
    const items = breadcrumbItems({ type: 'deposits', typeTitle: 'Deposits', fileName: 'd.csv', rowNumber: 3, context: { levelCode: 'GR', status: 'pending' } });
    assert.deepEqual(items.map((item) => item.search), ['', '', '?levelCode=GR&status=pending', '?levelCode=GR&status=pending']);
});

test('unknown type: only the Dashboard crumb', () => {
    assert.deepEqual(breadcrumbItems({ type: 'apply', typeTitle: undefined, fileName: 'x.csv' }), [
        { label: 'Dashboard', to: '/', search: '', tab: null, current: true },
    ]);
});
