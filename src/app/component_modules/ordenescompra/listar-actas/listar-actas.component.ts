import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReplaySubject, Subject } from 'rxjs';


import  ComunicacionesService  from '../../../services/comunicaciones.service';
import { ListarActasService } from '../../../services/ordenescompra/listar-actas/listar-actas.service';
import { ColumnMode } from '../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../helpers_g/texto';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormActaTecnicaRecepcionProductosComponent } from './form-acta-tecnica-recepcion-productos/form-acta-tecnica-recepcion-productos.component';


@Component({
  selector: 'app-listar-actas',
  templateUrl: './listar-actas.component.html',
  styleUrls: ['./listar-actas.component.scss']
})
export class ListarActasComponent implements OnInit {

  proveedores = [];
  detalleOrden : any = [];
  listadoOrdenes : any = [];
  proveedorSeleccionado = "";

  constructor(private comunicacionesService:ComunicacionesService, private WslistarActasService:ListarActasService, public dialog: MatDialog, private texto: Texto) { }

  subscribeOpenedMenu(){
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      console.log("cambió opened");
      this.resizeTable(600);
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

  obtenerProveedor($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.proveedorSeleccionado = $event.id;
  }

  verFormularioActaTecnica(){
    const dialogRef = this.dialog.open(FormActaTecnicaRecepcionProductosComponent, {
      //width: '250px',
      data: {name: "ejemplo nombre", lastName: "ejemplo"}
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('The dialog was closed');
    });
  }

  ngOnInit(): void {
    this.obtenerProveedores();
    this.listarOrdenes();
    this.obtenerDetalleOrden();
    this.subscribeOpenedMenu();
    this.inicializarTabla(this.ordenesObj, this.listadoOrdenes);
    this.inicializarTabla(this.detalleOrdenObj, this.detalleOrden);
    this.resizeTable(600);
  }

/* ********************* INICIA CODIGO TABLA ********************* */
  @Input() opened_:boolean;
  /*@Input()*/ rows:any[] = [];
  /*@Input()*/ scrollH:boolean = false;
  //@Input() ColumnWidth:object;
  //@Input() ColumnName:object;
  ColumnWidth = { /*orden:80*/ };
  ColumnName = {};
  detalleOrdenObj = { columns : [], allColumns : [] };
  ordenesObj = { columns : [], allColumns : [] };
  ColumnMode = ColumnMode;
  administrarColumnasOrdenes = { width_tabla : "100%", display_menu : "none" };
  administrarColumnasDetalleOrden = { width_tabla : "100%", display_menu : "none" };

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
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : this.texto.capitalize(column.replace(/_/g, " "));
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

  // ngOnChanges(changes: SimpleChanges) {
  //   this.inicializarTabla(this.ordenesObj, this.listadoOrdenes);
  //   this.inicializarTabla(this.detalleOrdenObj, this.detalleOrden);
  //   this.resizeTable(600);
  // }

  /* ********************* FINALIZA CODIGO TABLA ********************* */

}
