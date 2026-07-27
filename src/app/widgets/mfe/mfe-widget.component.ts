import {
  AfterViewInit,
  Component,
  ComponentRef,
  EnvironmentInjector,
  Input,
  Type,
  ViewContainerRef,
  viewChild,
} from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { MfeWidgetConfig, NativeWidgetConfig } from '../../core/models/shell-config';
import { RemoteModuleLoaderService } from '../../core/services/remote-module-loader.service';
import { NativeWidgetComponent } from '../native/native-widget.component';

@Component({
  selector: 'app-mfe-widget',
  standalone: true,
  imports: [LucideAngularModule, NativeWidgetComponent],
  templateUrl: './mfe-widget.component.html',
  styleUrl: './mfe-widget.component.css',
})
export class MfeWidgetComponent implements AfterViewInit {
  @Input({ required: true }) config!: MfeWidgetConfig;
  readonly host = viewChild.required('host', { read: ViewContainerRef });
  state: 'idle' | 'loading' | 'loaded' | 'error' = 'idle';
  errorMessage = '';
  private componentRef?: ComponentRef<unknown>;

  get demoConfig(): NativeWidgetConfig | undefined {
    if (!this.config.demoView) return undefined;
    return {
      id: `${this.config.id}-preview`,
      title: this.config.title,
      type: 'native',
      view: this.config.demoView,
    };
  }

  constructor(
    private readonly loader: RemoteModuleLoaderService,
    private readonly environmentInjector: EnvironmentInjector,
  ) {}

  ngAfterViewInit(): void {
    if (this.config.autoLoad !== false) void this.load();
  }

  async load(): Promise<void> {
    this.state = 'loading';
    this.errorMessage = '';
    try {
      const config = this.config;
      const exports = await this.loader.load(config);
      const component = exports[config.componentName];
      if (typeof component !== 'function') {
        throw new Error(`Export "${config.componentName}" was not found in ${config.exposedModule}.`);
      }
      const host = this.host();
      host.clear();
      this.componentRef = host.createComponent(component as Type<unknown>, {
        environmentInjector: this.environmentInjector,
      });
      Object.entries(config.inputs ?? {}).forEach(([name, value]) => this.componentRef?.setInput(name, value));
      this.state = 'loaded';
    } catch (error) {
      this.state = 'error';
      this.errorMessage = error instanceof Error ? error.message : 'The remote application could not be loaded.';
    }
  }
}
