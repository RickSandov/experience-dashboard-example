import { useMemo } from 'react';
import {
    AdvancedTable,
    CircularProgress,
    Alert,
    IconButton,
    Typography,
    TextLink,
    INLINE_VARIANT,
    makeStyles,
} from '@ellucian/react-design-system/core';
import { spacing400 } from '@ellucian/react-design-system/core/styles/tokens';
import { Download } from '@ellucian/ds-icons/lib';

import useDashboardStore from '../../../store/useDashboardStore';
import useMockableEthosQuery from '../../../hooks/useMockableEthosQuery';
import useFileDownload from '../../../hooks/useFileDownload';
import DashboardFilterBar from '../../molecules/Dashboard/DashboardFilterBar';
import FileDetailDrawer from '../../molecules/Dashboard/FileDetailDrawer';

const useStyles = makeStyles({ name: 'FileProcessTab' })(() => ({
    container: {
        display: 'flex',
        flexDirection: 'column',
        gap: spacing400,
    },
    downloadCell: {
        display: 'flex',
        alignItems: 'center',
        gap: spacing400,
    },
}));

// AdvancedTable's muiTableBodyRowProps is merged for-in against a plain object by the
// EDS wrapper before forwarding to material-react-table, so a function value there is
// silently dropped (confirmed by tracing path_design_system.js) — row-click must instead
// be a normal onClick on an element rendered by a column Cell.
const FileNameCell = ({ row, config, openDrawer }) => (
    <TextLink
        href="#"
        onClick={(event) => {
            event.preventDefault();
            openDrawer(config.tab, row.original.fileName);
        }}
    >
        {row.original.fileName}
    </TextLink>
);

// Per-row download button. useFileDownload can't be called inside a .map() callback
// (rules of hooks), so it lives in its own component used as an AdvancedTable Cell.
const DownloadCell = ({ row, config, classes }) => {
    const fileName = row.original.fileName;
    const { download, isDownloading, error } = useFileDownload({
        url: config.buildDownloadUrl(fileName),
        ...config.downloadMock,
    });

    return (
        <div className={classes.downloadCell}>
            {isDownloading ? (
                <CircularProgress aria-label={`Downloading ${fileName}`} />
            ) : (
                <IconButton
                    aria-label={`Download ${fileName}`}
                    color="gray"
                    onClick={(event) => {
                        event.stopPropagation();
                        download(fileName);
                    }}
                >
                    <Download />
                </IconButton>
            )}
            {error ? (
                <Alert
                    alertType="error"
                    variant={INLINE_VARIANT}
                    open
                    text="Unable to download file."
                />
            ) : null}
        </div>
    );
};

/**
 * FileProcessTab
 *
 * Generic file-list + detail-drawer organism shared by the Applications, Person-ID,
 * and Decisions dashboard tabs. All behavior (filters, list query, columns, drawer
 * detail/download) is driven entirely by the given tab `config`
 * (see src/components/organisms/Dashboard/config/*.js for the config shape).
 *
 * @param {Object} props
 * @param {Object} props.config - tab config object (Task 6 exports)
 */
const FileProcessTab = ({ config }) => {
    const { classes } = useStyles();
    const filters = useDashboardStore((state) => state.filters[config.tab]);
    const setFilter = useDashboardStore((state) => state.setFilter);
    const openDrawer = useDashboardStore((state) => state.openDrawer);
    const drawerFileName = useDashboardStore((state) =>
        state.drawer.tab === config.tab ? state.drawer.fileName : null
    );

    const { data, isLoading, isError } = useMockableEthosQuery(
        ['dashboard', config.tab, 'files', filters],
        config.buildListUrl(filters),
        { ...config.listMock }
    );

    const columns = useMemo(
        () => [
            ...config.fileListColumns.map((column) =>
                column.accessorKey === 'fileName'
                    ? {
                          ...column,
                          Cell: ({ row }) => (
                              <FileNameCell row={row} config={config} openDrawer={openDrawer} />
                          ),
                      }
                    : column
            ),
            {
                id: 'download',
                header: '',
                Cell: ({ row }) => <DownloadCell row={row} config={config} classes={classes} />,
            },
        ],
        [config, classes, openDrawer]
    );

    const handleFilterChange = (key, value) => setFilter(config.tab, { [key]: value });

    return (
        <div className={classes.container}>
            <DashboardFilterBar
                filters={config.filterFields}
                values={filters}
                onChange={handleFilterChange}
            />
            {isLoading ? (
                <CircularProgress aria-label={`Loading ${config.title} files`} />
            ) : isError ? (
                <Alert
                    alertType="error"
                    variant={INLINE_VARIANT}
                    open
                    text="Unable to load files."
                />
            ) : data?.length === 0 ? (
                <Typography>No files match the current filters.</Typography>
            ) : (
                <AdvancedTable columns={columns} data={data} />
            )}
            <FileDetailDrawer
                tab={config.tab}
                columns={config.detailColumns}
                defaultHiddenColumnKeys={config.defaultHiddenDetailColumnKeys ?? []}
                buildDetailUrl={(fileName) => config.buildDetailUrl(fileName, filters)}
                mock={config.detailMock.mock}
                mockData={config.detailMock.mockData}
                downloadUrl={drawerFileName ? config.buildDownloadUrl(drawerFileName) : undefined}
                downloadMock={config.downloadMock.mock}
                downloadMockData={config.downloadMock.mockData}
            />
        </div>
    );
};

export default FileProcessTab;
