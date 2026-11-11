import { Tabs, Tab, makeStyles, Card } from '@ellucian/react-design-system/core';

import useDashboardStore from '../../../store/useDashboardStore';
import FileListPanel from './FileListPanel';
import { CONFIGS, TYPE_ORDER } from './config';

const useStyles = makeStyles({ name: 'SlateBannerDashboard' })(() => ({
    container: {
        marginBottom: '30px',
    },
}));

/**
 * SlateBannerDashboard
 *
 * One tab per file type (applications, Banner IDs, decisions, deposits); only the active
 * tab's file list is rendered. Active tab and filters live in useDashboardStore.
 */
const SlateBannerDashboard = () => {
    const { classes } = useStyles();
    const activeTab = useDashboardStore((state) => state.activeTab);
    const setActiveTab = useDashboardStore((state) => state.setActiveTab);

    return (
        <div id="SlateBannerDashboard_Container">
            <div className={classes.container}>
                <Tabs id="SlateBannerDashboard_Tabs" onChange={(_event, nextValue) => setActiveTab(nextValue)} value={activeTab}>
                    {TYPE_ORDER.map((type) => (
                        <Tab key={type} id={`SlateBannerDashboard_Tab_${type}`} value={type} label={CONFIGS[type].title} />
                    ))}
                </Tabs>
            </div>
            <Card>
                <FileListPanel key={activeTab} config={CONFIGS[activeTab]} />
            </Card>
        </div>
    );
};

export default SlateBannerDashboard;
