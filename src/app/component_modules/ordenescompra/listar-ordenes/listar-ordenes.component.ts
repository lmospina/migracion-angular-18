import { Component, OnInit, ViewChild, ElementRef} from '@angular/core';
import {formatDate} from '@angular/common';
import { OrdenesCompraService } from '../../../services/ordenescompra/ordenesCompra.service';
import { ColumnMode } from '../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../helpers_g/texto';
import { MatDialog } from '@angular/material/dialog';
import { FormCrearOrdenCompraComponent } from './form-crear-orden-compra/form-crear-orden-compra.component';
import { FormCargaOrdenCompra } from './form-cargar-orden-compra/form-cargar-orden-compra.component';
import { FormCorreoEnvio } from './form-correo-envio/form-correo-envio.component'
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = pdfFonts.pdfMake.vfs;

@Component({
  selector: 'app-listar-ordenes',
  templateUrl: './listar-ordenes.component.html',
  styleUrls: ['./listar-ordenes.component.scss']
})
export class ListarOrdenesComponent implements OnInit {
  

  opened_ :  boolean;
  listadoAutorizaciones : any[] = [];
  listadoOrdenes : any[] = [];
  listadoDetalleOrdenCompra : any[] = [];
  scrollH : boolean = false;
  ColumnWidth = {};
  ColumnName = {}; 
  fechaInicial= "";
  fechaIngreso : any[] = [];
  fechaFinal= "";
  autorizacionesObj = { columns : [], allColumns : []};
  ColumnMode = ColumnMode;
  administrarColumnasAutorizaciones = { width_tabla : "100%", display_menu : "none" };
  empresaSeleccionada= "";
  opcionSelct = [
    { viewValue:"Generar orden de compra", value:"1" },
    { viewValue:"Subir archivo de ordenes", value:"2" }
  ];
  tiposBusqueda = [
    { viewValue:"Orden", value:"1", placeholder:"No. Orden" },
    { viewValue:"Proveedor", value:"2", placeholder:"Proveedor" },
    { viewValue:"Empresa", value:"3", placeholder:"Empresa" },
    { viewValue:"Sin ingreso", value:"4", placeholder:"Sin ingresos" }
  ];
  tiposOpcion = [
    { viewValue:"Vista previa", value:"1" },
    { viewValue:"Modificar", value:"2" },
    { viewValue:"Ver PDF", value:"3" },
    { viewValue:"Enviar por Email", value:"4" },
    { viewValue:"Novedades", value:"5" },
    { viewValue:"Bloquar OC", value:"6" },
    { viewValue:"Anular OC", value:"7" },
    { viewValue:"Logs OC", value:"8" }
  ];
  tipoBusquedaSeleccionada = "1";
  tipoOpcionSeleccionada = "";
  placeholderBuscadores = "Buscar";
  filtroBusqueda = "";
  numeroOrden = "";
  imgBase64 = "";

  constructor(private OrdenesCompraService:OrdenesCompraService, public dialog: MatDialog) { }

  @ViewChild('content', {static: false}) el!: ElementRef;

  async ngOnInit(){
    //await this.listarOrdenes();
    this.inicializarTabla();
    this.resizeTable(600);    
  }

  async listarOrdenes(){
    var obj = {
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
      tipoBusqueda: this.tipoBusquedaSeleccionada,
      terminoBusqueda: this.filtroBusqueda
    };
    const dataListOrdenes = await this.OrdenesCompraService.obtenerOrdenes(obj);
    this.listadoOrdenes = this.OrdenesCompraService.listarOrdenes(dataListOrdenes);
  }

  validacionOpciones($event){
    this.tiposOpcion = [
      { viewValue:"Vista previa", value:"1" },
      { viewValue:"Modificar", value:"2" },
      { viewValue:"Ver PDF", value:"3" },
      { viewValue:"Enviar por Email", value:"4" },
      { viewValue:"Novedades", value:"5" },
      { viewValue:"Bloquar OC", value:"6" },
      { viewValue:"Anular OC", value:"7" },
      { viewValue:"Logs OC", value:"8" }
    ];    
    if ($event != null) {
      this.tiposOpcion.splice(1,1);
    }    
  }

  obtenerOpcionSelect(event){
    if (event.value === "1") {
      this.formularioCrearOrden();
    }if (event.value === "2") {
      this.subirArchivoOrden();      
    }
  }

