import { Component, OnInit } from '@angular/core';

import { WsLoginService } from '../../../services/user/ws-login.service';
import { ListarActasService } from '../../../services/ordenescompra/listar-actas/listar-actas.service';

import { ColumnMode } from '../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../helpers_g/texto';

@Component({
  selector: 'app-listar-ordenes',
  templateUrl: './listar-ordenes.component.html',
  styleUrls: ['./listar-ordenes.component.scss']
})
export class ListarOrdenesComponent implements OnInit {

  opened_:  boolean;

  listadoAutorizaciones : any[] = [];
  listadoOrdenes : any[] = [];
  ColumnWidth = {};
  ColumnName = {

  };

  empresas = [
    { name:"FARMACIAS DUANA", id:"1" },
    { name:"COSMITET LTDA", id:"2" },
    { name:"DUANA & CIA LTDA", id:"3" },
    { name:"FARMACIA DUANA NORTE", id:"4" },
    { name:"BOD BQUILLA DUANA", id:"5" },
    { name:"BODEGA VIRTUAL DUANA", id:"6" }
  ];
  empresaSeleccionada = "";
  tiposBusqueda = [
    { viewValue:"Generar orden de compra", value:"1" },
    { viewValue:"Subir archivo de ordenes", value:"2" }
  ]
  tipoBusquedaSeleccionada = "";
  placeholderBuscadores = "Buscar";

  constructor(private WsLoginService:WsLoginService, private ListarActasService:ListarActasService) { }

  subscribeOpenedMenu(){
    this.WsLoginService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.resizeTable(600);
    })
  }

  listarAutorizaciones(){
    this.listadoAutorizaciones = this.ListarActasService.listarAutorizaciones();
  }

  listarOrdenes(){
    this.listadoOrdenes = this.ListarActasService.listarOrdenesCompra2();
  }

  obtenerEmpresa($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.empresaSeleccionada = $event.id;
  }

  obtenerTipoBusqueda($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.tipoBusquedaSeleccionada = $event;
    this.placeholderBuscadores = ($event == 1) ? "No. Orden" : "No. Producto";
    console.log("obteniendo select tipo busqueda desde component: ", this.tipoBusquedaSeleccionada, " ", this.placeholderBuscadores );
  }

  ngOnInit(): void {
    this.subscribeOpenedMenu();
    // this.listarAutorizaciones();
    this.listarOrdenes();
    //this.listadoOrdenes = this.listadoAutorizaciones;
    this.subscribeOpenedMenu();
    this.inicializarTabla(this.autorizacionesObj, this.listadoOrdenes);
    this.resizeTable(600);    
  }

  /* ************************ INICIA INFORMACIÒN DE LA TABLA ************************ */

  scrollH:boolean = false;

  //listadoOrdenes : any = [];
  autorizacionesObj = { columns : [], allColumns : [] };
  ColumnMode = ColumnMode;
  administrarColumnasAutorizaciones = { width_tabla : "100%", display_menu : "none" };

  inicializarTabla(objColumns, data){
    objColumns.columns = this.obtenercolumns(data);
    objColumns.allColumns = this.obtenercolumns(data);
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

  toggle(col, columnsObj) {
    const isChecked = this.isChecked(col, columnsObj.columns);
    if (isChecked) {
      columnsObj.columns = columnsObj.columns.filter(c => {
        return c.name !== col.name;
      });
    } else {
      columnsObj.columns = [...columnsObj.columns, col];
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

  obtenerFechaInicial(e) {

  }

  obtenerFechaFinal(e) {

  }

  /* ************************ FINALIZA INFORMACIÒN DE LA TABLA ************************ */

}
