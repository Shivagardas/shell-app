import { LayoutConfig, ShellSettings } from '../core/models/shell-config';

export const SHELL_SETTINGS: ShellSettings = {
  appName: 'Nexus',
  environment: 'Production',
  sidebarWidth: 256,
  contentMaxWidth: 1600,
  density: 'compact',
};

export const LAYOUT_CONFIGS: LayoutConfig[] = [
  {
    id: 'overview-layout',
    menuId: 'overview',
    title: 'Workspace overview',
    eyebrow: 'Today, 27 July',
    widgetIds: ['overview-kpis', 'recent-activity'],
    presentation: { columns: 1, gap: 18 },
  },
  {
    id: 'executive-layout',
    menuId: 'executive-report',
    title: 'Executive report',
    eyebrow: 'Analytics / Leadership',
    widgetIds: ['powerbi-executive'],
    presentation: { columns: 1, gap: 18 },
  },
  {
    id: 'web-insights-layout',
    menuId: 'web-insights',
    title: 'Web insights',
    eyebrow: 'Analytics / Digital',
    widgetIds: ['web-frame'],
    presentation: { columns: 1, gap: 18 },
  },
  {
    id: 'orders-layout',
    menuId: 'order-center',
    title: 'Order center',
    eyebrow: 'Operations / Fulfilment',
    widgetIds: ['orders-mfe'],
    presentation: { columns: 1, gap: 18 },
  },
  {
    id: 'inventory-layout',
    menuId: 'inventory',
    title: 'Inventory',
    eyebrow: 'Operations / Supply',
    widgetIds: ['inventory-status'],
    presentation: { columns: 1, gap: 18 },
  },
];
