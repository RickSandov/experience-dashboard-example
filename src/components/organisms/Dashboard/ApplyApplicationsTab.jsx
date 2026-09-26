import {
    AdvancedTable,
    CircularProgress,
    Alert,
    Typography,
    INLINE_VARIANT,
    makeStyles,
} from '@ellucian/react-design-system/core';
import { spacing400 } from '@ellucian/react-design-system/core/styles/tokens';

import useDashboardStore from '../../../store/useDashboardStore';
import useMockableEthosQuery from '../../../hooks/useMockableEthosQuery';
import DashboardFilterBar from '../../molecules/Dashboard/DashboardFilterBar';
import applyTabConfig from './config/applyTab';

const useStyles = makeStyles({ name: 'ApplyApplicationsTab' })(() => ({
    container: {
        display: 'flex',
        flexDirection: 'column',
        gap: spacing400,
    },
}));

/**
 * ApplyApplicationsTab
 *
 * Flat, filterable list of Slate Apply applications. Unlike FileProcessTab, this tab has
 * no drawer, download, or row-click (per design spec §3.2) — just a filter bar and table.
 */
const ApplyApplicationsTab = () => {
    const { classes } = useStyles();
    const filters = useDashboardStore((state) => state.filters.apply);
    const setFilter = useDashboardStore((state) => state.setFilter);

    const { data, isLoading, isError } = useMockableEthosQuery(
        ['dashboard', 'apply', 'applications', filters],
        applyTabConfig.buildListUrl(filters),
        { ...applyTabConfig.listMock }
    );

    const handleFilterChange = (key, value) => setFilter('apply', { [key]: value });

    return (
        <div className={classes.container}>
            <DashboardFilterBar
                filters={applyTabConfig.filterFields}
                values={filters}
                onChange={handleFilterChange}
            />
            {isLoading ? (
                <CircularProgress aria-label={`Loading ${applyTabConfig.title}`} />
            ) : isError ? (
                <Alert
                    alertType="error"
                    variant={INLINE_VARIANT}
                    open
                    text="Unable to load applications."
                />
            ) : data?.length === 0 ? (
                <Typography>No applications match the current filters.</Typography>
            ) : (
                <AdvancedTable columns={applyTabConfig.columns} data={data} />
            )}
        </div>
    );
};

export default ApplyApplicationsTab;
