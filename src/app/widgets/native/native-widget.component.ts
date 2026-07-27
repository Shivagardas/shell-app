import { Component, Input } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { NativeWidgetConfig } from '../../core/models/shell-config';

@Component({
  selector: 'app-native-widget',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './native-widget.component.html',
  styleUrl: './native-widget.component.css',
})
export class NativeWidgetComponent {
  @Input({ required: true }) config!: NativeWidgetConfig;

  readonly metrics = [
    { label: 'Active users', value: '12,480', delta: '+8.2%', tone: 'green' },
    { label: 'Open orders', value: '1,284', delta: '-3.1%', tone: 'blue' },
    { label: 'On-time rate', value: '96.4%', delta: '+1.7%', tone: 'green' },
    { label: 'Exceptions', value: '23', delta: '4 urgent', tone: 'red' },
  ];

  readonly activity = [
    { icon: 'circle-check', title: 'Release 8.14 deployed', meta: 'Platform · 12 min ago', tone: 'green' },
    { icon: 'file-chart-column', title: 'Executive report refreshed', meta: 'Analytics · 31 min ago', tone: 'blue' },
    { icon: 'package-check', title: 'Order batch 4421 completed', meta: 'Fulfilment · 1 hr ago', tone: 'green' },
    { icon: 'triangle-alert', title: 'Inventory threshold reached', meta: 'Chicago DC · 2 hrs ago', tone: 'red' },
  ];
}
