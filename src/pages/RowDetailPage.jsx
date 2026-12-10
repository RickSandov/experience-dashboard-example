import { useEffect } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import {
    Alert,
    Card,
    CircularProgress,
    INLINE_VARIANT,
    Typography,
    makeStyles,
} from '@ellucian/react-design-system/core';
import { spacing20, spacing400 } from '@ellucian/react-design-system/core/styles/tokens';
import { usePageControl } from '@ellucian/experience-extension-utils';

import useMockableEthosQuery from '../hooks/useMockableEthosQuery';
import { CONFIGS } from '../components/organisms/Dashboard/config';
import DashboardBreadcrumbs from '../components/molecules/Dashboard/DashboardBreadcrumbs';
import StatusBadge from '../components/molecules/Dashboard/StatusBadge';
import KeyValueTable from '../components/organisms/RowDetail/KeyValueTable';
import BannerRecordsTable from '../components/organisms/RowDetail/BannerRecordsTable';
import ApplicationFieldTabs from '../components/organisms/RowDetail/ApplicationFieldTabs';
import { emptyBannerMessage, keyValueEntries, rowAlert } from '../domain/rowDetail';
import { decodeSegment, readFileContext } from './routes';

const useStyles = makeStyles({ name: 'RowDetailPage' })(() => ({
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
        gap: spacing400,
    },
    tableWrapper: {
        overflowX: 'auto',
    },
}));

/**
 * Banner section of a row: every Banner record with the inferred match (decisions,
 * deposits), or Banner data as key/value pairs (other types), or why there is none.
 */
const BannerSection = ({ config, row, classes }) => {
    if (row.bannerData == null) {
        return <Typography>{emptyBannerMessage(row.result?.status)}</Typography>;
    }
    if (config.bannerRecords) {
        return (
            <div className={classes.tableWrapper}>
                <BannerRecordsTable
                    records={config.bannerRecords(row)}
                    preferredColumns={config.bannerRecordColumns}
                    match={config.matchRow(row)}
                    label="Banner records"
                />
            </div>
        );
    }
    return <KeyValueTable entries={keyValueEntries(row.bannerData)} label="Banner data" />;
};

/**
 * RowDetailPage — /files/:type/:fileName/rows/:rowNumber (spec § RowDetailPage)
 *
 * Result status and alert, then the Banner data (first) and the file row. Applications
 * have too many fields for one list, so they use tabs (Banner first, then field groups).
 */
const RowDetailPage = () => {
    const { classes } = useStyles();
    const { setPageTitle } = usePageControl();
    const params = useParams();
    const type = decodeSegment(params.type);
    const fileName = decodeSegment(params.fileName);
    const rowNumber = decodeSegment(params.rowNumber);
    const { levelCode, status } = readFileContext(useLocation().search);
    const config = Object.hasOwn(CONFIGS, type) ? CONFIGS[type] : null;

    useEffect(() => {
        setPageTitle(`${fileName} · Row ${rowNumber}`);
    }, [setPageTitle, fileName, rowNumber]);

    const { data, isLoading, isError } = useMockableEthosQuery(
        ['fileRow', type, fileName, levelCode, status, rowNumber],
        config ? config.rowsUrl(fileName, { rowNumber, levelCode, status }) : undefined,
        {
            mock: Boolean(config?.mock.rows),
            mockData: () => config.mockRows(fileName, { rowNumber }),
            enabled: Boolean(config),
        }
    );

    const breadcrumbs = (
        <DashboardBreadcrumbs type={type} typeTitle={config?.title} fileName={fileName} rowNumber={rowNumber} context={{ levelCode, status }} />
    );

    if (!config) {
        return (
            <div className={classes.page}>
                {breadcrumbs}
                <Alert alertType="error" variant={INLINE_VARIANT} open text={`Unknown file type "${type}".`} />
            </div>
        );
    }

    const row = data?.data?.[0];
    const alert = row ? rowAlert(row.result) : null;

    return (
        <div className={classes.page}>
            {breadcrumbs}
            <Card>
                <div className={classes.content}>
                    {isLoading ? (
                        <CircularProgress aria-label={`Loading row ${rowNumber}`} />
                    ) : isError ? (
                        <Alert alertType="error" variant={INLINE_VARIANT} open text="Unable to load the row." />
                    ) : !row ? (
                        <Typography>Row not found.</Typography>
                    ) : (
                        <>
                            <div className={classes.header}>
                                <Typography variant="h2">Row {row.rowNumber}</Typography>
                                <StatusBadge status={row.result?.status} />
                            </div>
                            {alert ? <Alert alertType={alert.alertType} variant={INLINE_VARIANT} open text={alert.text} /> : null}
                            {config.type === 'applications' ? (
                                <ApplicationFieldTabs key={`${fileName}#${row.rowNumber}`} row={row} />
                            ) : (
                                <>
                                    {config.showBannerData ? (
                                        <>
                                            <Typography variant="h3">Banner</Typography>
                                            <BannerSection config={config} row={row} classes={classes} />
                                        </>
                                    ) : null}
                                    <Typography variant="h3">File row</Typography>
                                    <KeyValueTable entries={keyValueEntries(row.fileRow)} label="File row" />
                                </>
                            )}
                        </>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default RowDetailPage;
