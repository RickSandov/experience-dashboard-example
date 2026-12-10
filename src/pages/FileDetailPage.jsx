import { useEffect, useState } from 'react';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import {
    Alert,
    Card,
    CircularProgress,
    INLINE_VARIANT,
    Pagination,
    Paper,
    TextField,
    Typography,
    makeStyles,
} from '@ellucian/react-design-system/core';
import { spacing20, spacing400 } from '@ellucian/react-design-system/core/styles/tokens';
import { usePageControl } from '@ellucian/experience-extension-utils';

import useMockableEthosQuery from '../hooks/useMockableEthosQuery';
import { CONFIGS } from '../components/organisms/Dashboard/config';
import DashboardBreadcrumbs from '../components/molecules/Dashboard/DashboardBreadcrumbs';
import DownloadFileButton from '../components/molecules/Dashboard/DownloadFileButton';
import RowsTable from '../components/molecules/Dashboard/RowsTable';
import StatusBadge from '../components/molecules/Dashboard/StatusBadge';
import { formatDateTime, formatFileSize, displayValue } from '../domain/format';
import { processedAtOf } from '../domain/fileSummary';
import { pageView } from '../domain/pagination';
import { decodeSegment, readRowsQuery, rowsSearch } from './routes';

const SEARCH_DEBOUNCE_MS = 300;

const useStyles = makeStyles({ name: 'FileDetailPage' })(() => ({
    page: {
        margin: `0 ${spacing20}`,
        display: 'flex',
        flexDirection: 'column',
        gap: spacing400,
    },
    content: {
        display: 'flex',
        flexDirection: 'column',
        gap: spacing400,
        padding: spacing400,
    },
    header: {
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing400,
    },
    facts: {
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: spacing400,
    },
    tableWrapper: {
        overflowX: 'auto',
    },
}));

/**
 * FileDetailPage — /files/:type/:fileName (spec § FileDetailPage)
 *
 * File header (status, dates, rows, download), row search and the server-paginated rows
 * table. q/offset/limit live in the URL query so a link reopens the same page.
 */
const FileDetailPage = () => {
    const { classes } = useStyles();
    const { setPageTitle } = usePageControl();
    const history = useHistory();
    const location = useLocation();
    const params = useParams();
    const type = decodeSegment(params.type);
    const fileName = decodeSegment(params.fileName);
    const config = Object.hasOwn(CONFIGS, type) ? CONFIGS[type] : null;
    const { q, offset, limit, levelCode, status } = readRowsQuery(location.search);
    const context = { levelCode, status };

    const [searchText, setSearchText] = useState(q);

    useEffect(() => {
        setPageTitle(fileName);
    }, [setPageTitle, fileName]);

    // Keep the field in sync when the URL changes (back/forward, breadcrumb).
    useEffect(() => {
        setSearchText(q);
    }, [q]);

    // Debounced search: a new q goes back to the first page.
    useEffect(() => {
        if (searchText === q) return undefined;
        const timer = window.setTimeout(() => {
            history.replace({ pathname: location.pathname, search: rowsSearch({ levelCode, status, q: searchText, offset: 0, limit }) });
        }, SEARCH_DEBOUNCE_MS);
        return () => window.clearTimeout(timer);
    }, [searchText, q, limit, levelCode, status, history, location.pathname]);

    const { data, isLoading, isError } = useMockableEthosQuery(
        ['fileRows', type, fileName, levelCode, status, q, offset, limit],
        config ? config.rowsUrl(fileName, { q, offset, limit, levelCode, status }) : undefined,
        {
            mock: Boolean(config?.mock.rows),
            mockData: () => config.mockRows(fileName, { q, offset, limit }),
            enabled: Boolean(config),
        }
    );

    if (!config) {
        return (
            <div className={classes.page}>
                <DashboardBreadcrumbs type={type} fileName={fileName} />
                <Alert alertType="error" variant={INLINE_VARIANT} open text={`Unknown file type "${type}".`} />
            </div>
        );
    }

    const pagination = pageView(data, { offset, limit });
    const goTo = (next) => history.push({ pathname: location.pathname, search: rowsSearch({ ...context, q, offset, limit, ...next }) });
    const file = data?.file;
    const rows = data?.data ?? [];

    return (
        <div className={classes.page}>
            <DashboardBreadcrumbs type={type} typeTitle={config.title} fileName={fileName} context={context} />
            <Card>
                <div className={classes.content}>
                    <div className={classes.header}>
                        <Typography variant="h2">{fileName}</Typography>
                        <DownloadFileButton config={config} fileName={fileName} />
                    </div>
                    {file ? (
                        <div className={classes.facts}>
                            <StatusBadge status={file.status} />
                            <Typography>Received: {formatDateTime(file.receivedAt)}</Typography>
                            <Typography>Processed: {formatDateTime(processedAtOf(file))}</Typography>
                            <Typography>Level: {displayValue(file.levelCode)}</Typography>
                            <Typography>Size: {formatFileSize(file.fileSizeKb)}</Typography>
                        </div>
                    ) : null}
                    <TextField
                        id="FileDetailPage_Search"
                        label="Search rows (ID or name)"
                        value={searchText}
                        onChange={(event) => setSearchText(event.target.value)}
                    />
                    {isLoading ? (
                        <CircularProgress aria-label={`Loading rows of ${fileName}`} />
                    ) : isError ? (
                        <Alert alertType="error" variant={INLINE_VARIANT} open text="Unable to load the file rows." />
                    ) : rows.length === 0 ? (
                        <Typography>{q ? 'No rows match the search.' : 'This file has no rows.'}</Typography>
                    ) : (
                        <Paper>
                            <div className={classes.tableWrapper}>
                                <RowsTable config={config} fileName={fileName} rows={rows} context={context} />
                            </div>
                            <Pagination
                                count={pagination.count}
                                rowsPerPage={pagination.rowsPerPage}
                                page={pagination.page}
                                onPageChange={(_event, nextPage) => goTo({ offset: pagination.offsetOfPage(nextPage) })}
                                onRowsPerPageChange={(event) => goTo({ offset: 0, limit: Number(event.target.value) })}
                            />
                        </Paper>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default FileDetailPage;
