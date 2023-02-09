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

  proveedores: any[] = [];
  detalleOrden : any = [];
  listadoOrdenes : any = [];
  proveedorSeleccionado = "";
  metodoProvedor = {get: "ListarActasService.obtenerProveedores", list: "ListarActasService.listarproveedores"};
  _width = "100%";
  config  = {ctrl: this};

  constructor(private comunicacionesService:ComunicacionesService, private WslistarActasService:ListarActasService, public dialog: MatDialog, private texto: Texto) { }

  subscribeOpenedMenu(){
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      console.log("cambió opened");
      this.resizeTable(600);
    })
  }

  async obtenerProveedores(prove){
   
    var obj = {
      proveedor: (prove != null || prove != '' )? prove: null
    }
    const listaproveedores = await this.WslistarActasService.obtenerProveedores(obj);
    this.proveedores=this.WslistarActasService.listarProveedores(listaproveedores);
    let data= this.proveedores;
    return  data;
  }

  obtenerProveedor($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.proveedorSeleccionado = $event.id;
    this.listarOrdenes(null);
  }

  async listarOrdenes(campos){

    var campoFiltro = (campos != null) ? ((campos.which === 13) ? campos.target.value:null) :null;
    campoFiltro = (campoFiltro == '' || campoFiltro == null)? null : campoFiltro;
    var obj ={
        codigoProveedor: null,
        termino: null
    };
    if (campoFiltro != null) {
      obj.termino =  campoFiltro;
    }
    if (this.proveedorSeleccionado != null && this.proveedorSeleccionado != '') {
      obj.codigoProveedor = this.proveedorSeleccionado;
    }
    
    const listaActas =  await this.WslistarActasService.obtenerOrdenes(obj);
    this.listadoOrdenes = this.WslistarActasService.listarOrdenes(listaActas);
  }

  async obtenerDetalleOrden(data){
    
    var obj = {
        ordenPedido: data.orden
    };
    this.ordenDetalle = data.orden;
    this.proveedorDetalle = data.proveedor;    
    this.detalleOrden = await  this.WslistarActasService.obtenerDetalleOrden(obj);    
    this.inicializarTabla(this.detalleOrdenObj, this.detalleOrden);
  }

  verFormularioActaTecnica(codigo_producto){
    
    const dialogRef = this.dialog.open(FormActaTecnicaRecepcionProductosComponent, {
      //width: '250px',
      data: {name: "ejemplo nombre", lastName: "ejemplo", ordenDetalle: this.ordenDetalle, codigo_producto: codigo_producto}
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('The dialog was closed');
      this.obtenerDetalleOrden({'orden':this.ordenDetalle, 'proveedor': this.proveedorDetalle})
    });
  }

  habilitar_botton_producto_Acta(valor){

    if (valor.generar_acta_tecnica == 'dft_action') {
      return true;
    } else {
      return false;
    }    
  }

  async ngOnInit(): Promise<void> {
    // this.obtenerProveedores(null);
    await this.listarOrdenes(null);
    // await this.obtenerDetalleOrden("228636");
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
  ordenDetalle = "";
  proveedorDetalle = "";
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