  obtenerTipoBusqueda($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.tipoBusquedaSeleccionada = $event;
    this.placeholderBuscadores = this.tiposBusqueda[$event - 1].placeholder;
  }

  obtenerOpciones($event, obj, rowIndex){
    this.tipoOpcionSeleccionada = $event;
    this.numeroOrden = obj;
    if (this.tipoOpcionSeleccionada == '1') {
      
    }if (this.tipoOpcionSeleccionada == '2') {
      
    }if (this.tipoOpcionSeleccionada == '3') {
      this.listarDetalleOrdenCompra(rowIndex);
    }if (this.tipoOpcionSeleccionada == '4') {
      const dialogRef = this.dialog.open(FormCorreoEnvio, {data: this.listadoOrdenes[rowIndex]});
      dialogRef.afterClosed().subscribe(result => {});
    }
  }

  obtenerFecha(type: String, event: any){
    var mes = event.getMonth() + 1;
    var fecha = (event.getFullYear() + '-' + mes + '-' + event.getDate()).toString();
    this.fechaInicial = (type == 'I') ? fecha : this.fechaInicial;
    this.fechaFinal = (type == 'F') ? fecha : this.fechaFinal;
  }

  inicializarTabla(){
    if(this.listadoOrdenes.length > 0){
      var keys = Object.keys(this.listadoOrdenes[0]);
      var columns = [];
      var width = 'auto';
      keys.map(column => {
        
        if (column == 'nov') {
          width = '46';
          
        }if (column == 'orden') {
          width = '60';
          
        }if (column == 'proveedor') {
          width = '450';
          
        }if (column == 'estado') {
          width = '60';
          
        }if (column == 'observacion') {
          width = '388';
          
        }if (column == 'bodega') {
          width = '151';
          
        }if (column == 'digitacion') {
          width = '95';
          
        }if (column == 'f_registro') {
          width = '80';
          
        }if (column == 'f_recibida' ) {
          width = '87';

        }if (column == 'f_verificacion') {
          width = '87';
          
        }if (column == 'f_ingreso') {
          width = '70';
          
        }if (column == 'opciones') {
          width = '75';
        }
        
        //width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : Texto.capitalize(column.replace(/_/g, " "));
        columns.push({prop:column, name:name, width:width});
      })

      this.autorizacionesObj.allColumns = columns;
      columns.pop();columns.pop();columns.pop();columns.pop();columns.pop();columns.pop();columns.pop();columns.pop();columns.pop();columns.pop();
      columns.pop();columns.pop();
      this.autorizacionesObj.columns = columns;
      
      console.log("inicializarTabla ------------------------ ",this.listadoOrdenes);

    }
  }

