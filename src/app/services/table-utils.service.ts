import { Injectable } from "@angular/core";
import { TableColumnState } from "../interfaces/TableColumnState";

@Injectable({ providedIn: 'root' })
export class TableUtilsService {

  apply(
    data: any[],
    state: TableColumnState[],
    globalSearch?: string
  ): any[] {

    let result = [...data];

    // 🔍 Global Search
    if (globalSearch) {
      const term = globalSearch.toLowerCase();
      result = result.filter(row =>
        Object.values(row).some(v =>
          String(v).toLowerCase().includes(term)
        )
      );
    }

    // 🧹 Filters
    state.forEach(col => {
      if (col.filters?.length) {
        result = result.filter(row =>
          col.filters.includes(row[col.field])
        );
      }
    });

    // 🔃 Sorting (1 column active)
    // const activeSort = state.find(c => c.sortDirection);
    // if (activeSort) {
    //   result.sort((a, b) => {
    //     const v1 = a[activeSort.field] ?? '';
    //     const v2 = b[activeSort.field] ?? '';
    //     return activeSort.sortDirection === 'asc'
    //       ? v1.localeCompare(v2)
    //       : v2.localeCompare(v1);
    //   });
    // }
    const activeSort = state.find(c => c.sortDirection);
    if (activeSort) {
      result.sort((a, b) => {
        const v1 = a[activeSort.field];
        const v2 = b[activeSort.field];

        if (typeof v1 === 'number' && typeof v2 === 'number') {
          return activeSort.sortDirection === 'asc'
            ? v1 - v2
            : v2 - v1;
        }

        return activeSort.sortDirection === 'asc'
          ? String(v1 ?? '').localeCompare(String(v2 ?? ''))
          : String(v2 ?? '').localeCompare(String(v1 ?? ''));
      });
    }


    return result;
  }
}
