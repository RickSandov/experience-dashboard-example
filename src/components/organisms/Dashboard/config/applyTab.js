import applyApplications from '../../../../mocks/applyApplications';

export function getSlateId(row) {
  const credentials = row?.alternativeCredentials;
  if (!Array.isArray(credentials)) return undefined;
  const slatCredential = credentials.find((credential) => credential?.type === 'SLAT');
  return slatCredential?.value;
}

export function getLastTransferJob(row) {
  const jobs = row?.transferJobs;
  if (!Array.isArray(jobs) || jobs.length === 0) return undefined;
  return jobs[jobs.length - 1];
}

export function getLastLogNote(row) {
  const job = getLastTransferJob(row);
  const log = job?.log;
  if (!Array.isArray(log)) return undefined;
  for (let i = log.length - 1; i >= 0; i -= 1) {
    const entry = log[i];
    if (entry?.error) {
      return { label: entry.success === false ? 'Error' : 'Note', message: entry.error };
    }
  }
  return undefined;
}

const nameCell = ({ row }) => `${row.original.name?.firstName ?? ''} ${row.original.name?.lastName ?? ''}`.trim() || '—';

const bannerIdCell = ({ row }) => row.original.person?.erpId?.identifier ?? '—';

const slateIdCell = ({ row }) => getSlateId(row.original) ?? '—';

const lastTransferJobCell = ({ row }) => {
  const job = getLastTransferJob(row.original);
  if (!job) return '—';
  return `${job.runDate ?? '—'} · ${job.pipeline ?? '—'}`;
};

const lastLogNoteCell = ({ row }) => {
  const note = getLastLogNote(row.original);
  if (!note) return '—';
  return `${note.label}: ${note.message}`;
};

export default {
  title: 'Apply Applications',
  listMock: { mock: true, mockData: applyApplications },
  buildListUrl(filters) {
    const criteria = {};
    if (filters.status) criteria.status = filters.status;
    if (filters.source) criteria.source = filters.source;
    if (filters.externalId) criteria.externalId = filters.externalId;
    if (filters.email) criteria.prospect = { email: filters.email };
    const params = new URLSearchParams();
    if (Object.keys(criteria).length > 0) params.append('criteria', JSON.stringify(criteria));
    return `/apply-applications?${params.toString()}`;
  },
  filterFields: [
    {
      key: 'status',
      label: 'Status',
      type: 'dropdown',
      options: [
        { value: 'STARTED', label: 'Started' },
        { value: 'PENDING', label: 'Pending' },
        { value: 'INTEGRATION_ERROR', label: 'Integration Error' },
        { value: 'COMPLETE', label: 'Complete' },
      ],
    },
    {
      key: 'source',
      label: 'Source',
      type: 'text',
    },
    {
      key: 'externalId',
      label: 'External ID',
      type: 'text',
    },
    {
      key: 'email',
      label: 'Prospect Email',
      type: 'text',
    },
  ],
  columns: [
    { id: 'name', header: 'Name', Cell: nameCell },
    { accessorKey: 'externalId', header: 'External ID' },
    { accessorKey: 'source', header: 'Source' },
    { accessorKey: 'status', header: 'Status' },
    { id: 'bannerId', header: 'Banner ID', Cell: bannerIdCell },
    { id: 'slateId', header: 'Slate ID', Cell: slateIdCell },
    { id: 'lastTransferJob', header: 'Last Transfer Job', Cell: lastTransferJobCell },
    { id: 'lastLogNote', header: 'Last Log Note', Cell: lastLogNoteCell },
  ],
};