  toggle(col, columnsObj) {
    const isChecked = this.isChecked(col, columnsObj.columns);
    if (isChecked) {
      columnsObj.columns = columnsObj.columns.filter(c => {
        console.log("isChecked --------------- ",isChecked);        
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

  async buscadorOrdenes(event: any, filtro=""){
    if (event.which === 13 || event.which === 1){
      this.filtroBusqueda = (event.which === 13 ) ? event.target.value: filtro;
      await this.listarOrdenes();
      this.inicializarTabla();
      this.resizeTable(600);
    }
  }

  formularioCrearOrden(){
    const dialogRef = this.dialog.open(FormCrearOrdenCompraComponent, {});
    dialogRef.afterClosed().subscribe(result => {});
  }

  subirArchivoOrden(){
    const dialogRef = this.dialog.open(FormCargaOrdenCompra, {});
    dialogRef.afterClosed().subscribe(result => {});
  }

  /*
   * Obtiene la informacion de detalle de productos por orden de compra
   */
  async listarDetalleOrdenCompra(rowIndex){
    var obj = {
      numeroOrden: this.numeroOrden
    };
    const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj);
    this.listadoDetalleOrdenCompra = this.OrdenesCompraService.listaDetalleOrdenCompra(dataListDetalleOrdenCompra);

    this.downloadPDF(this.listadoDetalleOrdenCompra,rowIndex);
  }
  
  /*
   * Convierte las imagenes en base64
   */
  getBase64ImageFromURL(url) {
    return new Promise((resolve, reject) => {
      var img = new Image();
      img.setAttribute("crossOrigin", "anonymous");
      img.onload = () => {
        var canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        var dataURL = canvas.toDataURL("image/png");
        resolve(dataURL);
      };
      img.onerror = error => {
        reject(error);
      };
      img.src = url;
    });
  }

  buildTableBody(data, columns) {
    var body = [];

    body.push(columns);

    data.forEach(function(row) {
        var dataRow = [];

        columns.forEach(function(column) {
            dataRow.push(row[column].toString());
        })

        body.push(dataRow);
    });

    return body;
}

  table(data, columns) {
    return {
        table: {
            headerRows: 1,
            body: this.buildTableBody(data, columns)
        }
    };
}

  /*
   * Creacion del PDF x Orden de compra
   */
  async downloadPDF(obj,rowIndex) {

    //190068

    

    let dataOrden = this.listadoOrdenes[rowIndex];
    let dataDetalle: any;
    let imgUnidadNegocio: any;
    let width = 0;
    let codigoProducto = '';
    let descripcionProducto = '';
    let observacionProducto = '';
    let cantidadProducto = '';
    let ivaProducto = '';
    let valorProducto = '';
    let totalProducto = '';
    let subtotal = '';
    let valorIvaProducto = '';

    let arrayProductosDetalle: any [] = [];

    console.log("obj.length ----------------------------- ",obj.length);
    

    if (obj.length > 1) {

      for (let index = 0; index < obj.length; index++) {
        arrayProductosDetalle.push(obj[index]);
        console.log("for ----------------------------------- ",arrayProductosDetalle);
      }
    }
    else{
      dataDetalle = obj[0];

      codigoProducto = dataDetalle.codigo_producto;
      descripcionProducto = dataDetalle.descripcion_producto;
      observacionProducto = dataDetalle.observacion
      cantidadProducto = dataDetalle.cantidad_solicitada;
      ivaProducto = dataDetalle.iva;
      valorProducto = dataDetalle.ultima_compra;
      totalProducto = dataDetalle.total;
      subtotal = dataDetalle.subtotal;
      valorIvaProducto = dataDetalle.valor_iva;
    }
    
    let unidadNegocio = dataOrden.codigo_unidad_negocio
    let nitUndNegocio = dataOrden.unidad_negocio_nit    
    let ordenCompra = dataOrden.orden;
    let fechaRegistro = dataOrden.f_registro;
    let estadoOrden = dataOrden.estado;
    let observacion = dataOrden.observacion
    let descripcionUndNegocio = dataOrden.descripcion_unidad_negocio
    let direccionProveedor = dataOrden.direccion_proveedor
    let nitProveedor = dataOrden.nit_proveedor
    let telefonoProveedor = dataOrden.telefono_proveedor
    let nombreUsuario = dataOrden.nombre_usuario
    let nombreDestino = dataOrden.nombre_destino
    let direccion_destino = dataOrden.direccion_destino
    let nombreProveedor = dataOrden.nombre_proveedor
    let observacionOrden = dataOrden.observacion_Orden;    
    let fechaActual = formatDate(new Date(), 'dd/MM/yyyy HH:mm:ss', 'en');

    if (unidadNegocio == 4 || unidadNegocio == 5) {
      imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/unidadNegocio4.png');
      width = 140;
    }if (unidadNegocio == 0) {
      imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/unidadNegocio0.png');
      width = 140;
    }if (unidadNegocio != 0 && unidadNegocio != 4 && unidadNegocio != 5) {
      imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/white.png')
      width = 10;
    }
    
    //---Las fuentes se configuran en node_modules/pdfmake/build/vfs_fonts
    //--se deben colocar las fuentes en base64
    pdfMake.fonts = {
      OpenSans: {
          normal: 'OpenSans-Light.ttf',
          bold: 'OpenSans-Bold.ttf'
      }
    }

    const pdfDefinition: any = {
      content: [
        {          
          image: imgUnidadNegocio,
          width: width,
          margin: [-20, -30, 0, 0]
        },
        {
          style: 'textUnderline',
          text: [ 'Unidad de negocio: ', {text: descripcionUndNegocio, bold: false},' NIT: ',{text: nitUndNegocio, bold:false}]
        },
        {
          text: '________________________________________________',
          margin: [250,-10,0,0]
        },
        {
          style: 'titulo',
          text: 'INFOMRACIÓN PROVEEDOR'
        },
        {text: ' '},
        {
          style: 'textSize',
          text: ['Orden de compra: ',{text: ordenCompra + ' NIT - '+ nitProveedor + ' ' + nombreProveedor, bold:false}]
        },
        {
          style: 'textSize',
          text: ['Fecha registro: ',{text: fechaRegistro, bold:false}]
        },
        {
          style: 'textSize',
          text: ['Direccion: ',{text: direccionProveedor, bold: false},' Telefono: ',{text: telefonoProveedor, bold:false}]
        },
        {
          style: 'textSize',
          text: ['Estado orden: ',{text: estadoOrden, bold: false}]
        },
        {
          style: 'textSize',
          text: ['Destino: ',{text: nombreDestino + ' ' +  direccion_destino, bold: false}]
        },{text: ' '},
        {
          style: 'textPrincipal',
          text: 'ENVIAR CERTIFICADOS DE CALIDAD, FECHA DE VENCIMIENTO NO MENOR A 2 AÑOS, MARCAR USO INSTITUCIONAL PROHIBIDA SU VENTA. EN CASO DE ESTAR EL PRODUCTO AGOTADO O DESCONTINUADO ENVIAR CARTA FIRMADA POR ESTE MEDIO.'
        },
        {
          style: 'textPrincipal',
          text: ' ADJUNTAR FICHA U HOJA DE SEGURIDAD DEL PRODUCTO ENVIADO.'
        },{text: ' '},
        {
          style: 'textCenter',
          text: 'SI SU MEDICAMENTO O DISPOSITIVO MÉDICO ES REGULADO ADJUNTAR LA RESOLUCIÓN CORRESPONDIENTE.'
        },{text: ' '},
        {
          style: 'titulo',
          text: 'OBSERVACIONES'
        },
        {
          style: 'textSize',
          text: [{ text: observacionOrden + ' -- '+ observacion, bold:false} ]
        },{text: ' '},
        {
          style: "tableExample",
          table: {
            widths: [ 'auto', 300, 'auto', 'auto', 'auto', 'auto', 'auto' ],
            // body: arrayProductosDetalle
            body: [
              ["Código", "Descripcion", "Observación", "Cant", "IVA", "Valor", "Total"],
              [codigoProducto, descripcionProducto, "", cantidadProducto, ivaProducto+"%", "$"+valorProducto, "$"+totalProducto]
            ]
          }
        },
        {
          style: 'totales',
          text: 'Subtotal: $' + subtotal
        },
        {
          style: 'totales',
          text: 'IVA: $' + valorIvaProducto
        },
        {
          style: 'total',
          text: 'Total: $' + totalProducto
        },
        {
          text: '________________________________________________________________________________________________________________',
          margin: [-20,0,-20,0]
        },
        {
          style: 'textSize',
          text: ['Realiza: ', {text: nombreUsuario, bold: false}]
        },
        {
          style: 'textSize',
          text: ['Imprime: ', {text: nombreUsuario, bold: false}],
          margin: [195,-10,0,0]
        },
        {
          style: 'textSize',
          text: ['Fecha Impresíon: ', {text: fechaActual, bold: false}],
          margin: [402,-10,-25,0]
        }
      ],
      defaultStyle: {
        font: 'OpenSans'
      },
      styles: {
        titulo:{
          fontSize: 8,
          bold: true,
          lineHeight: 1,
          margin: [-20, 0]
        },
        textSize:{
          fontSize: 7,
          bold: true,
          margin: [-20, 0]
        },
        textUnderline:{
          fontSize: 7,
          bold: true,
          margin: [250,-10,0,0]
        },
        tableExample: {
          fontSize: 7,
          margin: [-20, 0, -20, 0]          
        },
        textPrincipal: {          
          fontSize: 7,
          bold: true,
          margin: [-20, 0]
        },
        textCenter: {
          fontSize: 6,
          alignment: 'center',
          bold: true,
          margin: [-20, 0]
        },        
        totales: {
          fontSize: 7,
          alignment: 'right'
        },
        total:{
          fontSize: 10,
          alignment: 'right',
          bold: true
        }
        
      }
    }

    let prb = JSON.parse(localStorage.getItem(''))

    console.log("prb -------------------------- ",localStorage);
    

    pdfMake.createPdf(pdfDefinition).open();
  }
}