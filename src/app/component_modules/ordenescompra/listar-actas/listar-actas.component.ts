import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReplaySubject, Subject } from 'rxjs';
import Ramdom from '../../../helpers_g/random';
import { formatDate } from '@angular/common';
import Constants from '../../../lib/Constants';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';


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
  numeroOrden = "";
  detalleOrden : any = [];
  listadoOrdenes : any = [];
  proveedorSeleccionado = "";
  metodoProvedor = {get: "ListarActasService.obtenerProveedores", list: "ListarActasService.listarproveedores"};
  _width = "100%";
  config  = {ctrl: this};

  constructor(private comunicacionesService:ComunicacionesService, private WslistarActasService:ListarActasService, public dialog: MatDialog, private texto: Texto, private ramdom: Ramdom, private _snackBar: SnackBarService) { }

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
    console.log("data>>>>>>>>>> ", this.proveedores);
    
    return  data;
  }

  obtenerProveedor($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.proveedorSeleccionado = $event.id;
    this.listarOrdenes(null);
  }

  async listarOrdenes(campos){


    console.log("campos >",campos );
    
    var campoFiltro = (campos != null) ? ((campos.which === 13) ? campos.target.value:null) :null;
    var campoFiltro = (campos != null) ? ((campos.which === 0) ? campos.value : campoFiltro) :campoFiltro;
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
      this.generarPdf(codigo_producto)
    });
  }

  habilitar_botton_producto_Acta(valor){

    if (valor.generar_acta_tecnica == 'dft_action') {
      return true;
    } else {
      return false;
    }    
  }

  habilitar_botton_PDF_producto_Acta(valor){

    if (valor.Generar_PDF == 'PDF_action') {
      return true;
    } else {
      return false;
    }    
  }
  async generarPdf(codigo){

    var obj = {
      ordenPedido: this.ordenDetalle,
      codigoProducto: codigo
    };

    const detalleProductoActaTecnica = await this.WslistarActasService.getProductoActaTecnica(obj);
    var imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/unidadNegocio0.png');
    const nombrePDf = this.ramdom.string(10)+"_"+formatDate(new Date(), 'dd-MM-yyyy', 'en');  

    var detalleActaProduto = detalleProductoActaTecnica.payload.rows[0];

    detalleActaProduto['sw_concepto_calidad'] = detalleActaProduto['sw_concepto_calidad'] == 1? 'APROBADO': detalleActaProduto['sw_concepto_calidad'] == 2 ? 'RECHAZADO' : detalleActaProduto['sw_concepto_calidad'] == 3 ? 'RETENIDO EN CUARENTENA' : 'N/A';
    detalleActaProduto['relacion_defectos2'] = detalleActaProduto['relacion_defectos2'] == 1? 'CRITICO': detalleActaProduto['relacion_defectos2'] == 2 ? 'MAYOR' : detalleActaProduto['relacion_defectos2'] == 3 ? 'MENOR' : 'N/A';
    detalleActaProduto['c_nc_lote'] = detalleActaProduto['c_nc_lote'] == 1? 'Si': 'NO';
    detalleActaProduto['c_nc_vencimiento'] = detalleActaProduto['c_nc_vencimiento'] == 1? 'Si': 'NO';
    detalleActaProduto['uno'] = detalleActaProduto['uno'] == 1? 'C': 'NC';
    detalleActaProduto['dos'] = detalleActaProduto['dos'] == 1? 'C': 'NC';
    detalleActaProduto['tres'] = detalleActaProduto['tres'] == 1? 'C': 'NC';
    detalleActaProduto['cuatro'] = detalleActaProduto['cuatro'] == 1? 'C': 'NC';

    const datos = {
      style: "N/A",
      detalleProductoActaTecnica: detalleActaProduto,
      fecha_actual: formatDate(new Date(), 'dd/MM/yyyy HH:mm:ss', 'en'),
      usuario_imprime: JSON.parse(localStorage.getItem("usuario") || '{}').rol.nombre.toString(),
      serverUrl: Constants.BASEURLAPI,
      imagen: imgUnidadNegocio
    }

    const options = {
      name: nombrePDf,
      htmlUrl: "./src/app/component_modules/ordenescompra/listar-actas/reportes/acta_tecnica_detalle.html",
      makeHtml: true,
      data: datos,
      helpers: '',
      margin: "100px",
      footer: {
        contents: {
          default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
        }
      }
    }
    
    
    const generarPdf =  await this.WslistarActasService.generarPdf(options);  
    let tipo = '_blank';
    console.log("generarPdf >> ", generarPdf);
    if (generarPdf.error) {
      if(this._snackBar.valError(generarPdf)) return;
    }else {
      console.log("generarPdf >> ", generarPdf);
      
      let namePdf = '../../../../assets/documents_generated/generals/'+generarPdf.payload.namePdf
      window.open(namePdf, tipo)
    }    
    
  }

  getBase64ImageFromURL(url) {
    return new Promise((resolve, reject) => {
      let img = new Image();
      img.setAttribute("crossOrigin", "anonymous");
      img.onload = () => {
        let canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        let ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        let dataURL = canvas.toDataURL("image/png");
        resolve(dataURL);
      };
      img.onerror = error => {
        reject(error);
      };
      img.src = url;
    });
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
