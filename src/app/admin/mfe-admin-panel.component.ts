import {
  Component,
  ComponentRef,
  EnvironmentInjector,
  inject,
  signal,
  Type,
  ViewContainerRef,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import {
  ApplicationStatus,
  HtmlWidgetConfig,
  IframeWidgetConfig,
  MenuConfig,
  MfeWidgetConfig,
  MountWidgetConfig,
  NativeWidgetConfig,
  PowerBiWidgetConfig,
  WebComponentWidgetConfig,
  WidgetConfig,
  WidgetType,
} from '../core/models/shell-config';
import { RemoteModuleLoaderService } from '../core/services/remote-module-loader.service';
import { CpbConfigService } from '../service/cpb-config.service';
import { HtmlWidgetComponent } from '../widgets/html/html-widget.component';
import { IframeWidgetComponent } from '../widgets/iframe/iframe-widget.component';
import { MountWidgetComponent } from '../widgets/mount/mount-widget.component';
import { PowerBiWidgetComponent } from '../widgets/power-bi/power-bi-widget.component';
import { WebComponentWidgetComponent } from '../widgets/web-component/web-component-widget.component';

interface ComponentPreset {
  label: string;
  componentName: string;
  description: string;
  inputs: Record<string, unknown>;
}

type AdminTab = 'widgets' | 'menus';
type RegistryFilter = 'all' | WidgetType | ApplicationStatus;

@Component({
  selector: 'app-mfe-admin-panel',
  standalone: true,
  imports: [
    FormsModule,
    LucideAngularModule,
    HtmlWidgetComponent,
    IframeWidgetComponent,
    MountWidgetComponent,
    PowerBiWidgetComponent,
    WebComponentWidgetComponent,
  ],
  templateUrl: './mfe-admin-panel.component.html',
  styleUrl: './mfe-admin-panel.component.css',
})
export class MfeAdminPanelComponent {
  readonly config = inject(CpbConfigService);
  private readonly route = inject(ActivatedRoute);
  private readonly loader = inject(RemoteModuleLoaderService);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private componentRef?: ComponentRef<unknown>;
  readonly previewHost = viewChild.required('previewHost', { read: ViewContainerRef });

  readonly widgetTypes: { type: WidgetType; label: string; icon: string }[] = [
    { type: 'mfe', label: 'Webpack MFE', icon: 'blocks' },
    { type: 'mount', label: 'React mount', icon: 'component' },
    { type: 'web-component', label: 'Web Component', icon: 'component' },
    { type: 'iframe', label: 'Iframe', icon: 'panels-top-left' },
    { type: 'power-bi', label: 'Power BI', icon: 'file-chart-column' },
    { type: 'html', label: 'HTML', icon: 'code-2' },
    { type: 'native', label: 'Native', icon: 'component' },
  ];

  readonly presets: ComponentPreset[] = [
    {
      label: 'Dynamic table',
      componentName: 'DynamicTableComponent',
      description: 'Configurable columns and rows for operational data.',
      inputs: { title: 'Client account review', currency: 'USD' },
    },
    {
      label: 'Filter form',
      componentName: 'FilterFormComponent',
      description: 'Schema-driven inputs, dropdowns, validation, and actions.',
      inputs: { schemaId: 'client-search', submitLabel: 'Search records' },
    },
    {
      label: 'Content catalog',
      componentName: 'ContentCatalogComponent',
      description: 'Responsive image and description content for any domain.',
      inputs: { collectionId: 'featured-properties', pageSize: 3 },
    },
    {
      label: 'Insight chart',
      componentName: 'InsightChartComponent',
      description: 'Configurable series, labels, and units for operational trends.',
      inputs: { title: 'Monthly revenue', unit: '$' },
    },
    {
      label: 'Billing summary',
      componentName: 'BillingSummaryComponent',
      description: 'Reusable statement lines, totals, status, and payment actions.',
      inputs: { title: 'Current billing statement', currency: 'USD' },
    },
  ];

  readonly activeTab = signal<AdminTab>('widgets');
  readonly preview = signal<WidgetConfig | null>(null);
  readonly previewState = signal<'idle' | 'loading' | 'loaded' | 'error'>('idle');
  readonly message = signal('');
  readonly error = signal('');
  readonly editingWidgetId = signal<string | null>(null);
  readonly editingMenuId = signal<string | null>(null);
  readonly registryQuery = signal('');
  readonly registryFilter = signal<RegistryFilter>('all');
  readonly validatedFingerprint = signal<string | null>(null);

  widgetType: WidgetType = 'mfe';
  widgetId = 'client-demo-table';
  title = 'Client account review';
  description = 'Registered from the admin API contract.';
  owner = 'Platform experience';
  version = '1.0.0';
  tags = 'table, operations, reusable';
  applicationStatus: ApplicationStatus = 'draft';
  targetMenuId = 'ui-patterns';
  height = 560;
  remoteEntry = 'http://localhost:4201/remoteEntry.js?v=enterprise-ui';
  remoteName = 'enterpriseUi';
  exposedModule = './EnterpriseWidgetsModule';
  moduleName = 'EnterpriseWidgetsModule';
  componentName = 'DynamicTableComponent';
  inputsJson = JSON.stringify(this.presets[0].inputs, null, 2);
  iframeUrl = 'embeds/claims-workbench.html';
  powerBiUrl = 'https://app.powerbi.com/reportEmbed';
  reportId = 'client-report-demo';
  accessToken = '';
  htmlContent = '<h2>API content</h2><p>This trusted HTML is supplied by the widget record.</p>';
  nativeView: NativeWidgetConfig['view'] = 'overview';
  webComponentScriptUrl = 'web-components/status-board.js';
  webComponentTagName = 'enterprise-status-board';
  webComponentPropertiesJson = JSON.stringify(
    { heading: 'Release control', environment: 'Production' },
    null,
    2,
  );
  mountScriptUrl = 'mount-apps/operations-center.js';
  mountGlobalName = 'enterpriseOperations';
  mountPropertiesJson = JSON.stringify(
    { title: 'Operations command center', region: 'North America' },
    null,
    2,
  );

  menuId = '';
  menuLabel = '';
  menuIcon = 'component';
  menuParentId = '';
  menuOrder = 60;
  menuTitle = '';
  menuColumns: 1 | 2 | 3 = 1;

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      const mode = params.get('mode');
      if (mode === 'application') {
        this.activeTab.set('widgets');
        const target = params.get('target');
        if (target && this.targetMenus.some((menu) => menu.id === target)) {
          this.targetMenuId = target;
        }
        const applicationId = params.get('editApplication');
        const widget = this.config.widgetConfigs.value.find((item) => item.id === applicationId);
        const layout = this.config.layoutConfigs.value.find((item) =>
          item.widgetIds.includes(applicationId ?? ''),
        );
        if (widget) this.editWidget(widget, layout?.menuId ?? '');
        return;
      }

      if (mode === 'menu') {
        this.activeTab.set('menus');
        const editMenuId = params.get('editMenu');
        const menu = this.config.menuConfigs.value.find((item) => item.id === editMenuId);
        if (menu) {
          this.editMenu(menu);
          return;
        }

        const newMenuId = params.get('newMenu');
        const newMenuLabel = params.get('label');
        if (newMenuId) {
          this.resetMenu();
          this.menuId = newMenuId;
          this.menuLabel = newMenuLabel || newMenuId;
          this.menuTitle = newMenuLabel || newMenuId;
        }
      }
    });
  }

  get targetMenus(): MenuConfig[] {
    return this.config.menuConfigs.value.filter((menu) =>
      this.config.layoutConfigs.value.some((layout) => layout.menuId === menu.id),
    );
  }

  get rootMenus(): MenuConfig[] {
    return this.config.menuConfigs.value.filter((menu) => !menu.parentId && menu.id !== this.menuId);
  }

  get registeredWidgets(): { widget: WidgetConfig; menuLabel: string; menuId: string }[] {
    const query = this.registryQuery().trim().toLowerCase();
    const filter = this.registryFilter();
    return this.config.widgetConfigs.value
      .filter((widget) => widget.id !== 'mfe-admin')
      .map((widget) => {
        const layout = this.config.layoutConfigs.value.find((item) =>
          item.widgetIds.includes(widget.id),
        );
        const menu = this.config.menuConfigs.value.find((item) => item.id === layout?.menuId);
        return { widget, menuLabel: menu?.label ?? 'Unassigned', menuId: menu?.id ?? '' };
      })
      .filter(({ widget, menuLabel }) => {
        const status = widget.status ?? 'published';
        const matchesFilter =
          filter === 'all' || widget.type === filter || status === filter;
        const haystack = [
          widget.title,
          widget.id,
          widget.owner,
          widget.type,
          menuLabel,
          ...(widget.tags ?? []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return matchesFilter && (!query || haystack.includes(query));
      });
  }

  get publishedCount(): number {
    return this.config.widgetConfigs.value.filter(
      (widget) => widget.id !== 'mfe-admin' && (widget.status ?? 'published') === 'published',
    ).length;
  }

  get runtimeCount(): number {
    return new Set(
      this.config.widgetConfigs.value
        .filter((widget) => widget.id !== 'mfe-admin')
        .map((widget) => widget.type),
    ).size;
  }

  get selectedPreset(): ComponentPreset | undefined {
    return this.presets.find((preset) => preset.componentName === this.componentName);
  }

  selectTab(tab: AdminTab): void {
    this.activeTab.set(tab);
    this.clearStatus();
  }

  selectWidgetType(type: WidgetType): void {
    this.widgetType = type;
    this.clearPreview();
  }

  setRegistryFilter(filter: RegistryFilter): void {
    this.registryFilter.set(filter);
  }

  widgetStatus(widget: WidgetConfig): ApplicationStatus {
    return widget.status ?? 'published';
  }

  selectPreset(preset: ComponentPreset): void {
    this.componentName = preset.componentName;
    this.title = preset.label;
    this.description = preset.description;
    this.inputsJson = JSON.stringify(preset.inputs, null, 2);
    this.clearPreview();
  }

  async validateAndPreview(): Promise<void> {
    const widget = this.buildWidget();
    if (!widget) return;
    this.preview.set(widget);
    this.previewHost().clear();

    if (widget.type !== 'mfe') {
      this.previewState.set('loaded');
      this.applicationStatus = 'validated';
      this.validatedFingerprint.set(this.widgetFingerprint(widget));
      this.message.set('Configuration is valid. The selected renderer is shown in the preview.');
      return;
    }

    this.previewState.set('loading');
    try {
      const exports = await this.loader.load(widget);
      const component = exports[widget.componentName];
      if (typeof component !== 'function') {
        throw new Error(`Export "${widget.componentName}" was not found.`);
      }
      this.componentRef = this.previewHost().createComponent(component as Type<unknown>, {
        environmentInjector: this.environmentInjector,
      });
      Object.entries(widget.inputs ?? {}).forEach(([name, value]) =>
        this.componentRef?.setInput(name, value),
      );
      this.previewState.set('loaded');
      this.applicationStatus = 'validated';
      this.validatedFingerprint.set(this.widgetFingerprint(widget));
      this.message.set('Configuration is valid. The Webpack export loaded through the shared runtime.');
    } catch (error) {
      this.previewState.set('error');
      this.error.set(error instanceof Error ? error.message : 'The remote component could not be loaded.');
    }
  }

  publish(): void {
    const widget = this.buildWidget();
    if (!widget) return;
    if (this.validatedFingerprint() !== this.widgetFingerprint(widget)) {
      this.error.set('Validate this exact configuration before publishing it.');
      return;
    }
    widget.status = 'published';
    const previousId = this.editingWidgetId();
    if (previousId && previousId !== widget.id) this.config.deleteWidget(previousId);
    if (!this.config.registerWidget(this.targetMenuId, widget)) {
      this.error.set('The selected destination does not have a layout.');
      return;
    }
    this.message.set(
      previousId ? 'Application changes published.' : 'Application published to the selected menu.',
    );
    this.editingWidgetId.set(widget.id);
  }

  editWidget(widget: WidgetConfig, menuId: string): void {
    this.activeTab.set('widgets');
    this.editingWidgetId.set(widget.id);
    this.widgetType = widget.type;
    this.widgetId = widget.id;
    this.title = widget.title;
    this.description = widget.description ?? '';
    this.owner = widget.owner ?? 'Platform experience';
    this.version = widget.version ?? '1.0.0';
    this.tags = (widget.tags ?? []).join(', ');
    this.applicationStatus = widget.status ?? 'published';
    this.height = widget.height ?? 500;
    this.targetMenuId = menuId || this.targetMenuId;
    if (widget.type === 'mfe') {
      this.remoteEntry = widget.remoteEntry;
      this.remoteName = widget.remoteName;
      this.exposedModule = widget.exposedModule;
      this.moduleName = widget.moduleName;
      this.componentName = widget.componentName;
      this.inputsJson = JSON.stringify(widget.inputs ?? {}, null, 2);
    } else if (widget.type === 'mount') {
      this.mountScriptUrl = widget.scriptUrl;
      this.mountGlobalName = widget.globalName;
      this.mountPropertiesJson = JSON.stringify(widget.properties ?? {}, null, 2);
    } else if (widget.type === 'web-component') {
      this.webComponentScriptUrl = widget.scriptUrl;
      this.webComponentTagName = widget.tagName;
      this.webComponentPropertiesJson = JSON.stringify(widget.properties ?? {}, null, 2);
    } else if (widget.type === 'iframe') {
      this.iframeUrl = widget.url;
    } else if (widget.type === 'power-bi') {
      this.powerBiUrl = widget.embedUrl;
      this.reportId = widget.reportId;
      this.accessToken = widget.accessToken ?? '';
    } else if (widget.type === 'html') {
      this.htmlContent = widget.html;
    } else {
      this.nativeView = widget.view;
    }
    this.clearPreview();
  }

  toggleWidget(widget: WidgetConfig, menuId: string): void {
    const nextStatus: ApplicationStatus =
      (widget.status ?? 'published') === 'disabled' ? 'published' : 'disabled';
    this.config.registerWidget(menuId, { ...widget, status: nextStatus });
    this.message.set(
      nextStatus === 'disabled'
        ? 'Application disabled. It remains registered but no longer renders.'
        : 'Application enabled and published to its assigned page.',
    );
  }

  deleteWidget(widgetId: string): void {
    this.config.deleteWidget(widgetId);
    if (this.editingWidgetId() === widgetId) this.resetWidget();
    this.message.set('Application removed from its menu and registry.');
  }

  resetWidget(): void {
    this.editingWidgetId.set(null);
    this.widgetType = 'mfe';
    this.widgetId = 'client-demo-table';
    this.title = 'Client account review';
    this.description = 'Registered from the admin API contract.';
    this.owner = 'Platform experience';
    this.version = '1.0.0';
    this.tags = 'table, operations, reusable';
    this.applicationStatus = 'draft';
    this.targetMenuId = 'ui-patterns';
    this.height = 560;
    this.remoteEntry = 'http://localhost:4201/remoteEntry.js?v=enterprise-ui';
    this.remoteName = 'enterpriseUi';
    this.exposedModule = './EnterpriseWidgetsModule';
    this.moduleName = 'EnterpriseWidgetsModule';
    this.componentName = 'DynamicTableComponent';
    this.inputsJson = JSON.stringify(this.presets[0].inputs, null, 2);
    this.webComponentScriptUrl = 'web-components/status-board.js';
    this.webComponentTagName = 'enterprise-status-board';
    this.webComponentPropertiesJson = JSON.stringify(
      { heading: 'Release control', environment: 'Production' },
      null,
      2,
    );
    this.mountScriptUrl = 'mount-apps/operations-center.js';
    this.mountGlobalName = 'enterpriseOperations';
    this.mountPropertiesJson = JSON.stringify(
      { title: 'Operations command center', region: 'North America' },
      null,
      2,
    );
    this.clearPreview();
  }

  saveMenu(): void {
    this.clearStatus();
    const id = this.menuId.trim();
    const label = this.menuLabel.trim();
    if (!id || !label || !this.menuTitle.trim()) {
      this.error.set('Menu ID, label, and page title are required.');
      return;
    }
    if (!this.editingMenuId() && this.config.menuConfigs.value.some((menu) => menu.id === id)) {
      this.error.set('That menu ID already exists.');
      return;
    }
    const saved = this.config.saveMenu(
      {
        id,
        label,
        icon: this.menuIcon.trim() || 'component',
        order: this.menuOrder,
        parentId: this.menuParentId || undefined,
      },
      this.menuTitle.trim(),
      this.menuColumns,
    );
    if (!saved) {
      this.error.set('The menu could not be saved.');
      return;
    }
    this.editingMenuId.set(id);
    this.message.set('Menu saved. It is available in navigation and can now contain applications.');
  }

  editMenu(menu: MenuConfig): void {
    const layout = this.config.layoutConfigs.value.find((item) => item.menuId === menu.id);
    this.editingMenuId.set(menu.id);
    this.menuId = menu.id;
    this.menuLabel = menu.label;
    this.menuIcon = menu.icon;
    this.menuParentId = menu.parentId ?? '';
    this.menuOrder = menu.order;
    this.menuTitle = layout?.title ?? menu.label;
    this.menuColumns = layout?.presentation.columns ?? 1;
    this.clearStatus();
  }

  deleteMenu(menuId: string): void {
    if (menuId === 'admin' || menuId === 'overview') {
      this.error.set('Core shell pages cannot be deleted from this demo.');
      return;
    }
    this.config.deleteMenu(menuId);
    if (this.editingMenuId() === menuId) this.resetMenu();
    this.message.set('Menu, child menus, layouts, and their unshared applications were removed.');
  }

  resetMenu(): void {
    this.editingMenuId.set(null);
    this.menuId = '';
    this.menuLabel = '';
    this.menuIcon = 'component';
    this.menuParentId = '';
    this.menuOrder = 60;
    this.menuTitle = '';
    this.menuColumns = 1;
    this.clearStatus();
  }

  menuPath(menu: MenuConfig): string {
    return menu.parentId ? `/menu/${menu.parentId}/${menu.id}` : `/menu/${menu.id}`;
  }

  private buildWidget(): WidgetConfig | null {
    this.clearStatus();
    const base = {
      id: this.widgetId.trim(),
      title: this.title.trim(),
      description: this.description.trim(),
      height: this.height,
      status: this.applicationStatus,
      owner: this.owner.trim() || 'Unassigned',
      version: this.version.trim() || '1.0.0',
      tags: this.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    };
    if (!base.id || !base.title || !this.targetMenuId) {
      this.error.set('Widget ID, title, and destination page are required.');
      return null;
    }

    try {
      switch (this.widgetType) {
        case 'mfe': {
          const inputs = JSON.parse(this.inputsJson) as unknown;
          if (!inputs || Array.isArray(inputs) || typeof inputs !== 'object') {
            throw new Error('Component inputs must be a JSON object.');
          }
          if (
            [this.remoteEntry, this.remoteName, this.exposedModule, this.moduleName, this.componentName]
              .some((value) => !value.trim())
          ) {
            throw new Error('Complete all Webpack registration fields.');
          }
          return {
            ...base,
            type: 'mfe',
            remoteEntry: this.remoteEntry.trim(),
            remoteName: this.remoteName.trim(),
            exposedModule: this.exposedModule.trim(),
            moduleName: this.moduleName.trim(),
            componentName: this.componentName.trim(),
            inputs: inputs as Record<string, unknown>,
            autoLoad: true,
          } satisfies MfeWidgetConfig;
        }
        case 'iframe':
          if (!this.iframeUrl.trim()) throw new Error('Iframe URL is required.');
          return {
            ...base,
            type: 'iframe',
            url: this.iframeUrl.trim(),
            sandbox: 'allow-scripts allow-same-origin allow-forms',
          } satisfies IframeWidgetConfig;
        case 'mount': {
          const properties = JSON.parse(this.mountPropertiesJson) as unknown;
          if (!properties || Array.isArray(properties) || typeof properties !== 'object') {
            throw new Error('Mount properties must be a JSON object.');
          }
          if (!this.mountScriptUrl.trim() || !this.mountGlobalName.trim()) {
            throw new Error('Mount script URL and global contract name are required.');
          }
          return {
            ...base,
            type: 'mount',
            scriptUrl: this.mountScriptUrl.trim(),
            globalName: this.mountGlobalName.trim(),
            properties: properties as Record<string, unknown>,
          } satisfies MountWidgetConfig;
        }
        case 'web-component': {
          const properties = JSON.parse(this.webComponentPropertiesJson) as unknown;
          if (!properties || Array.isArray(properties) || typeof properties !== 'object') {
            throw new Error('Web Component properties must be a JSON object.');
          }
          if (!this.webComponentScriptUrl.trim() || !this.webComponentTagName.trim()) {
            throw new Error('Script URL and custom element tag are required.');
          }
          return {
            ...base,
            type: 'web-component',
            scriptUrl: this.webComponentScriptUrl.trim(),
            tagName: this.webComponentTagName.trim(),
            properties: properties as Record<string, unknown>,
          } satisfies WebComponentWidgetConfig;
        }
        case 'power-bi':
          if (!this.powerBiUrl.trim() || !this.reportId.trim()) {
            throw new Error('Power BI embed URL and report ID are required.');
          }
          return {
            ...base,
            type: 'power-bi',
            embedUrl: this.powerBiUrl.trim(),
            reportId: this.reportId.trim(),
            accessToken: this.accessToken.trim() || undefined,
          } satisfies PowerBiWidgetConfig;
        case 'html':
          if (!this.htmlContent.trim()) throw new Error('HTML content is required.');
          return { ...base, type: 'html', html: this.htmlContent } satisfies HtmlWidgetConfig;
        case 'native':
          return { ...base, type: 'native', view: this.nativeView } satisfies NativeWidgetConfig;
      }
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Invalid widget configuration.');
      return null;
    }
  }

  private clearPreview(): void {
    this.preview.set(null);
    this.previewHost().clear();
    this.previewState.set('idle');
    this.validatedFingerprint.set(null);
    this.clearStatus();
  }

  private clearStatus(): void {
    this.message.set('');
    this.error.set('');
  }

  manifest(widget: WidgetConfig): string {
    const common = {
      id: widget.id,
      renderer: widget.type,
      version: widget.version ?? '1.0.0',
      owner: widget.owner ?? 'Unassigned',
      status: widget.status ?? 'published',
    };
    if (widget.type === 'mfe') {
      return JSON.stringify(
        {
          ...common,
          entryUrl: widget.remoteEntry,
          exposure: widget.exposedModule,
          export: widget.componentName,
          inputs: widget.inputs ?? {},
        },
        null,
        2,
      );
    }
    if (widget.type === 'mount') {
      return JSON.stringify(
        {
          ...common,
          entryUrl: widget.scriptUrl,
          globalName: widget.globalName,
          inputs: widget.properties ?? {},
        },
        null,
        2,
      );
    }
    return JSON.stringify(common, null, 2);
  }

  private widgetFingerprint(widget: WidgetConfig): string {
    return JSON.stringify({ ...widget, status: undefined });
  }
}
