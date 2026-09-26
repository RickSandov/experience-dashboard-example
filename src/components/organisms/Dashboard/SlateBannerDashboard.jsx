import { Tabs, Tab } from '@ellucian/react-design-system/core';

import useDashboardStore from '../../../store/useDashboardStore';
import FileProcessTab from './FileProcessTab';
import ApplyApplicationsTab from './ApplyApplicationsTab';
import applicationsTabConfig from './config/applicationsTab';
import applyTabConfig from './config/applyTab';
import personIdTabConfig from './config/personIdTab';
import decisionsTabConfig from './config/decisionsTab';

const APPLY_TAB_KEY = 'apply';

/**
 * SlateBannerDashboard
 *
 * Top-level tabs shell switching between the 4 dashboard tabs. All state lives in
 * useDashboardStore; only the active tab's panel is rendered.
 */
const SlateBannerDashboard = () => {
    const activeTab = useDashboardStore((state) => state.activeTab);
    const setActiveTab = useDashboardStore((state) => state.setActiveTab);
    const closeDrawer = useDashboardStore((state) => state.closeDrawer);

    // Close any open drawer before switching tabs so it can never appear to belong
    // to the tab it was opened under.
    const handleChange = (event, nextValue) => {
        closeDrawer();
        setActiveTab(nextValue);
    };

    return (
        <div id="SlateBannerDashboard_Container">
            <Tabs id="SlateBannerDashboard_Tabs" onChange={handleChange} value={activeTab}>
                <Tab id="SlateBannerDashboard_Tab_Applications" value={applicationsTabConfig.tab} label={applicationsTabConfig.title} />
                <Tab id="SlateBannerDashboard_Tab_Apply" value={APPLY_TAB_KEY} label={applyTabConfig.title} />
                <Tab id="SlateBannerDashboard_Tab_PersonId" value={personIdTabConfig.tab} label={personIdTabConfig.title} />
                <Tab id="SlateBannerDashboard_Tab_Decisions" value={decisionsTabConfig.tab} label={decisionsTabConfig.title} />
            </Tabs>
            {activeTab === applicationsTabConfig.tab && <FileProcessTab config={applicationsTabConfig} />}
            {activeTab === APPLY_TAB_KEY && <ApplyApplicationsTab />}
            {activeTab === personIdTabConfig.tab && <FileProcessTab config={personIdTabConfig} />}
            {activeTab === decisionsTabConfig.tab && <FileProcessTab config={decisionsTabConfig} />}
        </div>
    );
};

export default SlateBannerDashboard;
