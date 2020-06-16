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
  administrarColumnas = {
    width_tabla : "100%",
    display_menu : "none"
  }

  //@Input() opened_:boolean;
  /*@Input()*/ rows:any[] = [];
  /*@Input()*/ scrollH:boolean = false;
  //@Input() ColumnWidth:object; 
  //@Input() ColumnName:object; 

  columns = [];

  allColumns = [];

  ColumnMode = ColumnMode;

  inicializarTabla(){
    this.columns = this.obtenercolumns();
    this.allColumns = this.obtenercolumns();
  }

  obtenercolumns(){
    if(this.listadoOrdenes.length > 0){
      var keys = Object.keys(this.listadoOrdenes[0]);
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

  /*ngOnChanges(changes: SimpleChanges) {
    this.inicializarTabla();
    this.resizeTable(600);
  }*/

  /* ********************* FINALIZA CODIGO TABLA ********************* */
  
  opened_:  boolean;
  data : any[] = [];
  ColumnWidth = {
    index_col: 100,
    descripcion_producto: 300,
    mes:100
  };
  ColumnName = {
    index_col:"#",
    descripcion_producto: "Desc Prod",
  };
  proveedores = [];
  listadoOrdenes = [];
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

  ngOnInit(): void {
    this.obtenerProveedores();
    this.listarOrdenes();
    console.log("El listado de Ordenes ",this.listadoOrdenes);
    this.subscribeOpenedMenu();
    this.inicializarTabla();
    console.log("las columnas: ", this.columns);
    this.resizeTable(600);
  }

}
