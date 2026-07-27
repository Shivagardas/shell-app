import { Component, Input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { IframeWidgetConfig } from '../../core/models/shell-config';

@Component({
  selector: 'app-iframe-widget',
  standalone: true,
  templateUrl: './iframe-widget.component.html',
  styleUrl: './iframe-widget.component.css',
})
export class IframeWidgetComponent {
  private configValue?: IframeWidgetConfig;
  safeUrl?: SafeResourceUrl;

  constructor(private readonly sanitizer: DomSanitizer) {}

  @Input({ required: true })
  set config(config: IframeWidgetConfig) {
    this.configValue = config;
    const url = /^(https?:)?\/\//.test(config.url)
      ? config.url
      : new URL(config.url, document.baseURI).toString();
    this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  get config(): IframeWidgetConfig | undefined {
    return this.configValue;
  }
}
