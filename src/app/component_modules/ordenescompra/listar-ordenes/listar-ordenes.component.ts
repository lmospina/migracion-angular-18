import { Component, OnInit, ViewChild, ElementRef, Inject } from '@angular/core';
import { formatDate } from '@angular/common';
import { OrdenesCompraService } from '../../../services/ordenescompra/ordenesCompra.service';
import { ColumnMode } from '../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../helpers_g/texto';
import Ramdom from '../../../helpers_g/random'
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormCrearOrdenCompraComponent } from './form-crear-orden-compra/form-crear-orden-compra.component';
import { FormCargaOrdenCompra } from './form-cargar-orden-compra/form-cargar-orden-compra.component';
import { FormCorreoEnvio } from './form-correo-envio/form-correo-envio.component'
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { MatSnackBar } from '@angular/material/snack-bar';

pdfMake.vfs = pdfFonts.pdfMake.vfs;

@Component({
  selector: 'app-listar-ordenes',
  templateUrl: './listar-ordenes.component.html',
  styleUrls: ['./listar-ordenes.component.scss']
})
export class ListarOrdenesComponent implements OnInit {

  miSnackBar: any;
  opened_: boolean;
  listadoAutorizaciones: any[] = [];
  listadoOrdenes: any[] = [];
  listadoDetalleOrdenCompra: any[] = [];
  listarLogsOrdenesCompras: any[] = [];
  ordenCompraData: any[] = []
  scrollH: boolean = false;
  ColumnWidth = {};
  ColumnName = {};
  fechaInicial = "";
  fechaIngreso: any[] = [];
  fechaFinal = "";
  autorizacionesObj = { columns: [], allColumns: [] };
  ColumnMode = ColumnMode;
  administrarColumnasAutorizaciones = { width_tabla: "100%", display_menu: "none" };
  empresaSeleccionada = "";
  opcionSelct = [
    { viewValue: "Generar orden de compra", value: "1" },
    { viewValue: "Subir archivo de ordenes", value: "2" }
  ];
  tiposBusqueda = [
    { viewValue: "Orden", value: "1", placeholder: "No. Orden" },
    { viewValue: "Proveedor", value: "2", placeholder: "Proveedor" },
    { viewValue: "Empresa", value: "3", placeholder: "Empresa" },
    { viewValue: "Sin ingreso", value: "4", placeholder: "Sin ingresos" }
  ];
  tipoBusquedaSeleccionada = "1";
  tipoOpcionSeleccionada = "";
  placeholderBuscadores = "Buscar";
  filtroBusqueda = "";
  numeroOrden = "";
  imgBase64 = "";


  constructor(private OrdenesCompraService: OrdenesCompraService,
    // @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    private _snackBar: MatSnackBar
  ) { }

  @ViewChild('content', { static: false }) el!: ElementRef;

  async ngOnInit() {
    //await this.listarOrdenes();
    this.inicializarTabla();
    this.resizeTable(600);
  }

  

  async listarOrdenes() {
    let obj = {
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
      tipoBusqueda: this.tipoBusquedaSeleccionada,
      terminoBusqueda: this.filtroBusqueda,
      empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
    };

    const dataListOrdenes = await this.OrdenesCompraService.obtenerOrdenes(obj);
    this.listadoOrdenes = this.OrdenesCompraService.listarOrdenes(dataListOrdenes);

  }

  obtenerOpcionSelect(event) {
    if (event.value === "1") {
      this.formularioCrearOrden();
    } if (event.value === "2") {
      this.subirArchivoOrden();
    }
  }

  obtenerTipoBusqueda($event) {
    //event trae todo el objeto seleccionado, no solo el id
    this.tipoBusquedaSeleccionada = $event;
    this.placeholderBuscadores = this.tiposBusqueda[$event - 1].placeholder;
  }

