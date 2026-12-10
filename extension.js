module.exports = {
    name: 'SlateBannerDashboard',
    publisher: 'Sample',
    cards: [{
        type: 'SlateBannerDashboardCard',
        source: './src/cards/SlateBannerDashboardCard',
        title: 'SlateBannerDashboard',
        displayCardType: 'SlateBannerDashboard',
        description: 'Card to access Slate-Banner dashboard',
        pageRoute: {
            route: '/',
            excludeClickSelectors: ['a']
        },
        configuration: {
            server: [
                {
                    key: 'ethosApiKey',
                    label: 'Ethos API Key',
                    type: 'password',
                    required: true
                },
                {
                    key: 'sftpUsername',
                    label: 'SFTP Username',
                    required: true
                },
                {
                    key: 'sftpHost',
                    label: 'SFTP Host',
                    required: true
                },
                {
                    key: 'sftpPassword',
                    label: 'SFTP Password',
                    type: 'password',
                    required: true
                },
            ]
        },
    }],
    page: {
        source: './src/pages/router.jsx',
        applyCardRoles: true
    }
};