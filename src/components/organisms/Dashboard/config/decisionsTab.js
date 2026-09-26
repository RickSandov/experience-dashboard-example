import decisionsFiles from '../../../../mocks/decisionsFiles';
import decisionsFileDetail from '../../../../mocks/decisionsFileDetail';
import fileDownload from '../../../../mocks/fileDownload';

export default {
  tab: 'decisions',
  title: 'Decisions',
  listMock: { mock: true, mockData: decisionsFiles },
  detailMock: { mock: true, mockData: decisionsFileDetail },
  downloadMock: { mock: true, mockData: fileDownload },
  buildListUrl(filters) {
    const params = new URLSearchParams();
    if (filters.levelCode) params.append('levelCode', filters.levelCode);
    if (filters.status) params.append('status', filters.status);
    return `/decisions/files?${params.toString()}`;
  },
  buildDetailUrl(fileName, filters) {
    const params = new URLSearchParams();
    params.append('fileName', fileName);
    if (filters.levelCode) params.append('levelCode', filters.levelCode);
    return `/decisions/files/detail?${params.toString()}`;
  },
  buildDownloadUrl(fileName) {
    return `/decisions/files/download?fileName=${encodeURIComponent(fileName)}`;
  },
  filterFields: [
    {
      key: 'levelCode',
      label: 'Level',
      type: 'dropdown',
      options: [
        { value: 'UG', label: 'Undergraduate' },
        { value: 'GR', label: 'Graduate' },
      ],
    },
    {
      key: 'status',
      label: 'Status',
      type: 'dropdown',
      options: [
        { value: 'pending', label: 'Pending' },
        { value: 'processed', label: 'Processed' },
        { value: 'error', label: 'Error' },
      ],
    },
  ],
  fileListColumns: [
    { accessorKey: 'fileName', header: 'File Name' },
    { accessorKey: 'date', header: 'Date' },
    { accessorKey: 'status', header: 'Status' },
  ],
  detailColumns: [
    { accessorKey: 'sisId', header: 'SIS ID' },
    { accessorKey: 'refId', header: 'Reference ID' },
    { accessorKey: 'term', header: 'Term' },
    { accessorKey: 'decisionDate', header: 'Decision Date' },
    { accessorKey: 'decisionCode', header: 'Decision Code' },
    { accessorKey: 'result', header: 'Result' },
  ],
  defaultHiddenDetailColumnKeys: [],
};
