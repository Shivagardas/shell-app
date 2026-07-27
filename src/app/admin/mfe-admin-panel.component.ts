import {
  Component,
  ComponentRef,
  computed,
  EnvironmentInjector,
  inject,
  signal,
  Type,
  ViewContainerRef,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { MfeWidgetConfig } from '../core/models/shell-config';
import { RemoteModuleLoaderService } from '../core/services/remote-module-loader.service';
import { CpbConfigService } from '../service/cpb-config.service';

interface ComponentPreset {
  label: string;
  componentName: string;
  description: string;
  inputs: Record<string, unknown>;
}

@Component({
  selector: 'app-mfe-admin-panel',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './mfe-admin-panel.component.html',
  styleUrl: './mfe-admin-panel.component.css',
})
export class MfeAdminPanelComponent {
  private readonly config = inject(CpbConfigService);
  private readonly loader = inject(RemoteModuleLoaderService);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private componentRef?: ComponentRef<unknown>;
  readonly previewHost = viewChild.required('previewHost', { read: ViewContainerRef });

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
  ];

  readonly targetMenus = computed(() =>
    this.config.menuConfigs.value.filter((menu) =>
      this.config.layoutConfigs.value.some((layout) => layout.menuId === menu.id),
    ),
  );

  widgetId = 'client-demo-table';
  title = 'Client account review';
  description = 'Registered from the admin API contract.';
  remoteEntry = 'http://localhost:4201/remoteEntry.js?v=enterprise-ui';
  remoteName = 'enterpriseUi';
  exposedModule = './EnterpriseWidgetsModule';
  moduleName = 'EnterpriseWidgetsModule';
  componentName = 'DynamicTableComponent';
  targetMenuId = 'ui-patterns';
  height = 560;
  inputsJson = JSON.stringify(this.presets[0].inputs, null, 2);

  readonly preview = signal<MfeWidgetConfig | null>(null);
  readonly previewState = signal<'idle' | 'loading' | 'loaded' | 'error'>('idle');
  readonly message = signal('');
  readonly error = signal('');

  selectPreset(preset: ComponentPreset): void {
    this.componentName = preset.componentName;
    this.title = preset.label;
    this.description = preset.description;
    this.inputsJson = JSON.stringify(preset.inputs, null, 2);
    this.preview.set(null);
    this.previewHost().clear();
    this.previewState.set('idle');
    this.clearStatus();
  }

  async validateAndPreview(): Promise<void> {
    const widget = this.buildWidget();
    if (!widget) return;
    this.preview.set(widget);
    this.previewState.set('loading');
    try {
      const exports = await this.loader.load(widget);
      const component = exports[widget.componentName];
      if (typeof component !== 'function') {
        throw new Error(`Export "${widget.componentName}" was not found.`);
      }
      const host = this.previewHost();
      host.clear();
      this.componentRef = host.createComponent(component as Type<unknown>, {
        environmentInjector: this.environmentInjector,
      });
      Object.entries(widget.inputs ?? {}).forEach(([name, value]) =>
        this.componentRef?.setInput(name, value),
      );
      this.previewState.set('loaded');
      this.message.set('Configuration is valid. The shell loaded this preview through the runtime renderer.');
    } catch (error) {
      this.previewState.set('error');
      this.error.set(error instanceof Error ? error.message : 'The remote component could not be loaded.');
    }
  }

  publish(): void {
    const widget = this.buildWidget();
    if (!widget) return;
    if (!this.config.registerWidget(this.targetMenuId, widget)) {
      this.error.set('The selected destination does not have a layout.');
      return;
    }
    this.message.set('Widget registered. Opening the destination page.');
    const menu = this.config.menuConfigs.value.find((item) => item.id === this.targetMenuId);
    if (menu) {
      const path = menu.parentId
        ? `/menu/${menu.parentId}/${menu.id}`
        : `/menu/${menu.id}`;
      this.config.navigate(path);
    }
  }

  reset(): void {
    this.selectPreset(this.presets[0]);
    this.widgetId = 'client-demo-table';
    this.remoteEntry = 'http://localhost:4201/remoteEntry.js?v=enterprise-ui';
    this.remoteName = 'enterpriseUi';
    this.exposedModule = './EnterpriseWidgetsModule';
    this.moduleName = 'EnterpriseWidgetsModule';
    this.targetMenuId = 'ui-patterns';
    this.height = 560;
  }

  private buildWidget(): MfeWidgetConfig | null {
    this.clearStatus();
    try {
      const inputs = JSON.parse(this.inputsJson) as unknown;
      if (!inputs || Array.isArray(inputs) || typeof inputs !== 'object') {
        throw new Error('Component inputs must be a JSON object.');
      }
      const required = [
        this.widgetId,
        this.title,
        this.remoteEntry,
        this.remoteName,
        this.exposedModule,
        this.moduleName,
        this.componentName,
      ];
      if (required.some((value) => !value.trim())) {
        throw new Error('Complete all required registration fields.');
      }
      return {
        id: this.widgetId.trim(),
        title: this.title.trim(),
        description: this.description.trim(),
        type: 'mfe',
        remoteEntry: this.remoteEntry.trim(),
        remoteName: this.remoteName.trim(),
        exposedModule: this.exposedModule.trim(),
        moduleName: this.moduleName.trim(),
        componentName: this.componentName.trim(),
        inputs: inputs as Record<string, unknown>,
        autoLoad: true,
        height: this.height,
      };
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Invalid widget configuration.');
      return null;
    }
  }

  private clearStatus(): void {
    this.message.set('');
    this.error.set('');
  }
}
