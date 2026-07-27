import { MenuConfig } from '../core/models/shell-config';

export const MENU_CONFIGS: MenuConfig[] = [
  { id: 'overview', label: 'Overview', icon: 'layout-dashboard', order: 10 },
  { id: 'analytics', label: 'Analytics', icon: 'chart-no-axes-combined', order: 20 },
  {
    id: 'executive-report',
    parentId: 'analytics',
    label: 'Executive report',
    icon: 'presentation',
    order: 10,
  },
  {
    id: 'web-insights',
    parentId: 'analytics',
    label: 'Web insights',
    icon: 'globe-2',
    order: 20,
  },
  { id: 'operations', label: 'Operations', icon: 'panels-top-left', order: 30 },
  {
    id: 'order-center',
    parentId: 'operations',
    label: 'Order center',
    icon: 'package-check',
    order: 10,
  },
  {
    id: 'inventory',
    parentId: 'operations',
    label: 'Inventory',
    icon: 'boxes',
    order: 20,
  },
];
