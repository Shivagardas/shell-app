import { NgModule } from '@angular/core';
import { ContentCatalogComponent } from './content-catalog/content-catalog.component';
import { DynamicTableComponent } from './dynamic-table/dynamic-table.component';
import { FilterFormComponent } from './filter-form/filter-form.component';

@NgModule({
  imports: [ContentCatalogComponent, DynamicTableComponent, FilterFormComponent],
  exports: [ContentCatalogComponent, DynamicTableComponent, FilterFormComponent],
})
export class EnterpriseWidgetsModule {}

export { ContentCatalogComponent } from './content-catalog/content-catalog.component';
export { DynamicTableComponent } from './dynamic-table/dynamic-table.component';
export { FilterFormComponent } from './filter-form/filter-form.component';
export type { CatalogItem, FormField, TableColumn } from './models/widget-inputs';
