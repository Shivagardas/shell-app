import { Component, Input } from '@angular/core';
import { HtmlWidgetConfig } from '../../core/models/shell-config';

@Component({
  selector: 'app-html-widget',
  standalone: true,
  templateUrl: './html-widget.component.html',
  styleUrl: './html-widget.component.css',
})
export class HtmlWidgetComponent {
  @Input({ required: true }) config!: HtmlWidgetConfig;
}
