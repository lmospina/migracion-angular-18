import { AfterViewInit, Component, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { MatTable } from '@angular/material/table';
import { DftDataTableDataSource } from './dft-data-table-datasource';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-dft-data-table',
  templateUrl: './dft-data-table.component.html',
  styleUrls: ['./dft-data-table.component.scss']
})
export class DftDataTableComponent implements AfterViewInit, OnInit {
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild(MatTable) table: MatTable<any>;
  dataSource: DftDataTableDataSource;
  @Input() data : any[] = [];

  /** Columns displayed in the table. Columns IDs can be added, removed, or reordered. */
  displayedColumns = [];

  ngOnInit() {
    this.dataSource = new DftDataTableDataSource();
    //console.log("data desde el hijo ", this.data);
    this.defineDisplayedCols();
    this.dataSource.data = this.data;
  }

  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
    this.table.dataSource = this.dataSource;
  }

  renderTable(){
    this.dataSource = new DftDataTableDataSource();
    this.dataSource.data = this.data;
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
    this.table.dataSource = this.dataSource;
  }

  defineDisplayedCols(){
    if(this.data.length > 0){
      this.displayedColumns = Object.keys(this.data[0]);
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    this.renderTable()
  }

}
//service listo
//data source
//inputs en directiva
//component.ts
