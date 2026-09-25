module.exports = {
    name: 'SlateBannerDashboard',
    publisher: 'Sample',
    cards: [{
        type: 'SlateBannerDashboardCard',
        source: './src/cards/SlateBannerDashboardCard',
        title: 'SlateBannerDashboard Card',
        displayCardType: 'SlateBannerDashboard Card',
        description: 'This is an introductory card to the Ellucian Experience SDK',
        pageRoute: {
            route: '/',
            excludeClickSelectors: ['a']
        }
    }],
    page: {
        source: './src/page/router.jsx',
        applyCardRoles: true
    }
};