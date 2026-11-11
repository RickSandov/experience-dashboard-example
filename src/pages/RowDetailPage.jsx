import { useParams } from 'react-router-dom';
import { Typography, makeStyles } from '@ellucian/react-design-system/core';
import { spacing20, spacing400 } from '@ellucian/react-design-system/core/styles/tokens';

import { CONFIGS } from '../components/organisms/Dashboard/config';
import DashboardBreadcrumbs from '../components/molecules/Dashboard/DashboardBreadcrumbs';
import { decodeSegment } from './routes';

const useStyles = makeStyles({ name: 'RowDetailPage' })(() => ({
    page: {
        margin: `0 ${spacing20}`,
        display: 'flex',
        flexDirection: 'column',
        gap: spacing400,
    },
}));

/**
 * RowDetailPage — /files/:type/:fileName/rows/:rowNumber
 *
 * Placeholder with breadcrumbs and heading until unit 6 adds the Banner and file panels.
 */
const RowDetailPage = () => {
    const { classes } = useStyles();
    const params = useParams();
    const fileName = decodeSegment(params.fileName);
    const type = decodeSegment(params.type);
    const rowNumber = decodeSegment(params.rowNumber);
    const config = Object.hasOwn(CONFIGS, type) ? CONFIGS[type] : null;

    return (
        <div className={classes.page}>
            <DashboardBreadcrumbs type={type} typeTitle={config?.title} fileName={fileName} rowNumber={rowNumber} />
            <Typography variant="h2">Row {rowNumber}</Typography>
        </div>
    );
};

export default RowDetailPage;
