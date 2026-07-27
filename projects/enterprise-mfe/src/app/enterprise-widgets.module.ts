import { NgModule } from '@angular/core';
import { ContentCatalogComponent } from './content-catalog/content-catalog.component';
import { DynamicTableComponent } from './dynamic-table/dynamic-table.component';
import { FilterFormComponent } from './filter-form/filter-form.component';
import { InsightChartComponent } from './insight-chart/insight-chart.component';
import { BillingSummaryComponent } from './billing-summary/billing-summary.component';

@NgModule({
  imports: [ContentCatalogComponent, DynamicTableComponent, FilterFormComponent, InsightChartComponent, BillingSummaryComponent],
  exports: [ContentCatalogComponent, DynamicTableComponent, FilterFormComponent, InsightChartComponent, BillingSummaryComponent],
})
export class EnterpriseWidgetsModule {}

export { BillingSummaryComponent } from './billing-summary/billing-summary.component';
export { ContentCatalogComponent } from './content-catalog/content-catalog.component';
export { DynamicTableComponent } from './dynamic-table/dynamic-table.component';
export { FilterFormComponent } from './filter-form/filter-form.component';
export { InsightChartComponent } from './insight-chart/insight-chart.component';
export type { BillingLine, CatalogItem, ChartPoint, FormField, TableColumn } from './models/widget-inputs';
