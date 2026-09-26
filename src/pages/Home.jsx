import { spacing20 } from '@ellucian/react-design-system/core/styles/tokens';
import { makeStyles } from '@ellucian/react-design-system/core';
import { usePageControl } from '@ellucian/experience-extension-utils';

import SlateBannerDashboard from '../components/organisms/Dashboard/SlateBannerDashboard';

const useStyles = makeStyles()({
    card: {
        margin: `0 ${spacing20}`,
    }
});

const HomePage = () => {
    const { classes } = useStyles();
    const { setPageTitle } = usePageControl();

    setPageTitle('Slate-Banner Dashboard');

    return (
        <div className={classes.card}>
            <SlateBannerDashboard />
        </div>
    );
};

export default HomePage;
