import { Injectable, Type } from '@angular/core';
import { WidgetType } from '../core/models/shell-config';
import { HtmlWidgetComponent } from './html/html-widget.component';
import { IframeWidgetComponent } from './iframe/iframe-widget.component';
import { MfeWidgetComponent } from './mfe/mfe-widget.component';
import { MountWidgetComponent } from './mount/mount-widget.component';
import { NativeWidgetComponent } from './native/native-widget.component';
import { PowerBiWidgetComponent } from './power-bi/power-bi-widget.component';
import { WebComponentWidgetComponent } from './web-component/web-component-widget.component';

@Injectable({ providedIn: 'root' })
export class WidgetRendererRegistryService {
  private readonly renderers = new Map<WidgetType, Type<unknown>>([
    ['native', NativeWidgetComponent],
    ['mfe', MfeWidgetComponent],
    ['mount', MountWidgetComponent],
    ['web-component', WebComponentWidgetComponent],
    ['iframe', IframeWidgetComponent],
    ['power-bi', PowerBiWidgetComponent],
    ['html', HtmlWidgetComponent],
  ]);

  register(type: WidgetType, component: Type<unknown>): void {
    this.renderers.set(type, component);
  }

  resolve(type: WidgetType): Type<unknown> | undefined {
    return this.renderers.get(type);
  }
}
