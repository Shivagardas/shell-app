import { CurrencyPipe, TitleCasePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableColumn } from '../models/widget-inputs';

@Component({
  selector: 'enterprise-dynamic-table',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, TitleCasePipe],
  templateUrl: './dynamic-table.component.html',
  styleUrl: './dynamic-table.component.css',
})
export class DynamicTableComponent {
  @Input() title = 'Transaction investigation';
  @Input() currency = 'USD';
  @Input() columns: TableColumn[] = [
    { key: 'merchant', label: 'Counterparty' },
    { key: 'reference', label: 'Reference' },
    { key: 'amount', label: 'Amount', type: 'currency' },
    { key: 'risk', label: 'Risk', type: 'status' },
    { key: 'status', label: 'Status' },
  ];
  @Input() rows: Record<string, string | number>[] = [
    { merchant: 'Northstar Logistics', reference: 'ACH-830194', amount: 84220, risk: 'high', status: 'Held' },
    { merchant: 'Beacon Materials', reference: 'WIRE-294105', amount: 27840.5, risk: 'low', status: 'Cleared' },
    { merchant: 'Orchid Commerce', reference: 'CARD-710442', amount: 12418.2, risk: 'medium', status: 'Review' },
    { merchant: 'Summit Retail Group', reference: 'ACH-538119', amount: 9615, risk: 'low', status: 'Cleared' },
  ];
  query = '';

  get visibleRows(): Record<string, string | number>[] {
    const query = this.query.trim().toLowerCase();
    if (!query) return this.rows;
    return this.rows.filter((row) => Object.values(row).some((value) => String(value).toLowerCase().includes(query)));
  }

  status(value: string | number): string {
    return String(value);
  }
}
