import { makeFileTypeConfig, fileRowColumn } from './fileTypeConfig.js';
import { matchDeposit } from '../../../../domain/matchers.js';

export default makeFileTypeConfig({
    type: 'deposits',
    title: 'Deposits',
    rowsPipeline: '/slate-deposits-pipeline',
    rowColumns: [
        fileRowColumn('sisId', 'SIS ID'),
        fileRowColumn('applTerm', 'Term'),
        fileRowColumn('amount', 'Amount'),
        fileRowColumn('detailCodeDeposit', 'Deposit code'),
        fileRowColumn('detailCodePayment', 'Payment code'),
        fileRowColumn('releaseDate', 'Release date'),
    ],
    matchRow: (row) => matchDeposit(row.fileRow, row.bannerData),
    bannerRecords: (row) => row.bannerData ?? [],
    // Shown first; any other deposit field follows.
    bannerRecordColumns: [
        'receiptNumber', 'termCode', 'detailCodeDeposit', 'amount', 'releaseDate', 'depositBalance',
        'detailCodePayment', 'desc', 'effectiveDate', 'entryDate', 'autoReleaseInd', 'acctFeedInd', 'createSource',
    ],
});
