import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReplaySubject, Subject } from 'rxjs';

import { WsLoginService } from '../../../services/user/ws-login.service';
import { ListarActasService } from '../../../services/ordenescompra/listar-actas/listar-actas.service';
import { ColumnMode } from '../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../helpers_g/texto';



@Component({
  selector: 'app-listar-actas',
  templateUrl: './listar-actas.component.html',
  styleUrls: ['./listar-actas.component.scss']
})
export class ListarActasComponent implements OnInit {

  /* ********************* INICIA CODIGO TABLA ********************* */
  administrarColumnasOrdenes = {
    width_tabla : "100%",
    display_menu : "none"
  }

  administrarColumnasDetalleOrden = {
    width_tabla : "100%",
    display_menu : "none"
  }

  //@Input() opened_:boolean;
  /*@Input()*/ rows:any[] = [];
  /*@Input()*/ scrollH:boolean = false;
  //@Input() ColumnWidth:object; 
  //@Input() ColumnName:object; 

  columnsOrdenes = [];
  allColumnsOrdenes = [];
  columnsDetalleOrden = [];
  allColumnsDetalleOrden = [];


  ColumnMode = ColumnMode;

  inicializarTabla(columns, allColumns, data){
    columns = this.obtenercolumns(data);
    allColumns = this.obtenercolumns(data);
    console.log("columns for: ",columns);
    console.log("allColumns for: ",allColumns);
  }

  obtenercolumns(data){
    if(data.length > 0){
      var keys = Object.keys(data[0]);
      var columns = [];
      keys.map(column => {
        var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : Texto.capitalize(column.replace(/_/g, " "));
        columns.push({prop:column, name:name, width:width});
      })
      return columns
    }
    return [];
  }

  toggle(col, columns) {
    const isChecked = this.isChecked(col, columns);
    if (isChecked) {
      columns = columns.filter(c => {
        return c.name !== col.name;
      });
    } else {
      columns = [...columns, col];
    }
  }

  isChecked(col, columns) {
    return (
      columns.find(c => {
        return c.name === col.name;
      }) !== undefined
    );
  }

  resizeTable(time:number){
    setTimeout(()=>window.dispatchEvent(new Event('resize')),time);
  }

  administrarVisibilidad(administrarColumnas){
    administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%")?"calc(100% - 200px)":"100%";
    administrarColumnas.display_menu = (administrarColumnas.display_menu == "none")?"block":"none";
    this.resizeTable(100);
  }

  /*ngOnChanges(changes: SimpleChanges) {
    this.inicializarTabla();
    this.resizeTable(600);
  }*/

  /* ********************* FINALIZA CODIGO TABLA ********************* */
  
  opened_:  boolean;
  data : any[] = [];
  ColumnWidth = {
    orden:80
  };
  ColumnName = {};
  proveedores = [];
  detalleOrden : any = [];
  listadoOrdenes : any = [];
  proveedorSeleccionado = "";

  obtenerProveedor($event){
    //event trae todo el objeto seleccionado, no solo el id
    console.log("proveedor antes de cambiar valor ",this.proveedorSeleccionado);
    console.log("valor que llega del proveedor ",$event);
    this.proveedorSeleccionado = $event.id;
  }

  /*proveedorSeleccionado:ReplaySubject<any[]> = new ReplaySubject<any[]>(1);;
  filtroProveedor:FormControl = new FormControl();*/

  constructor(private WsLoginService:WsLoginService, private WslistarActasService:ListarActasService) { }

  subscribeOpenedMenu(){
    this.WsLoginService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
    })
  }

  obtenerProveedores(){
    this.proveedores = this.WslistarActasService.obtenerProveedores();
  }

  listarOrdenes(){
    this.listadoOrdenes = this.WslistarActasService.listarOrdenes();
  }

  obtenerDetalleOrden(){
    this.detalleOrden = this.WslistarActasService.obtenerDetalleOrden();
  }

  ngOnInit(): void {
    this.obtenerProveedores();
    this.listarOrdenes();
    this.obtenerDetalleOrden();

    this.subscribeOpenedMenu();
    this.inicializarTabla(this.columnsOrdenes, this.allColumnsOrdenes, this.listadoOrdenes);
    //this.inicializarTabla(this.columnsDetalleOrden, this.allColumnsDetalleOrden, this.detalleOrden);
    //console.log("las columnas: ", this.columns);
    this.resizeTable(600);
  }

}
