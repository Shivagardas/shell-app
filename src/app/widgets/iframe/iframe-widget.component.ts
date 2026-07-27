import { Component, Input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { IframeWidgetConfig } from '../../core/models/shell-config';

@Component({
  selector: 'app-iframe-widget',
  standalone: true,
  templateUrl: './iframe-widget.component.html',
  styleUrl: './iframe-widget.component.css',
})
export class IframeWidgetComponent {
  @Input({ required: true }) config!: IframeWidgetConfig;

  constructor(private readonly sanitizer: DomSanitizer) {}

  get safeUrl() {
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.config.url);
  }
}