  //Obtiene las opciones seleccionadas
  async obtenerOpciones($event, obj, rowIndex) {



    this.tipoOpcionSeleccionada = $event;
    this.numeroOrden = obj;

    if (this.tipoOpcionSeleccionada == '1') {

      let obj = {
        numeroOrden: this.listadoOrdenes[rowIndex].orden
      };
      
      const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj);
      let listadoDetalleOrdenCompra = dataListDetalleOrdenCompra.payload.rows//this.OrdenesCompraService.listaDetalleOrdenCompra(dataListDetalleOrdenCompra);
      
      let observacion = listadoDetalleOrdenCompra[0].observacion
      
      let proveedorVista = {name: listadoDetalleOrdenCompra[0].nombre_tercero};
      // this.proveedores.push(proveedorVista)
      
      let undNegocioVista = {name: listadoDetalleOrdenCompra[0].descripcion_un}
      // this.undNegocioVista.push(undNegocioVista)

      let bodegaVista = {name: listadoDetalleOrdenCompra[0].descripcion_bdga}
      
      
      let data = {
        vista: 1,
        orden: this.listadoOrdenes[rowIndex].orden,
        observacion: observacion,
        proveedorVista: proveedorVista,
        undNegocioVista: undNegocioVista,
        bodegaVista: bodegaVista
      }
      
      console.log("undNegocioVista ------------------- ", data);
      const dialogRef = this.dialog.open(FormCrearOrdenCompraComponent, {data: data});
      dialogRef.afterClosed().subscribe(result => { })

    } if (this.tipoOpcionSeleccionada == '2') {      

      let obj = {
        numeroOrden: this.listadoOrdenes[rowIndex].orden
      };
      
      const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj);
      let listadoDetalleOrdenCompra = dataListDetalleOrdenCompra.payload.rows//this.OrdenesCompraService.listaDetalleOrdenCompra(dataListDetalleOrdenCompra);
      
      let observacion = listadoDetalleOrdenCompra[0].observacion
      
      let proveedorVista = {name: listadoDetalleOrdenCompra[0].nombre_tercero};
      // this.proveedores.push(proveedorVista)
      
      let undNegocioVista = {name: listadoDetalleOrdenCompra[0].descripcion_un}
      // this.undNegocioVista.push(undNegocioVista)

      let bodegaVista = {name: listadoDetalleOrdenCompra[0].descripcion_bdga}
      
      
      let data = {
        vista: 2,
        orden: this.listadoOrdenes[rowIndex].orden,
        observacion: observacion,
        proveedorVista: proveedorVista,
        undNegocioVista: undNegocioVista,
        bodegaVista: bodegaVista
      }

