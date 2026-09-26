import {
    Drawer,
    Typography,
    IconButton,
    CircularProgress,
    Alert,
    AdvancedTable,
    INLINE_VARIANT,
    makeStyles,
} from '@ellucian/react-design-system/core';
import { spacing400 } from '@ellucian/react-design-system/core/styles/tokens';
import { Download } from '@ellucian/ds-icons/lib';

import useDashboardStore from '../../../store/useDashboardStore';
import useMockableEthosQuery from '../../../hooks/useMockableEthosQuery';
import useFileDownload from '../../../hooks/useFileDownload';

const useStyles = makeStyles({ name: 'FileDetailDrawer' })(() => ({
    container: {
        width: '480px',
        padding: spacing400,
    },
    header: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
}));

/**
 * FileDetailDrawer
 *
 * Drawer showing a single file's row-level detail table, gated to the given tab by the
 * shared drawer state in useDashboardStore. One instance is rendered per file-based tab.
 *
 * @param {Object} props
 * @param {string} props.tab - dashboard tab this drawer instance belongs to
 * @param {Array} props.columns - AdvancedTable column definitions for the detail rows
 * @param {Array<string>} [props.defaultHiddenColumnKeys] - accessorKeys hidden by default
 * @param {(fileName: string) => string} props.buildDetailUrl - resolves the detail URL for the open file
 * @param {boolean} [props.mock] - use mock detail data instead of the live endpoint
 * @param {*} [props.mockData] - mock detail data (shape: { rows: Array })
 * @param {string} [props.downloadUrl] - resource URL used to download the open file
 * @param {boolean} [props.downloadMock] - use mock download data instead of the live endpoint
 * @param {*} [props.downloadMockData] - mock download payload
 */
const FileDetailDrawer = ({
    tab,
    columns,
    defaultHiddenColumnKeys = [],
    buildDetailUrl,
    mock,
    mockData,
    downloadUrl,
    downloadMock,
    downloadMockData,
}) => {
    const { classes } = useStyles();
    const { drawer, closeDrawer } = useDashboardStore();
    const isOpenForThisTab = drawer.open && drawer.tab === tab;

    const { data, isLoading, isError } = useMockableEthosQuery(
        ['dashboard', tab, 'files', 'detail', drawer.fileName],
        buildDetailUrl(drawer.fileName),
        { mock, mockData, enabled: isOpenForThisTab }
    );

    const { download, error: downloadError } = useFileDownload({
        url: downloadUrl,
        mock: downloadMock,
        mockData: downloadMockData,
    });

    if (drawer.tab !== tab) {
        return null;
    }

    return (
        <Drawer anchor="right" open={isOpenForThisTab} onClose={closeDrawer}>
            <div className={classes.container}>
                <div className={classes.header}>
                    <Typography variant="h3">{drawer.fileName}</Typography>
                    <IconButton
                        aria-label="Download file"
                        color="gray"
                        onClick={() => download(drawer.fileName)}
                    >
                        <Download />
                    </IconButton>
                </div>
                {downloadError ? (
                    <Alert
                        alertType="error"
                        variant={INLINE_VARIANT}
                        open
                        text="Unable to download file."
                    />
                ) : null}
                {isLoading ? (
                    <CircularProgress aria-label="Loading file detail" />
                ) : isError ? (
                    <Alert
                        alertType="error"
                        variant={INLINE_VARIANT}
                        open
                        text="Unable to load file detail."
                    />
                ) : (
                    <AdvancedTable
                        columns={columns}
                        data={data?.rows ?? []}
                        initialState={{
                            columnVisibility: Object.fromEntries(
                                defaultHiddenColumnKeys.map((key) => [key, false])
                            ),
                        }}
                    />
                )}
            </div>
        </Drawer>
    );
};

export default FileDetailDrawer;
