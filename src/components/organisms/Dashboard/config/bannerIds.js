import { makeFileTypeConfig, fileRowColumn } from './fileTypeConfig.js';

// Banner → Slate file: sisId is the Banner ID, refId the Slate ID (spec D12).
export default makeFileTypeConfig({
    type: 'bannerIds',
    title: 'Banner IDs',
    rowsPipeline: '/slate-bannerids-pipeline',
    rowColumns: [
        fileRowColumn('sisId', 'Banner ID'),
        fileRowColumn('refId', 'Slate ID'),
        fileRowColumn('netId', 'Net ID'),
    ],
    showBannerData: false,
});
