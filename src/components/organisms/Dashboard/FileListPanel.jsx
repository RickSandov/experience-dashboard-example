import { useCallback, useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import {
    AdvancedTable,
    Alert,
    CircularProgress,
    INLINE_VARIANT,
    Pagination,
    Paper,
    TextLink,
    Typography,
    makeStyles,
} from '@ellucian/react-design-system/core';
import { spacing400 } from '@ellucian/react-design-system/core/styles/tokens';

import useDashboardStore from '../../../store/useDashboardStore';
import useMockableEthosQuery from '../../../hooks/useMockableEthosQuery';
import { pageView } from '../../../domain/pagination';
import { formatDateTime, formatFileSize } from '../../../domain/format';
import { processedAtOf } from '../../../domain/fileSummary';
import { SORT_COLUMN, orderFromSorting, sortingState } from '../../../domain/fileListSort';
import { contextSearch, filePath } from '../../../pages/routes';
import DashboardFilterBar from '../../molecules/Dashboard/DashboardFilterBar';
import DownloadFileButton from '../../molecules/Dashboard/DownloadFileButton';
import StatusBadge from '../../molecules/Dashboard/StatusBadge';

const LEVEL_OPTIONS = [
    { value: 'GR', label: 'Graduate (GR)' },
    { value: 'UG', label: 'Undergraduate (UG)' },
];
const STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending' },
    { value: 'processed', label: 'Processed' },
];

// Backend filters: they apply to every page of the list.
const FILTER_FIELDS = [
    { key: 'levelCode', label: 'Level', type: 'dropdown', options: LEVEL_OPTIONS },
    { key: 'status', label: 'Status', type: 'dropdown', options: STATUS_OPTIONS },
    { key: 'receivedFrom', label: 'Received from', type: 'date' },
    { key: 'receivedTo', label: 'Received to', type: 'date' },
    { key: 'fileName', label: 'File name', type: 'text' },
];

const useStyles = makeStyles({ name: 'FileListPanel' })(() => ({
    container: {
        display: 'flex',
        flexDirection: 'column',
        gap: spacing400,
        padding: spacing400,
    },
}));

/**
 * Columns of the file list. Column filters run in the browser on the loaded page; only
 * the Received column sorts, and that sort is the backend `order` (manualSorting).
 */
const fileColumns = ({ config, history }) => [
    {
        accessorKey: 'fileName',
        header: 'File name',
        filterVariant: 'text',
        Cell: ({ row }) => {
            // The link carries the file's level and status for the rows pipeline.
            const to = { pathname: filePath(config.type, row.original.fileName), search: contextSearch(row.original) };
            return (
                <TextLink
                    href={history.createHref(to)}
                    onClick={(event) => {
                        event.preventDefault();
                        history.push(to);
                    }}
                >
                    {row.original.fileName}
                </TextLink>
            );
        },
    },
    {
        accessorKey: 'levelCode',
        header: 'Level',
        filterVariant: 'select',
        filterSelectOptions: LEVEL_OPTIONS.map(({ value }) => value),
        size: 100,
    },
    {
        id: SORT_COLUMN,
        // Filter on the text the user sees ("Nov 10, 2026, 8:00 AM").
        accessorFn: (file) => formatDateTime(file.receivedAt),
        header: 'Received',
        filterVariant: 'text',
        enableSorting: true,
    },
    {
        id: 'processedAt',
        // processedAt comes empty from the pipeline: processed files show receivedAt.
        accessorFn: (file) => formatDateTime(processedAtOf(file)),
        header: 'Processed',
        filterVariant: 'text',
    },
    {
        accessorKey: 'status',
        header: 'Status',
        filterVariant: 'select',
        filterSelectOptions: STATUS_OPTIONS.map(({ value, label }) => ({ value, label })),
        Cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
        // The pipeline sends the size in KB; the range filter works in KB too.
        accessorKey: 'fileSizeKb',
        header: 'File size',
        Cell: ({ row }) => formatFileSize(row.original.fileSizeKb),
        filterVariant: 'range',
        filterFn: 'between',
        size: 140,
    },
    {
        id: 'download',
        header: 'Download',
        enableColumnFilter: false,
        Cell: ({ row }) => <DownloadFileButton config={config} fileName={row.original.fileName} />,
    },
].map((column) => ({ enableSorting: false, ...column }));

/**
 * FileListPanel
 *
 * One dashboard tab: backend filters plus the server-paginated, server-sorted file list
 * for a file type (spec § DashboardPage), in an AdvancedTable with column filters.
 * Filters, order and page live in useDashboardStore.
 *
 * @param {Object} props
 * @param {Object} props.config - file type config (organisms/Dashboard/config)
 */
const FileListPanel = ({ config }) => {
    const { classes } = useStyles();
    const history = useHistory();
    const filters = useDashboardStore((state) => state.filters[config.type]);
    const setFilter = useDashboardStore((state) => state.setFilter);
    const setOffset = useDashboardStore((state) => state.setOffset);

    const { data, isLoading, isError } = useMockableEthosQuery(
        ['files', config.type, filters],
        config.listUrl(filters),
        { mock: config.mock.list, mockData: () => config.mockList(filters) }
    );

    const handleFilterChange = useCallback(
        (key, value) => setFilter(config.type, { [key]: value }),
        [config.type, setFilter]
    );
    const handleSortingChange = useCallback(
        (updaterOrValue) => setFilter(config.type, { order: orderFromSorting(updaterOrValue, filters.order) }),
        [config.type, filters.order, setFilter]
    );
    // Paging follows the offset/limit the backend applied (it caps limit at 50).
    const pagination = pageView(data, filters);
    const handlePageChange = (_event, nextPage) => setOffset(config.type, pagination.offsetOfPage(nextPage));
    const handleRowsPerPageChange = useCallback(
        (event) => setFilter(config.type, { limit: Number(event.target.value) }),
        [config.type, setFilter]
    );

    const columns = useMemo(() => fileColumns({ config, history }), [config, history]);
    const files = data?.data ?? [];

    return (
        <div className={classes.container}>
            <DashboardFilterBar filters={FILTER_FIELDS} values={filters} onChange={handleFilterChange} />
            {isLoading ? (
                <CircularProgress aria-label={`Loading ${config.title} files`} />
            ) : isError ? (
                <Alert alertType="error" variant={INLINE_VARIANT} open text="Unable to load files." />
            ) : files.length === 0 ? (
                <Typography>No files match the current filters.</Typography>
            ) : (
                <Paper>
                    <AdvancedTable
                        columns={columns}
                        data={files}
                        getRowId={(file) => file.fileName}
                        // Not the showColumnFilters prop: in EDS it also turns on manualFiltering,
                        // which would stop the in-browser column filters.
                        initialState={{ showColumnFilters: true }}
                        enableSorting
                        manualSorting
                        enableSortingRemoval={false}
                        enableMultiSort={false}
                        state={{ sorting: sortingState(filters.order) }}
                        onSortingChange={handleSortingChange}
                    />
                    <Pagination
                        count={pagination.count}
                        rowsPerPage={pagination.rowsPerPage}
                        page={pagination.page}
                        onPageChange={handlePageChange}
                        onRowsPerPageChange={handleRowsPerPageChange}
                    />
                </Paper>
            )}
        </div>
    );
};

export default FileListPanel;
