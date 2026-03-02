export interface TableColumnState {
  field: string;
  sortDirection: 'asc' | 'desc' | null;
  filters: any[];
}