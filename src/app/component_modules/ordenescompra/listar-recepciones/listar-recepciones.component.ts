import { Component, OnInit } from '@angular/core';
import { WsLoginService } from '../../../services/user/ws-login.service';
import { ListarActasService } from '../../../services/ordenescompra/listar-actas/listar-actas.service';

import { ColumnMode } from '../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../helpers_g/texto';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormActaTecnicaRecepcionProductosComponent } from '../listar-actas/form-acta-tecnica-recepcion-productos/form-acta-tecnica-recepcion-productos.component';


@Component({
  selector: 'app-listar-recepciones',
  templateUrl: './listar-recepciones.component.html',
  styleUrls: ['./listar-recepciones.component.scss']
})
export class ListarRecepcionesComponent implements OnInit {

  opened_:  boolean;

  listadoRecepciones : any[] = [];
  ColumnWidth = {};
  ColumnName = {};

  empresas = [
    { name:"FARMACIAS DUANA", id:"1" },
    { name:"COSMITET LTDA", id:"2" },
    { name:"DUANA & CIA LTDA", id:"3" },
    { name:"FARMACIA DUANA NORTE", id:"4" },
    { name:"BOD BQUILLA DUANA", id:"5" },
    { name:"BODEGA VIRTUAL DUANA", id:"6" }
  ];

  fechaInicial = ""; 
  fechaFinal = "";
  placeholderBuscadores = "Buscar";

  constructor(private WsLoginService:WsLoginService, private ListarActasService:ListarActasService, public dialog: MatDialog) { }

  subscribeOpenedMenu(){
    this.WsLoginService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.resizeTable(600);
    })
  }

  listarRecepciones(){
    this.listadoRecepciones = this.ListarActasService.listarRecepciones();
  }

  ngOnInit(): void {
    this.subscribeOpenedMenu();
    this.listarRecepciones();
    //this.listadoOrdenes = this.listadoAutorizaciones;
    this.subscribeOpenedMenu();
    this.inicializarTabla(this.recepcionesObj, this.listadoRecepciones);
    this.resizeTable(600);
  }

/* ************************ INICIA INFORMACIÒN DE LA TABLA ************************ */

  scrollH:boolean = false;

  recepcionesObj = { columns : [], allColumns : [] };
  ColumnMode = ColumnMode;
  administrarColumnasRecepciones = { width_tabla : "100%", display_menu : "none" };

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

  obtenerFechaInicial($event){
    this.fechaInicial = $event;
  }

  obtenerFechaFinal($event){
    this.fechaFinal = $event;
  }
  /* ************************ FINALIZA INFORMACIÒN DE LA TABLA ************************ */

  formularioCrearRecepcion(){
    const dialogRef = this.dialog.open(FormActaTecnicaRecepcionProductosComponent, {
      //width: '250px',
      data: {name: "ejemplo nombre", lastName: "ejemplo"}
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('The dialog was closed');
    });
  }
}
