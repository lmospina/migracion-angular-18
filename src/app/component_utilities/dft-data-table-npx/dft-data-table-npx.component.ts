import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ColumnMode } from '../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../helpers_g/texto';

@Component({
  selector: 'app-dft-data-table-npx',
  templateUrl: './dft-data-table-npx.component.html',
  styleUrls: ['./dft-data-table-npx.component.scss']
})
export class DftDataTableNPXComponent implements OnInit {

  constructor(private texto: Texto) { }

  ngOnInit(): void {
    this.inicializarTabla();
  }

  administrarColumnas = {
    width_tabla : "100%",
    display_menu : "none"
  }

  @Input() opened_:boolean;
  @Input() rows:any[] = [];
  @Input() scrollH:boolean;
  @Input() ColumnWidth:object;
  @Input() ColumnName:object;

  columns = [];

  allColumns = [];

  ColumnMode = ColumnMode;

  inicializarTabla(){
    this.columns = this.obtenercolumns();
    this.allColumns = this.obtenercolumns();
  }

  obtenercolumns(){
    if(this.rows.length > 0){
      var keys = Object.keys(this.rows[0]);
      var columns = [];
      keys.map(column => {
        var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : this.texto.capitalize(column.replace(/_/g, " "));
        columns.push({prop:column, name:name, width:width});
      })
      return columns
    }
    return [];
  }

  toggle(col) {
    const isChecked = this.isChecked(col);
    if (isChecked) {
      this.columns = this.columns.filter(c => {
        return c.name !== col.name;
      });
    } else {
      this.columns = [...this.columns, col];
    }
  }

  isChecked(col) {
    return (
      this.columns.find(c => {
        return c.name === col.name;
      }) !== undefined
    );
  }

  resizeTable(time:number){
    setTimeout(()=>window.dispatchEvent(new Event('resize')),time);
  }

  administrarVisibilidad(){
    this.administrarColumnas.width_tabla = (this.administrarColumnas.width_tabla == "100%")?"calc(100% - 200px)":"100%";
    this.administrarColumnas.display_menu = (this.administrarColumnas.display_menu == "none")?"block":"none";
    this.resizeTable(100);
  }

  ngOnChanges(changes: SimpleChanges) {
    this.inicializarTabla();
    this.resizeTable(600);
  }

}
