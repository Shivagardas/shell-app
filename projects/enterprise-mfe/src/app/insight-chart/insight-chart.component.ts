import { DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ChartPoint } from '../models/widget-inputs';

@Component({
  selector: 'enterprise-insight-chart',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './insight-chart.component.html',
  styleUrl: './insight-chart.component.css',
})
export class InsightChartComponent {
  @Input() title = 'Revenue trend';
  @Input() eyebrow = 'CONFIGURABLE CHART COMPONENT';
  @Input() unit = '$';
  @Input() points: ChartPoint[] = [
    { label: 'Jan', value: 64 },
    { label: 'Feb', value: 72 },
    { label: 'Mar', value: 69 },
    { label: 'Apr', value: 84 },
    { label: 'May', value: 91 },
    { label: 'Jun', value: 88 },
  ];

  get maximum(): number {
    return Math.max(...this.points.map((point) => point.value), 1);
  }

  get total(): number {
    return this.points.reduce((sum, point) => sum + point.value, 0);
  }
}
