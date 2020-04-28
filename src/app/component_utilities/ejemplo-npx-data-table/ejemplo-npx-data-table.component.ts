import { Component, OnInit } from '@angular/core';
//import { ColumnMode } from '../../../../node_modules/@swimlane/ngx-datatable/public-api';
import { ColumnMode } from '../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../helpers_g/texto';

@Component({
  selector: 'app-ejemplo-npx-data-table',
  templateUrl: './ejemplo-npx-data-table.component.html',
  styleUrls: ['./ejemplo-npx-data-table.component.scss']
})
export class EjemploNpxDataTableComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    console.log("las columnas son: -------------- ", this.columns);
  }
/*
  rows = [
    { name: 'Austin', gender: 'Male', company: 'Swimlane' },
    { name: 'Dany', gender: 'Male', company: 'KFC' },
    { name: 'Molly', gender: 'Female', company: 'Burger King' }
  ];
  columns = [{ prop: 'name' }, { name: 'Gender' }, { name: 'Company' }];
*/

  administrarColumnas = {
    width_tabla : "100%",
    display_menu : "none"
  }
  
  width = 0;

  rows = [
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    },
    {
      index_col: 7,
      codigo_producto: "1158B0080722",
      codigo_cum: "019900906-12",
      descripcion_producto: "BIPERIDENO 2mg TABLETA | CAJA X 300. TECNOQUIMICAS",
      cantidad_total: 12000,
      consecutivo: "012",
      num_expediente: "19900906",
      ium_n_1: "0000",
      ium_n_2: "0000",
      ium_n_3: "0000",
      mes: 4,
      numero_factura_minima: "1FE 139847",
      numero_factura_maxima: "1FE 139847",
      valor_minimo: "117.00",
      valor_maximo: "117.00",
      valor_total: "1404000.00"
    }
  ];

  ColumnWidth = {
    index_col: 50,
    descripcion_producto: 400,
    cantidad_total: 50,
    consecutivo: 50,
    mes: 50
  };

  columns = this.obtenercolumns();

  allColumns = this.obtenercolumns();

  ColumnMode = ColumnMode;

  obtenercolumns(){
    if(this.rows.length > 0){
      var keys = Object.keys(this.rows[0]);
      var columns = [];
      keys.map(column => {
        var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 120;
        columns.push({prop:column, name:Texto.capitalize(column.replace(/_/g, " ")), width:width});
      })
      console.log("abajo las columnas ");
      console.log(columns);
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

  administrarVisibilidad(){
    console.log("mostrar u ocultar");
    this.administrarColumnas.width_tabla = (this.administrarColumnas.width_tabla == "100%")?"calc(100% - 200px)":"100%";
    this.administrarColumnas.display_menu = (this.administrarColumnas.display_menu == "none")?"block":"none";
    console.log(this.administrarColumnas.width_tabla);
    setTimeout(()=>window.dispatchEvent(new Event('resize')),100);
  }

  
}
