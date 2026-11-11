import { useCallback } from 'react';
import { useHistory } from 'react-router-dom';
import {
    Alert,
    CircularProgress,
    INLINE_VARIANT,
    Pagination,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextLink,
    Typography,
    makeStyles,
} from '@ellucian/react-design-system/core';
import { spacing400 } from '@ellucian/react-design-system/core/styles/tokens';

import useDashboardStore from '../../../store/useDashboardStore';
import useMockableEthosQuery from '../../../hooks/useMockableEthosQuery';
import { pageView } from '../../../domain/pagination';
import { formatDateTime, displayValue } from '../../../domain/format';
import { filePath } from '../../../pages/routes';
import DashboardFilterBar from '../../molecules/Dashboard/DashboardFilterBar';
import DownloadFileButton from '../../molecules/Dashboard/DownloadFileButton';
import StatusBadge from '../../molecules/Dashboard/StatusBadge';

const FILTER_FIELDS = [
    {
        key: 'status',
        label: 'Status',
        type: 'dropdown',
        options: [
            { value: 'pending', label: 'Pending' },
            { value: 'processed', label: 'Processed' },
        ],
    },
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
    tableWrapper: {
        overflowX: 'auto',
    },
}));

/**
 * FileListPanel
 *
 * One dashboard tab: filters plus the server-paginated file list for a file type
 * (spec § DashboardPage). Filters and page live in useDashboardStore.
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
    // Paging follows the offset/limit the backend applied (it caps limit at 50).
    const pagination = pageView(data, filters);
    const handlePageChange = (_event, nextPage) => setOffset(config.type, pagination.offsetOfPage(nextPage));
    const handleRowsPerPageChange = useCallback(
        (event) => setFilter(config.type, { limit: Number(event.target.value) }),
        [config.type, setFilter]
    );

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
                    <div className={classes.tableWrapper}>
                        <Table aria-label={`${config.title} files`}>
                            <TableHead>
                                <TableRow>
                                    <TableCell>File name</TableCell>
                                    <TableCell>Received</TableCell>
                                    <TableCell>Processed</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Rows</TableCell>
                                    <TableCell>Download</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {files.map((file) => (
                                    <TableRow key={file.fileName}>
                                        <TableCell component="th" scope="row">
                                            <TextLink
                                                href={history.createHref({ pathname: filePath(config.type, file.fileName) })}
                                                onClick={(event) => {
                                                    event.preventDefault();
                                                    history.push(filePath(config.type, file.fileName));
                                                }}
                                            >
                                                {file.fileName}
                                            </TextLink>
                                        </TableCell>
                                        <TableCell>{formatDateTime(file.receivedAt)}</TableCell>
                                        <TableCell>{formatDateTime(file.processedAt)}</TableCell>
                                        <TableCell><StatusBadge status={file.status} /></TableCell>
                                        <TableCell>{displayValue(file.totalRows)}</TableCell>
                                        <TableCell>
                                            <DownloadFileButton config={config} fileName={file.fileName} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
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
