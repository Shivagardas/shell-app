import { CurrencyPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { BillingLine } from '../models/widget-inputs';

@Component({
  selector: 'enterprise-billing-summary',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './billing-summary.component.html',
  styleUrl: './billing-summary.component.css',
})
export class BillingSummaryComponent {
  @Input() title = 'Current billing statement';
  @Input() account = 'Enterprise account · 4819';
  @Input() currency = 'USD';
  @Input() dueDate = '15 August 2026';
  @Input() status = 'Ready for approval';
  @Input() lines: BillingLine[] = [
    { label: 'Platform subscription', amount: 18400, detail: 'Production workspace' },
    { label: 'Usage charges', amount: 6240, detail: 'API and data processing' },
    { label: 'Support services', amount: 2800, detail: 'Enterprise support plan' },
  ];

  get total(): number {
    return this.lines.reduce((sum, line) => sum + line.amount, 0);
  }
}
