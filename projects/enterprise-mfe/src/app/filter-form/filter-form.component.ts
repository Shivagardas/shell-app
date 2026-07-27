import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormField } from '../models/widget-inputs';

@Component({
  selector: 'enterprise-filter-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './filter-form.component.html',
  styleUrl: './filter-form.component.css',
})
export class FilterFormComponent {
  @Input() title = 'Customer and account search';
  @Input() submitLabel = 'Search records';
  @Input() fields: FormField[] = [
    { key: 'query', label: 'Customer or organization', type: 'text', placeholder: 'Name, ID, or email', required: true },
    { key: 'unit', label: 'Business unit', type: 'select', options: ['All units', 'Commercial', 'Consumer', 'Wealth'] },
    { key: 'status', label: 'Status', type: 'select', options: ['Any status', 'Active', 'Pending review', 'Restricted'] },
    { key: 'createdAfter', label: 'Created after', type: 'date' },
  ];
  values: Record<string, string> = {};
  submitted = false;

  submit(): void {
    this.submitted = true;
  }

  reset(): void {
    this.values = {};
    this.submitted = false;
  }
}
