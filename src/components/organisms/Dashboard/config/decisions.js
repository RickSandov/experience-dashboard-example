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
    bannerRecords: (row) => row.bannerData?.SARADAP ?? [],
    // Shown first; any other SARADAP field follows.
    bannerRecordColumns: [
        'applNo', 'termCodeEntry', 'sarappdApdcCode', 'stvapdcDesc', 'apstCode', 'stvapstDesc',
        'applDate', 'admtCode', 'stvadmtDesc', 'stypCode', 'stvstypDesc', 'resdCode', 'stvresdDesc',
        'fullPartInd', 'fullpartDesc', 'reqDocInd',
    ],
});
