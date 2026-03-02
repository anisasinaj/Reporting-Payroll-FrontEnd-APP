import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TableColumnState } from "../../interfaces/TableColumnState";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { FormsModule } from "@angular/forms";

@Component({
  selector: 'app-table-column',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './table-column.component.html'
})
export class TableColumnComponent {

  @Input() label!: string;
  @Input() field!: string;
  @Input() data: any[] = [];
  @Input() valueMap?: { [key: string]: string };
  @Input() noFilter: boolean = false;
  @Input() isNumeric: boolean = false;


  @Output() change = new EventEmitter<TableColumnState>();

  sortDirection: 'asc' | 'desc' | null = null;
  showFilter = false;
  filters: any[] = [];
  dropdownStyle = {};

  get uniqueValues() {
    return [...new Set(this.data.map(d => d[this.field]))];
  }


  // toggleSort() {
  //   this.sortDirection =
  //     this.sortDirection === 'asc' ? 'desc' :
  //       this.sortDirection === 'desc' ? null : 'asc';
  //   this.emit();
  // }
  // toggleSort() {
  //   if (this.isNumeric) {
  //     // Vetëm DESC → null
  //     this.sortDirection =
  //       this.sortDirection === 'desc' ? null : 'desc';
  //   } else {
  //     this.sortDirection =
  //       this.sortDirection === 'asc' ? 'desc' :
  //         this.sortDirection === 'desc' ? null : 'asc';
  //   }

  //   this.emit();
  // }
  toggleSort() {
    if (this.isNumeric) {
      // DESC → ASC → null
      this.sortDirection =
        this.sortDirection === null ? 'desc' :
          this.sortDirection === 'desc' ? 'asc' :
            null;
    } else {
      // sjellja ekzistuese për string
      this.sortDirection =
        this.sortDirection === 'asc' ? 'desc' :
          this.sortDirection === 'desc' ? null :
            'asc';
    }

    this.emit();
  }



  toggleFilter(value: any) {
    this.filters.includes(value)
      ? this.filters = this.filters.filter(v => v !== value)
      : this.filters.push(value);
    this.emit();
  }

  clearFilter() {
    this.filters = [];
    this.showFilter = false;
    this.emit();
  }

  emit() {
    this.change.emit({
      field: this.field,
      sortDirection: this.sortDirection,
      filters: this.filters
    });
  }
  toggleFilterDropdown(event: MouseEvent) {
    this.showFilter = !this.showFilter;

    if (this.showFilter) {
      const rect = (event.target as HTMLElement).getBoundingClientRect();
      this.dropdownStyle = {
        top: rect.bottom + 'px',
        left: rect.left + 'px'
      };
    }
  }
  applyFilter() {
    this.showFilter = false;
  }
}
