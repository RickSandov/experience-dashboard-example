import applicationsFiles from '../../../../mocks/applicationsFiles';
import applicationsFileDetail from '../../../../mocks/applicationsFileDetail';
import fileDownload from '../../../../mocks/fileDownload';

const nameCell = ({ row }) => `${row.original.firstName} ${row.original.lastName}`;

export default {
  tab: 'applications',
  title: 'Applications Load',
  listMock: { mock: true, mockData: applicationsFiles },
  detailMock: { mock: true, mockData: applicationsFileDetail },
  downloadMock: { mock: true, mockData: fileDownload },
  buildListUrl(filters) {
    const params = new URLSearchParams();
    if (filters.levelCode) params.append('levelCode', filters.levelCode);
    if (filters.status) params.append('status', filters.status);
    return `/applications/files?${params.toString()}`;
  },
  buildDetailUrl(fileName, filters) {
    const params = new URLSearchParams();
    params.append('fileName', fileName);
    if (filters.levelCode) params.append('levelCode', filters.levelCode);
    return `/applications/files/detail?${params.toString()}`;
  },
  buildDownloadUrl(fileName) {
    return `/applications/files/download?fileName=${encodeURIComponent(fileName)}`;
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
    { accessorKey: 'applicationId', header: 'Application ID', enableHiding: true },
    { accessorKey: 'refPersonId', header: 'Person ID', enableHiding: true },
    { id: 'name', header: 'Name', Cell: nameCell },
    { accessorKey: 'applTerm', header: 'Application Term', enableHiding: true },
    { accessorKey: 'status', header: 'Status', enableHiding: true },
    { accessorKey: 'applyStatus', header: 'Apply Status', enableHiding: true },
    { accessorKey: 'bannerAdmissionStatus', header: 'Banner Admission Status', enableHiding: true },
    { accessorKey: 'submittedOn', header: 'Submitted On', enableHiding: true },
    { accessorKey: 'studentType', header: 'Student Type', enableHiding: true },
    { accessorKey: 'termCode', header: 'Term Code', enableHiding: true },
    { accessorKey: 'majorCode', header: 'Major Code', enableHiding: true },
    { accessorKey: 'academicProgramCode', header: 'Academic Program Code', enableHiding: true },
    { accessorKey: 'level', header: 'Level', enableHiding: true },
    { accessorKey: 'department', header: 'Department', enableHiding: true },
    { accessorKey: 'residence', header: 'Residence', enableHiding: true },
    { accessorKey: 'concentration', header: 'Concentration', enableHiding: true },
    { accessorKey: 'degree', header: 'Degree', enableHiding: true },
    { accessorKey: 'detailCode1', header: 'Detail Code 1', enableHiding: true },
    { accessorKey: 'detailCode2', header: 'Detail Code 2', enableHiding: true },
  ],
  defaultHiddenDetailColumnKeys: [
    'submittedOn',
    'studentType',
    'termCode',
    'majorCode',
    'academicProgramCode',
    'level',
    'department',
    'residence',
    'concentration',
    'degree',
    'detailCode1',
    'detailCode2',
  ],
};
