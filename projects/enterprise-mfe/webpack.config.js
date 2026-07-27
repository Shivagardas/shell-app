const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({

  name: 'enterpriseUi',
  filename: 'remoteEntry.js',

  exposes: {
    './EnterpriseWidgetsModule': './projects/enterprise-mfe/src/app/enterprise-widgets.module.ts',
  },

  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

});
