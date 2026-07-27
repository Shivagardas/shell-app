import { WidgetConfig } from '../core/models/shell-config';

export const WIDGET_CONFIGS: WidgetConfig[] = [
  { id: 'overview-kpis', title: 'Operating pulse', type: 'native', view: 'overview', height: 218 },
  { id: 'recent-activity', title: 'Recent activity', type: 'native', view: 'activity', height: 350 },
  {
    id: 'powerbi-executive',
    title: 'Business performance',
    description: 'Power BI report supplied by the widget API.',
    type: 'power-bi',
    embedUrl: 'https://app.powerbi.com/reportEmbed',
    reportId: 'replace-with-report-id',
    height: 620,
  },
  {
    id: 'web-frame',
    title: 'Digital experience',
    description: 'Sandboxed iframe renderer.',
    type: 'iframe',
    url: 'https://example.com',
    sandbox: 'allow-scripts allow-same-origin allow-forms',
    height: 560,
  },
  {
    id: 'orders-mfe',
    title: 'Order management',
    description: 'Webpack Module Federation renderer.',
    type: 'mfe',
    remoteEntry: 'http://localhost:4201/remoteEntry.js',
    remoteName: 'orders',
    exposedModule: './OrdersModule',
    moduleName: 'OrdersModule',
    componentName: 'OrdersComponent',
    inputs: { region: 'north-america' },
    height: 560,
  },
  { id: 'inventory-status', title: 'Inventory status', type: 'native', view: 'operations', height: 500 },
];
