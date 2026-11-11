import { useState } from 'react';
import { Tab, Tabs, makeStyles } from '@ellucian/react-design-system/core';
import { spacing400 } from '@ellucian/react-design-system/core/styles/tokens';

import ApplicationBannerPanel from './ApplicationBannerPanel';
import KeyValueTable from './KeyValueTable';
import SchoolsTable from './SchoolsTable';
import { applicationTabs } from '../../../domain/applicationDetail';

const useStyles = makeStyles({ name: 'ApplicationFieldTabs' })(() => ({
    panel: {
        paddingTop: spacing400,
        overflowX: 'auto',
    },
}));

/**
 * ApplicationFieldTabs
 *
 * Applications row detail: the Banner tab first, then one tab per file field group
 * (Identity, Contact, Family, Application, Aid & events, Schools, Institution fields,
 * and Other when the row has unlisted columns), so every file field can be validated.
 *
 * @param {Object} props
 * @param {Object} props.row - RowEnvelope of an applications file
 */
const ApplicationFieldTabs = ({ row }) => {
    const { classes } = useStyles();
    const tabs = applicationTabs(row.fileRow);
    const [activeKey, setActiveKey] = useState('banner');
    const active = tabs.find((tab) => tab.key === activeKey) ?? tabs[0];

    return (
        <div>
            <Tabs id="ApplicationFieldTabs_Tabs" value={active.key} onChange={(_event, next) => setActiveKey(next)} scrollButtons>
                {tabs.map((tab) => (
                    <Tab key={tab.key} id={`ApplicationFieldTabs_Tab_${tab.key}`} value={tab.key} label={tab.label} />
                ))}
            </Tabs>
            <div className={classes.panel} role="tabpanel" aria-labelledby={`ApplicationFieldTabs_Tab_${active.key}`}>
                {active.key === 'banner' ? <ApplicationBannerPanel row={row} /> : null}
                {active.key === 'schools' ? <SchoolsTable fileRow={row.fileRow} /> : null}
                {active.key !== 'banner' && active.key !== 'schools' ? (
                    <KeyValueTable entries={active.entries} label={active.label} />
                ) : null}
            </div>
        </div>
    );
};

export default ApplicationFieldTabs;
