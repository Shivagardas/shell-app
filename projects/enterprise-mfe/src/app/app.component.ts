import { Component } from '@angular/core';
import { ContentCatalogComponent } from './content-catalog/content-catalog.component';
import { DynamicTableComponent } from './dynamic-table/dynamic-table.component';
import { FilterFormComponent } from './filter-form/filter-form.component';

@Component({
  selector: 'app-root',
  imports: [ContentCatalogComponent, DynamicTableComponent, FilterFormComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
}
