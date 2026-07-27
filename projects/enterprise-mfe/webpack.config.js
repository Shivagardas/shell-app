const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({

  name: 'enterpriseUi',
  filename: 'remoteEntry.js',

  exposes: {
    './EnterpriseWidgetsModule': './projects/enterprise-mfe/src/app/enterprise-widgets.module.ts',
    './DynamicTable': './projects/enterprise-mfe/src/app/dynamic-table/dynamic-table.component.ts',
    './FilterForm': './projects/enterprise-mfe/src/app/filter-form/filter-form.component.ts',
    './ContentCatalog': './projects/enterprise-mfe/src/app/content-catalog/content-catalog.component.ts',
    './InsightChart': './projects/enterprise-mfe/src/app/insight-chart/insight-chart.component.ts',
    './BillingSummary': './projects/enterprise-mfe/src/app/billing-summary/billing-summary.component.ts',
  },

  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

});
