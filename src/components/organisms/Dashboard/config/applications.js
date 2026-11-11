import { makeFileTypeConfig, fileRowColumn } from './fileTypeConfig.js';

export default makeFileTypeConfig({
    type: 'applications',
    title: 'Applications',
    rowsPipeline: '/slate-applications-pipeline',
    rowColumns: [
        fileRowColumn('applicationId', 'Application ID'),
        fileRowColumn('refPersonId', 'Ref person ID'),
        fileRowColumn('sisId', 'SIS ID'),
        { id: 'name', header: 'Name', value: (row) => [row.fileRow?.firstName, row.fileRow?.lastName].filter(Boolean).join(' ') },
        fileRowColumn('applTerm', 'Term'),
        fileRowColumn('academicProgram', 'Program'),
        fileRowColumn('intendedMajor', 'Major'),
        fileRowColumn('level', 'Level'),
        { id: 'bannerApplicationNumber', header: 'Banner appl. no.', value: (row) => row.bannerData?.applicationNumber ?? '' },
    ],
});
