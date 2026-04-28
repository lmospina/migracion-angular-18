import { DataSource } from '@angular/cdk/collections';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Observable, of, merge } from 'rxjs'; // Quitamos el "as observableOf"
import { map } from 'rxjs/operators';

// TODO: Replace this with your own data model type

// TODO: replace this with real data from your application
var EXAMPLE_DATA: any[] = [];

/**
 * Data source for the DftDataTable view. This class should
 * encapsulate all logic for fetching and manipulating the displayed data
 * (including sorting, pagination, and filtering).
 */


export class DftDataTableDataSource extends DataSource<any> {
  data: any[] = EXAMPLE_DATA;
  paginator: MatPaginator;
  sort: MatSort;

  constructor() {
    super();
  }

  /**
   * Connect this data source to the table. The table will only update when
   * the returned stream emits new items.
   * @returns A stream of the items to be rendered.
   */
  connect(): Observable<any[]> {
    const dataMutations = [
      of(this.data),
      this.paginator.page,
      this.sort.sortChange
    ];

    // Le decimos explícitamente a TypeScript que confíe en que son Observables
    return merge(...(dataMutations as Observable<any>[])).pipe(map(() => {
      return this.getPagedData(this.getSortedData([...this.data]));
    }));
  }
  /* COMO ESTABA ANTES DE PASAR A ANGULAR 18
    connect(): Observable<any[]> {
    // Combine everything that affects the rendered data into one update
    // stream for the data-table to consume.
    const dataMutations = [
      observableOf(this.data),
      this.paginator.page,
      this.sort.sortChange
    ];

    return merge(...dataMutations).pipe(map(() => {
      //console.log("abajo this.data ----");
      //console.log(this.data);
      return this.getPagedData([...this.data]);
      //return this.getPagedData(this.getSortedData([...this.data]));
    }));
  }*/

  /**
   *  Called when the table is being destroyed. Use this function, to clean up
   * any open connections or free any held resources that were set up during connect.
   */
  disconnect() {}

  /**
   * Paginate the data (client-side). If you're using server-side pagination,
   * this would be replaced by requesting the appropriate data from the server.
   */
  private getPagedData(data: any[]) {
    const startIndex = this.paginator.pageIndex * this.paginator.pageSize;
    return data.splice(startIndex, this.paginator.pageSize);
  }

  // Dentro de la clase DftDataTableDataSource
private getSortedData(data: any[]): any[] {
    if (!this.sort || !this.sort.active || this.sort.direction === '') {
      return data;
    }

    return data.sort((a, b) => {
      const isAsc = this.sort.direction === 'asc';
      // Aquí asumes que tienes una función de ayuda 'compare'
      return compare(a[this.sort.active], b[this.sort.active], isAsc);
    });
  }

  /**
   * Sort the data (client-side). If you're using server-side sorting,
   * this would be replaced by requesting the appropriate data from the server.
   */
  /*private getSortedData(data: any[]) {
    if (!this.sort.active || this.sort.direction === '') {
      return data;
    }

    return data.sort((a, b) => {
      const isAsc = this.sort.direction === 'asc';
      switch (this.sort.active) {
        case 'name': return compare(a.name, b.name, isAsc);
        case 'id': return compare(+a.id, +b.id, isAsc);
        default: return 0;
      }
    });
  }*/
}

// Función de ayuda fuera de la clase
function compare(a: string | number, b: string | number, isAsc: boolean): number {
    return (a < b ? -1 : 1) * (isAsc ? 1 : -1);
}
/** Simple sort comparator for example ID/Name columns (for client-side sorting). */
/*function compare(a: string | number, b: string | number, isAsc: boolean) {
  return (a < b ? -1 : 1) * (isAsc ? 1 : -1);
}*/
