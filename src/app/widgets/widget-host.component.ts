import { Component, Input } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import {
  IframeWidgetConfig,
  MfeWidgetConfig,
  NativeWidgetConfig,
  PowerBiWidgetConfig,
  WidgetConfig,
} from '../core/models/shell-config';
import { IframeWidgetComponent } from './iframe/iframe-widget.component';
import { MfeWidgetComponent } from './mfe/mfe-widget.component';
import { NativeWidgetComponent } from './native/native-widget.component';
import { PowerBiWidgetComponent } from './power-bi/power-bi-widget.component';

@Component({
  selector: 'app-widget-host',
  standalone: true,
  imports: [
    LucideAngularModule,
    IframeWidgetComponent,
    MfeWidgetComponent,
    NativeWidgetComponent,
    PowerBiWidgetComponent,
  ],
  templateUrl: './widget-host.component.html',
  styleUrl: './widget-host.component.css',
})
export class WidgetHostComponent {
  @Input({ required: true }) widget!: WidgetConfig;

  asNative(widget: WidgetConfig): NativeWidgetConfig {
    return widget as NativeWidgetConfig;
  }

  asMfe(widget: WidgetConfig): MfeWidgetConfig {
    return widget as MfeWidgetConfig;
  }

  asIframe(widget: WidgetConfig): IframeWidgetConfig {
    return widget as IframeWidgetConfig;
  }

  asPowerBi(widget: WidgetConfig): PowerBiWidgetConfig {
    return widget as PowerBiWidgetConfig;
  }
}