      const dialogRef = this.dialog.open(FormCrearOrdenCompraComponent, {data: data});
      dialogRef.afterClosed().subscribe(result => { })

    } if (this.tipoOpcionSeleccionada == '3') {

      this.listarDetalleOrdenCompra(rowIndex);

      // let prb = await this.OrdenesCompraService.generarPdf()


      

    } if (this.tipoOpcionSeleccionada == '4') {

      if (this.listadoOrdenes[rowIndex].f_ingreso != null) {
        const dialogRef = this.dialog.open(FormCorreoEnvio, { data: this.listadoOrdenes[rowIndex] });
        dialogRef.afterClosed().subscribe(result => { });
      } else {
        this.miSnackBar = this._snackBar.open(" La orden de compra No. (" + this.listadoOrdenes[rowIndex].orden + ") no ha sido finalizada!!. ", "Cerrar", {
          duration: 3000,
          horizontalPosition: "center",
          verticalPosition: "top"
        })
      }

    } if (this.tipoOpcionSeleccionada == '6') {

    let obj = {
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
      tipoBusqueda: "1",
      terminoBusqueda: this.listadoOrdenes[rowIndex].orden,
      empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
    };

    const dataListOrdenes = await this.OrdenesCompraService.obtenerOrdenes(obj);
    let ordenCompra = this.OrdenesCompraService.listarOrdenes(dataListOrdenes);

      let data = {
        fechaInicial: this.fechaInicial,
        fechaFinal: this.fechaFinal,
        tipoBusqueda: '1',
        terminoBusqueda: ordenCompra[0].orden,
        empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
        idEstado: 5,
        ingresoTemportalOc: ordenCompra[0].tiene_ingreso_temporal,
        estadoOc: ordenCompra[0].estadoOc,
        estado: ordenCompra[0].estado
      }

      const dialogRef = this.dialog.open(mensajeEstadoOc, { data: data });
      dialogRef.afterClosed().subscribe(result => {
        if (result == "1") {
          this.listarOrdenes()
        }
      });

    } if (this.tipoOpcionSeleccionada == '7') {

      let obj = {
        fechaInicial: this.fechaInicial,
        fechaFinal: this.fechaFinal,
        tipoBusqueda: "1",
        terminoBusqueda: this.listadoOrdenes[rowIndex].orden,
        empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
      };

      const dataListOrdenes = await this.OrdenesCompraService.obtenerOrdenes(obj);
      let ordenCompra = this.OrdenesCompraService.listarOrdenes(dataListOrdenes);

      let data = {
        fechaInicial: this.fechaInicial,
        fechaFinal: this.fechaFinal,
        tipoBusqueda: '1',
        terminoBusqueda: this.listadoOrdenes[rowIndex].orden,
        empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
        idEstado: 2,
        ingresoTemportalOc: ordenCompra[0].tiene_ingreso_temporal,
        estadoOc: ordenCompra[0].estadoOc,
        estado: ordenCompra[0].estado
      }

      const dialogRef = this.dialog.open(mensajeEstadoOc, { data: data });
      dialogRef.afterClosed().subscribe(result => {
        if (result == "1") {
          this.listarOrdenes()
        }
      });

    } if (this.tipoOpcionSeleccionada == '8') {

      let ordenCompra = this.listadoOrdenes[rowIndex].orden

      this.obtenerLogOrdenCompra(ordenCompra);


    } if (this.tipoOpcionSeleccionada == '9') {

      let obj = {
        fechaInicial: this.fechaInicial,
        fechaFinal: this.fechaFinal,
        tipoBusqueda: "1",
        terminoBusqueda: this.listadoOrdenes[rowIndex].orden,
        empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
      };

      const dataListOrdenes = await this.OrdenesCompraService.obtenerOrdenes(obj);
      let ordenCompra = this.OrdenesCompraService.listarOrdenes(dataListOrdenes);

      let data = {
        fechaInicial: this.fechaInicial,
        fechaFinal: this.fechaFinal,
        tipoBusqueda: '1',
        terminoBusqueda: this.listadoOrdenes[rowIndex].orden,
        empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
        idEstado: 1,
        ingresoTemportalOc: ordenCompra[0].tiene_ingreso_temporal,
        estadoOc: ordenCompra[0].estadoOc,
        estado: ordenCompra[0].estado
      }

      const dialogRef = this.dialog.open(mensajeEstadoOc, { data: data });
      dialogRef.afterClosed().subscribe(result => {
        if (result == "1") {
          this.listarOrdenes()
        }
      });

    }
  }

  async obtenerLogOrdenCompra(obj: any) {

    const logsOrdenesCompras = await this.OrdenesCompraService.obtenerLogsOrdenesCompras(obj);
    this.listarLogsOrdenesCompras = await this.OrdenesCompraService.listarLogsOrdenesCompras(logsOrdenesCompras);

    this.convertirJson(this.listarLogsOrdenesCompras);

    const dialogRef = this.dialog.open(ventanaLogOrdenCompra, { data: this.listarLogsOrdenesCompras });
    dialogRef.afterClosed().subscribe(result => { })
  }

  convertirJson(resultado) {

    for (let index = 0; index < this.listarLogsOrdenesCompras.length; index++) {
      if (!resultado[index]) {
        (resultado);
        return;
      }
      resultado[index].funcion = JSON.parse(resultado[index].funcion);
    }
  }


  obtenerFecha(type: String, event: any) {
    //let mes = event.getMonth() + 1;
    //let fecha = (event.getFullYear() + '-' + mes + '-' + event.getDate()).toString();
    let fecha = event;
    this.fechaInicial = (type == 'I') ? fecha : this.fechaInicial;
    this.fechaFinal = (type == 'F') ? fecha : this.fechaFinal;
  }

  inicializarTabla() {
    if (this.listadoOrdenes.length > 0) {
      let keys = Object.keys(this.listadoOrdenes[0]);
      let columns = [];
      let width = 'auto';
      keys.map(column => {

        if (column == 'nov') {
          width = '46';

        } if (column == 'orden') {
          width = '60';

        } if (column == 'proveedor') {
          width = '450';

        } if (column == 'estado') {
          width = '60';

        } if (column == 'observacion') {
          width = '388';

        } if (column == 'bodega') {
          width = '151';

        } if (column == 'digitacion') {
          width = '95';

        } if (column == 'f_registro') {
          width = '80';

        } if (column == 'f_recibida') {
          width = '87';

        } if (column == 'f_verificacion') {
          width = '87';

        } if (column == 'f_ingreso') {
          width = '70';

        } if (column == 'opciones') {
          width = '75';
        }

        //width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
        let name = !!(this.ColumnName[column]) ? this.ColumnName[column] : Texto.capitalize(column.replace(/_/g, " "));
        columns.push({ prop: column, name: name, width: width });
      })

      this.autorizacionesObj.allColumns = columns;
      columns.pop(); columns.pop(); columns.pop(); columns.pop(); columns.pop(); columns.pop(); columns.pop(); columns.pop(); columns.pop(); columns.pop();
      columns.pop(); columns.pop(); columns.pop(); columns.pop();
      this.autorizacionesObj.columns = columns;
    }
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

  resizeTable(time: number) {
    setTimeout(() => window.dispatchEvent(new Event('resize')), time);
  }

  administrarVisibilidad(administrarColumnas) {
    administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
    administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
    this.resizeTable(100);
  }

  async buscadorOrdenes(event: any, filtro = "") {
    if (event.which === 13 || event.which === 1) {
      this.filtroBusqueda = (event.which === 13) ? event.target.value : filtro;
      await this.listarOrdenes();
      this.inicializarTabla();
      this.resizeTable(600);
    }
  }

  formularioCrearOrden() {
    let data = {
      vista: 0      
    }
    
    const dialogRef = this.dialog.open(FormCrearOrdenCompraComponent, {data: data});
    dialogRef.afterClosed().subscribe(result => { });
  }

  subirArchivoOrden() {
    const dialogRef = this.dialog.open(FormCargaOrdenCompra, {});
    dialogRef.afterClosed().subscribe(result => { });
  }

  /*
   * Obtiene la informacion de detalle de productos por orden de compra
   */
  async listarDetalleOrdenCompra(rowIndex) {

    console.log("randomString.makeid(5) ---------- ",Ramdom.string(10)+"_"+formatDate(new Date(), 'dd-MM-yyyy', 'en'));
    
    // async prbPdfCreate(){

    //   let info = "Esto es una prueba muestra data "
  
    //   let obj = {
    //     data: info
    //   }
  
    //   let prb = await this.OrdenesCompraService.generarPdf(obj)
  
    //   console.log("Opcion PDF prb -------------------- ", localStorage);
    // }

    this.numeroOrden = "234139"

    let obj = {
      numeroOrden: this.numeroOrden,
      empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
    }

    let obj2 = {
      numeroOrden: this.numeroOrden
    };

    const listarOrdenCompra = await this.OrdenesCompraService.listarOrdenCompra(obj);

    if (listarOrdenCompra.error) {
      console.log("entro por error");      
    }else{

      this.ordenCompraData = listarOrdenCompra.payload.rows[0];
      
      const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj2);
      this.listadoDetalleOrdenCompra = this.OrdenesCompraService.listaDetalleOrdenCompra(dataListDetalleOrdenCompra);

      console.log("Opcion PDF listadoOrdenes -------------------- ", this.ordenCompraData);
      console.log("Opcion PDF listadoDetalleOrdenCompra -------------------- ", this.listadoDetalleOrdenCompra);
      // return this.listadoDetalleOrdenCompra
      // this.downloadPDF(this.listadoDetalleOrdenCompra, rowIndex);

      const urlPdf = './app_modules/PedidosFarmacias/reports/pedido.html';
      const nombrePDf = Ramdom.string(10)+"_"+formatDate(new Date(), 'dd-MM-yyyy', 'en');
      const helpers_class = "s";


      console.log("localstorage- --------------------- ", JSON.parse(localStorage.getItem("usuario") || '{}').rol.nombre.toString());
      

      const datos = {
        style: "prb",
        orden_compra: this.ordenCompraData,
        lista_productos: this.listadoDetalleOrdenCompra,
        fecha_actual: formatDate(new Date(), 'dd/MM/yyyy HH:mm:ss', 'en'),
        usuario_imprime: JSON.parse(localStorage.getItem("usuario") || '{}').rol.nombre.toString(),
        serverUrl: "prb server url"
      }

      const options = {
        name: nombrePDf,
        // htmlUrl: "/home/desarrollo2/projets/dusoft_nuevo/dusoft_angular_limpio/src/app/component_modules/ordenescompra/listar-ordenes/prb.html"
        htmlUrl: "./src/app/component_modules/ordenescompra/listar-ordenes/prb.html",
        makeHtml: true,
        data: datos,
        helpers: "s",
        margin: "100px",
        footer: {
          contents: {
            default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
          }
        }
      }

      // const data = JSON.parse(options)

      // console.log("data ---------------- ", data);
      
      this.generarPdf(options)

      }
    
  }

  async generarPdf(obj){

    console.log("generarPdf ------------------ ", obj);
    

    const generarPdf = await this.OrdenesCompraService.generarPdf(obj);

  }

  prb(){
    this.listarDetalleOrdenCompra(1);
  }

  
  // saveUser() {
  //   let obj = {
  //     numeroOrden: "234139",
  //     empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
  //   }

  //   console.log('saveUser component ------------ ', obj);
  //   this.OrdenesCompraService.saveUser(obj).subscribe((response: any) => {
  //     console.log("Prb saveUser post --------------------- ",response);

  //     // this.users.push({ name: response.name, job: response.job });
  //   });
  // }

  /*
   * Convierte las imagenes en base64
   */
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

  buildTableBody(data, columns) {
    let body = [];

    body.push(columns);

    data.forEach(function (row) {
      let dataRow = [];

      columns.forEach(function (column) {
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
  async downloadPDF(obj, rowIndex) {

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

    let arrayProductosDetalle: any[] = [];

    console.log("obj.length ----------------------------- ", obj.length);


    if (obj.length > 1) {

      for (let index = 0; index < obj.length; index++) {
        arrayProductosDetalle.push(obj[index]);
        console.log("for ----------------------------------- ", arrayProductosDetalle);
      }
    }
    else {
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

    //     == 'IB')" title="INGRESADA EN BODEGA">
    // == 'AC')" title="ACTIVA">{{row[col.pro
    // = 'AN')" title="ANULADO">{{row[col.pro
    // == 'RB')" title="RECIBIDA EN BODEGA">{
    // 'VB')" title="VERIFICADA EN BODEGA">{{
    // == 'BLQ')" title="BLOQUEADA">{{row[col
    // == 'VPDT')" title="VERIFICADA CON PDT"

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
    } if (unidadNegocio == 0) {
      imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/unidadNegocio0.png');
      width = 140;
    } if (unidadNegocio != 0 && unidadNegocio != 4 && unidadNegocio != 5) {
      imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/white.png')
      width = 10;
    }


    if (nombreDestino == null && direccion_destino == null && observacionOrden == null) {
      nombreDestino = '';
      direccion_destino = '';
      observacionOrden = '';
    } else if (nombreDestino == null) {
      nombreDestino = '';
    } else if (direccion_destino == null) {
      direccion_destino = '';
    } else if (observacionOrden == null) {
      observacionOrden = '';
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
          text: ['Unidad de negocio: ', { text: descripcionUndNegocio, bold: false }, ' NIT: ', { text: nitUndNegocio, bold: false }]
        },
        {
          text: '________________________________________________',
          margin: [250, -10, 0, 0]
        },
        {
          style: 'titulo',
          text: 'INFOMRACIÓN PROVEEDOR'
        },
        { text: ' ' },
        {
          style: 'textSize',
          text: ['Orden de compra: ', { text: ordenCompra + ' NIT - ' + nitProveedor + ' ' + nombreProveedor, bold: false }]
        },
        {
          style: 'textSize',
          text: ['Fecha registro: ', { text: fechaRegistro, bold: false }]
        },
        {
          style: 'textSize',
          text: ['Direccion: ', { text: direccionProveedor, bold: false }, ' Telefono: ', { text: telefonoProveedor, bold: false }]
        },
        {
          style: 'textSize',
          text: ['Estado orden: ', { text: estadoOrden, bold: false }]
        },
        {
          style: 'textSize',
          text: ['Destino: ', { text: nombreDestino + ' ' + direccion_destino, bold: false }]
        }, { text: ' ' },
        {
          style: 'textPrincipal',
          text: 'ENVIAR CERTIFICADOS DE CALIDAD, FECHA DE VENCIMIENTO NO MENOR A 2 AÑOS, MARCAR USO INSTITUCIONAL PROHIBIDA SU VENTA. EN CASO DE ESTAR EL PRODUCTO AGOTADO O DESCONTINUADO ENVIAR CARTA FIRMADA POR ESTE MEDIO.'
        },
        {
          style: 'textPrincipal',
          text: ' ADJUNTAR FICHA U HOJA DE SEGURIDAD DEL PRODUCTO ENVIADO.'
        }, { text: ' ' },
        {
          style: 'textCenter',
          text: 'SI SU MEDICAMENTO O DISPOSITIVO MÉDICO ES REGULADO ADJUNTAR LA RESOLUCIÓN CORRESPONDIENTE.'
        }, { text: ' ' },
        {
          style: 'titulo',
          text: 'OBSERVACIONES'
        },
        {
          style: 'textSize',
          text: [{ text: observacionOrden + ' -- ' + observacion, bold: false }]
        }, { text: ' ' },
        {
          style: "tableExample",
          table: {
            widths: ['auto', 300, 'auto', 'auto', 'auto', 'auto', 'auto'],
            // body: arrayProductosDetalle
            body: [
              ["Código", "Descripcion", "Observación", "Cant", "IVA", "Valor", "Total"],
              [codigoProducto, descripcionProducto, "", cantidadProducto, ivaProducto + "%", "$" + valorProducto, "$" + totalProducto]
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
          margin: [-20, 0, -20, 0]
        },
        {
          style: 'textSize',
          text: ['Realiza: ', { text: nombreUsuario, bold: false }]
        },
        {
          style: 'textSize',
          text: ['Imprime: ', { text: nombreUsuario, bold: false }],
          margin: [195, -10, 0, 0]
        },
        {
          style: 'textSize',
          text: ['Fecha Impresíon: ', { text: fechaActual, bold: false }],
          margin: [402, -10, -25, 0]
        }
      ],
      defaultStyle: {
        font: 'OpenSans'
      },
      styles: {
        titulo: {
          fontSize: 8,
          bold: true,
          lineHeight: 1,
          margin: [-20, 0]
        },
        textSize: {
          fontSize: 7,
          bold: true,
          margin: [-20, 0]
        },
        textUnderline: {
          fontSize: 7,
          bold: true,
          margin: [250, -10, 0, 0]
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
        total: {
          fontSize: 10,
          alignment: 'right',
          bold: true
        }

      }
    }

    pdfMake.createPdf(pdfDefinition).open();
  }
}

//Componente que muestra pantalla de confirmacion al eliminar un producto
@Component({
  selector: 'app-listar-ordenes',
  templateUrl: './mensaje-estado-oc.html',
  styleUrls: ['./listar-ordenes.component.scss']
})

export class mensajeEstadoOc implements OnInit {

  codigoOrdenCompra: any;
  idEstado: any;
  ingresoTemportalOc: any;
  estadoOc: any;
  mensajeEstado: any;
  visibleButton: any = false;
  buttonNo: any = 'No';
  ordeneCompra: any[] = [];
  fechaInicial: any;
  fechaFinal: any;
  tipoBusqueda: any = '1';
  empresaId: any;
  miSnackBar: any;
  estado: any;

  constructor(
    public dialogRef: MatDialogRef<mensajeEstadoOc>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private OrdenesCompraService: OrdenesCompraService,
    private _snackBar: MatSnackBar) { }

  ngOnInit() {
    this.fechaInicial = this.data.fechaInicial
    this.fechaFinal = this.data.fechaFinal
    this.codigoOrdenCompra = this.data.terminoBusqueda
    this.idEstado = this.data.idEstado
    this.empresaId = this.data.empresaId
    this.ingresoTemportalOc = this.data.ingresoTemportalOc
    this.estadoOc = this.data.estadoOc
    this.estado = this.data.estado
    this.validaEstadoMensaje();
  }

  async validaEstadoMensaje() {

    if ((this.ingresoTemportalOc === 0 && this.estadoOc === '1') || (this.idEstado === 1 && this.estadoOc === '5')) {

      this.mensajeEstado = 'Desea Modificar el estado de la OC #' + this.codigoOrdenCompra + '??';

    } else {

      this.mensajeEstado = 'La orden de compra [OC #' + this.codigoOrdenCompra + '] no puede ser modificada !!.';
      this.visibleButton = true;
      this.buttonNo = 'Salir';

    }
  }


  async aceptClick(seleccion) {

    if ((this.ingresoTemportalOc === 0 && this.estadoOc === '1') || (this.idEstado === 1 && this.estadoOc === '5') || (this.idEstado === 2 && this.estadoOc === '1')) {

      const actulizarEstadoOrdenCompra = await this.OrdenesCompraService.updateEstadoOrdenCompra(this.codigoOrdenCompra, this.idEstado)

      if (actulizarEstadoOrdenCompra.error) {
        this.miSnackBar = this._snackBar.open(" No se logro actualizar el estado de la orden de compra  ", "Cerrar", {
          duration: 3000,
          horizontalPosition: "center",
          verticalPosition: "top"
        })
      } else {
        this.miSnackBar = this._snackBar.open(" Se actualizo correctamete el estado de la orden de compra  ", "Cerrar", {
          duration: 3000,
          horizontalPosition: "center",
          verticalPosition: "top",
          panelClass: ["custom_modificar"]
        })

        let descripcionEstado = "";
        switch (this.idEstado) {
          case 0:
            descripcionEstado = "INGRESADA EN BODEGA";
            break;
          case 1:
            descripcionEstado = "ACTIVA";
            break;
          case 2:
            descripcionEstado = "ANULADO";
            break;
          case 3:
            descripcionEstado = "RECIBIDA EN BODEGA";
            break;
          case 4:
            descripcionEstado = "VERIFICADA EN BODEGA";
            break;
          case 5:
            descripcionEstado = "BLOQUEADA";
            break;
          case 6:
            descripcionEstado = "VERIFICADO CON PDT";
            break;
          default:
            descripcionEstado = "";
        }

        let detalle = {
          codigoOrdenCompra: this.codigoOrdenCompra,
          estado: this.estadoOc,
          descripcion: 'updateEstadoOrdenCompra',
          descripcionAccion: 'modifico estado de la orden de compra'
        }

        let parametro = {
          orden_compra_id: this.codigoOrdenCompra,
          usuario_id: JSON.parse(localStorage.getItem("usuario") || '{}').rol.usuario_id,
          tabla: 'compras_ordenes_pedidos',
          accion: '2',
          anterior: JSON.stringify({ "estado": this.estado }),
          actual: JSON.stringify({ "estado": descripcionEstado }),
          detalle: JSON.stringify(detalle),
          fecha: new Date()
        };

        const insertarOrdenCompraLogs = await this.OrdenesCompraService.insertarOrdenCompraLogs(parametro);

      }
    }

    this.dialogRef.close(seleccion);
  }
}

//
@Component({
  selector: 'app-listar-ordenes',
  templateUrl: './log-ordenes-compras.html',
  styleUrls: ['./listar-ordenes.component.scss']
})

export class ventanaLogOrdenCompra implements OnInit {

  administrarColumnas = { width_tabla: "100%", display_menu: "none" };
  listarLogsOrdenesCompras: any[] = [];
  ColumnMode = ColumnMode;
  scrollH: boolean = false;
  ColumnWidth = {};
  ColumnName = {};
  logsOrdenesCompra = { columns: [], allColumns: [] };

  constructor(
    public dialogRef: MatDialogRef<mensajeEstadoOc>,
    @Inject(MAT_DIALOG_DATA) public data: any) { }

  ngOnInit() {
    this.listarLogsOrdenesCompras = this.data
    this.inicializarTabla();
  }

  inicializarTabla() {
    if (this.listarLogsOrdenesCompras.length > 0) {
      let keys = Object.keys(this.listarLogsOrdenesCompras[0]);
      let columns = [];
      let width = 'auto';
      keys.map(column => {

          if (column == 'orden_compra_id') {
            width = '150';
          } if (column == 'usuario') {
            width = '150';
          } if (column == 'fecha') {
            width = '150';
          } if (column == 'funcion') {
            width = '170';
          } if (column == 'codigo_producto') {
            width = '150';
          } if (column == 'anterior') {
            width = '150';
          } if (column == 'actual') {
            width = '150';
          }

        // width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
        let name = !!(this.ColumnName[column]) ? this.ColumnName[column] : Texto.capitalize(column.replace(/_/g, " "));
        columns.push({ prop: column, name: name, width: width });
      })

      this.logsOrdenesCompra.allColumns = columns;
      this.logsOrdenesCompra.columns = columns;
    }
  }

}
