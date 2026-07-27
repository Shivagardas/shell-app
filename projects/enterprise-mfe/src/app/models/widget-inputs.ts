export interface FormField {
  key: string;
  label: string;
  type: 'text' | 'email' | 'date' | 'select';
  placeholder?: string;
  options?: string[];
  required?: boolean;
}

export interface TableColumn {
  key: string;
  label: string;
  type?: 'text' | 'currency' | 'status';
}

export interface CatalogItem {
  id: string;
  title: string;
  description: string;
  eyebrow: string;
  image: string;
  meta: string;
  tags?: string[];
}

export interface ChartPoint {
  label: string;
  value: number;
}

export interface BillingLine {
  label: string;
  amount: number;
  detail?: string;
}
