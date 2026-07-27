import {
  AfterViewInit,
  Component,
  ComponentRef,
  Input,
  OnChanges,
  ViewContainerRef,
  inject,
  viewChild,
} from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { WidgetConfig } from '../core/models/shell-config';
import { WidgetRendererRegistryService } from './widget-renderer-registry.service';

@Component({
  selector: 'app-widget-host',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './widget-host.component.html',
  styleUrl: './widget-host.component.css',
})
export class WidgetHostComponent implements AfterViewInit, OnChanges {
  @Input({ required: true }) widget!: WidgetConfig;
  readonly outlet = viewChild.required('outlet', { read: ViewContainerRef });
  unsupported = false;
  private readonly registry = inject(WidgetRendererRegistryService);
  private componentRef?: ComponentRef<unknown>;
  private ready = false;

  ngAfterViewInit(): void {
    this.ready = true;
    this.render();
  }

  ngOnChanges(): void {
    if (this.ready) this.render();
  }

  private render(): void {
    const outlet = this.outlet();
    outlet.clear();
    const renderer = this.registry.resolve(this.widget.type);
    this.unsupported = !renderer;
    if (!renderer) return;
    this.componentRef = outlet.createComponent(renderer);
    this.componentRef.setInput('config', this.widget);
  }
}
