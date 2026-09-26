import personIdFiles from '../../../../mocks/personIdFiles';
import personIdFileDetail from '../../../../mocks/personIdFileDetail';
import fileDownload from '../../../../mocks/fileDownload';

export default {
  tab: 'personId',
  title: 'Person-ID File',
  listMock: { mock: true, mockData: personIdFiles },
  detailMock: { mock: true, mockData: personIdFileDetail },
  downloadMock: { mock: true, mockData: fileDownload },
  buildListUrl(filters) {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.append('dateTo', filters.dateTo);
    return `/person-id/files?${params.toString()}`;
  },
  buildDetailUrl(fileName) {
    return `/person-id/files/detail?fileName=${encodeURIComponent(fileName)}`;
  },
  buildDownloadUrl(fileName) {
    return `/person-id/files/download?fileName=${encodeURIComponent(fileName)}`;
  },
  filterFields: [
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
    {
      key: 'dateFrom',
      label: 'Date From',
      type: 'date',
    },
    {
      key: 'dateTo',
      label: 'Date To',
      type: 'date',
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
    { accessorKey: 'netId', header: 'Net ID' },
  ],
  defaultHiddenDetailColumnKeys: [],
};
