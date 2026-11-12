import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SORT_COLUMN, sortingState, orderFromSorting } from './fileListSort.js';

test('the table shows the backend order as the Received column sort', () => {
    assert.equal(SORT_COLUMN, 'receivedAt');
    assert.deepEqual(sortingState('desc'), [{ id: 'receivedAt', desc: true }]);
    assert.deepEqual(sortingState('asc'), [{ id: 'receivedAt', desc: false }]);
});

test('a header click (updater function) becomes the backend order', () => {
    assert.equal(orderFromSorting((current) => [{ ...current[0], desc: false }], 'desc'), 'asc');
    assert.equal(orderFromSorting((current) => [{ ...current[0], desc: true }], 'asc'), 'desc');
});

test('a sorting value (not a function) is read directly', () => {
    assert.equal(orderFromSorting([{ id: 'receivedAt', desc: false }], 'desc'), 'asc');
});

test('a cleared sort flips the order instead of leaving the list unsorted', () => {
    assert.equal(orderFromSorting([], 'desc'), 'asc');
    assert.equal(orderFromSorting(() => [], 'asc'), 'desc');
});

test('sorting on another column keeps the current order', () => {
    assert.equal(orderFromSorting([{ id: 'fileName', desc: false }], 'desc'), 'desc');
});
