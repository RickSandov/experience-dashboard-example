import { makeFileTypeConfig, fileRowColumn } from './fileTypeConfig.js';
import { matchDecision } from '../../../../domain/matchers.js';

export default makeFileTypeConfig({
    type: 'decisions',
    title: 'Decisions',
    rowsPipeline: '/slate-decisions-pipeline',
    rowColumns: [
        fileRowColumn('sisId', 'SIS ID'),
        fileRowColumn('refId', 'Ref ID'),
        fileRowColumn('term', 'Term'),
        fileRowColumn('decisionCode', 'Decision code'),
        fileRowColumn('decisionDate', 'Decision date'),
    ],
    matchRow: (row) => matchDecision(row.fileRow, row.bannerData?.SARADAP),
});
