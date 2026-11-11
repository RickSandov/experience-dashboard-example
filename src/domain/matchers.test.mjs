import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchDecision, matchDeposit } from './matchers.js';

const decisionRow = { sisId: '910604863', refId: '622633866', term: '202820', decisionDate: '20261110', decisionCode: '00' };
const saradap = (termCodeEntry, sarappdApdcCode, applNo = '1') => ({ termCodeEntry, sarappdApdcCode, applNo });

test('decision: a single record with the same term and code is matched', () => {
    assert.deepEqual(matchDecision(decisionRow, [saradap('202740', '00'), saradap('202820', '00')]), { status: 'matched', indexes: [1] });
});

test('decision: one exact record among several in the term is matched', () => {
    const list = [saradap('202820', 'AD', '1'), saradap('202820', '00', '2')];
    assert.deepEqual(matchDecision(decisionRow, list), { status: 'matched', indexes: [1] });
});

test('decision: several exact records in the term are candidates', () => {
    const list = [saradap('202820', '00', '1'), saradap('202740', '00'), saradap('202820', '00', '2')];
    assert.deepEqual(matchDecision(decisionRow, list), { status: 'candidates', indexes: [0, 2] });
});

test('decision: when several records match exactly, only those are candidates', () => {
    const list = [saradap('202820', 'AD', '1'), saradap('202820', '00', '2'), saradap('202820', '00', '3')];
    assert.deepEqual(matchDecision(decisionRow, list), { status: 'candidates', indexes: [1, 2] });
});

test('decision: records in the term without the code are candidates', () => {
    assert.deepEqual(matchDecision(decisionRow, [saradap('202820', 'AD')]), { status: 'candidates', indexes: [0] });
});

test('decision: no record in the term is none', () => {
    assert.deepEqual(matchDecision(decisionRow, [saradap('202740', '00')]), { status: 'none', indexes: [] });
});

test('decision: null or empty list is none', () => {
    assert.deepEqual(matchDecision(decisionRow, null), { status: 'none', indexes: [] });
    assert.deepEqual(matchDecision(decisionRow, []), { status: 'none', indexes: [] });
});

const depositRow = { amount: '500.0000', releaseDate: '2027-06-01', detailCodePayment: 'DCOP', detailCodeDeposit: 'ADU1', sisId: '910604119', applTerm: '202820' };
const deposit = (overrides = {}) => ({
    amount: '500', termCode: '202820', detailCodeDeposit: 'ADU1', releaseDate: '2027-06-01T00:00:00.000+0000', ...overrides,
});

test('deposit: same term, code, numeric amount and release date is matched', () => {
    assert.deepEqual(matchDeposit(depositRow, [deposit({ termCode: '202740' }), deposit()]), { status: 'matched', indexes: [1] });
});

test('deposit: a different amount in the same term and code is a candidate', () => {
    assert.deepEqual(matchDeposit(depositRow, [deposit({ amount: '250' })]), { status: 'candidates', indexes: [0] });
});

test('deposit: a different release date in the same term and code is a candidate', () => {
    assert.deepEqual(matchDeposit(depositRow, [deposit({ releaseDate: '2027-07-01T00:00:00.000+0000' })]), { status: 'candidates', indexes: [0] });
});

test('deposit: a different deposit code is none', () => {
    assert.deepEqual(matchDeposit(depositRow, [deposit({ detailCodeDeposit: 'ADU2' })]), { status: 'none', indexes: [] });
});

test('deposit: two exact deposits are candidates', () => {
    assert.deepEqual(matchDeposit(depositRow, [deposit(), deposit()]), { status: 'candidates', indexes: [0, 1] });
});

test('deposit: null list is none', () => {
    assert.deepEqual(matchDeposit(depositRow, null), { status: 'none', indexes: [] });
});

test('matchLabel names each match status for display', async () => {
    const { matchLabel } = await import('./matchers.js');
    assert.deepEqual(['matched', 'candidates', 'none', 'weird'].map(matchLabel), ['Matched', 'Candidates', 'No match', 'weird']);
});
