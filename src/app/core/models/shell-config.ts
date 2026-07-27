export type WidgetType =
  | 'native'
  | 'mfe'
  | 'mount'
  | 'web-component'
  | 'iframe'
  | 'power-bi'
  | 'html';

export type ApplicationStatus = 'draft' | 'validated' | 'published' | 'disabled';

export interface ShellSettings {
  appName: string;
  environment: string;
  sidebarWidth: number;
  contentMaxWidth: number;
  density: 'comfortable' | 'compact';
}

export interface MenuConfig {
  id: string;
  label: string;
  icon: string;
  order: number;
  parentId?: string;
  description?: string;
}

interface BaseWidgetConfig {
  id: string;
  title: string;
  type: WidgetType;
  description?: string;
  height?: number;
  status?: ApplicationStatus;
  owner?: string;
  version?: string;
  tags?: string[];
}

export interface NativeWidgetConfig extends BaseWidgetConfig {
  type: 'native';
  view:
    | 'overview'
    | 'activity'
    | 'operations'
    | 'healthcare'
    | 'care-summary'
    | 'banking'
    | 'forms'
    | 'hospitality'
    | 'media'
    | 'architecture'
    | 'admin';
}

export interface MfeWidgetConfig extends BaseWidgetConfig {
  type: 'mfe';
  remoteEntry: string;
  remoteName: string;
  exposedModule: string;
  moduleName: string;
  componentName: string;
  inputs?: Record<string, unknown>;
  demoView?: NativeWidgetConfig['view'];
  autoLoad?: boolean;
}

export interface IframeWidgetConfig extends BaseWidgetConfig {
  type: 'iframe';
  url: string;
  sandbox?: string;
  allow?: string;
}

export interface WebComponentWidgetConfig extends BaseWidgetConfig {
  type: 'web-component';
  scriptUrl: string;
  tagName: string;
  properties?: Record<string, unknown>;
}

export interface MountWidgetConfig extends BaseWidgetConfig {
  type: 'mount';
  scriptUrl: string;
  globalName: string;
  properties?: Record<string, unknown>;
}

export interface PowerBiWidgetConfig extends BaseWidgetConfig {
  type: 'power-bi';
  embedUrl: string;
  reportId: string;
  accessToken?: string;
}

export interface HtmlWidgetConfig extends BaseWidgetConfig {
  type: 'html';
  html: string;
}

export type WidgetConfig =
  | NativeWidgetConfig
  | MfeWidgetConfig
  | MountWidgetConfig
  | WebComponentWidgetConfig
  | IframeWidgetConfig
  | PowerBiWidgetConfig
  | HtmlWidgetConfig;

export interface LayoutConfig {
  id: string;
  menuId: string;
  title: string;
  eyebrow: string;
  widgetIds: string[];
  presentation: {
    columns: 1 | 2 | 3;
    gap: number;
  };
}

export interface MenuItem extends MenuConfig {
  path: string;
  children?: MenuItem[];
}

export interface ResolvedPage {
  layoutId: string;
  path: string;
  title: string;
  eyebrow: string;
  columns: 1 | 2 | 3;
  gap: number;
  widgets: WidgetConfig[];
}

export interface RouteConfig {
  path: string;
  menuId: string;
  layoutId?: string;
}

export interface ShellViewModel {
  settings: ShellSettings;
  menu: MenuItem[];
  page: ResolvedPage;
  activePath: string;
}
