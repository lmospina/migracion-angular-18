import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { I007Service } from 'src/app/services/bodegas/I007/i007.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
// import Tabla from 'src/helpers_g/tabla';
import Tabla from 'src/app/helpers_g/tabla';
import { ListarProductosDocumentosComponent } from '../listar-productos-documentos/listar-productos-documentos.component';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';


@Component({
  selector: 'app-i007',
  templateUrl: './i007.component.html',
  styleUrls: ['./i007.component.scss']
})
export class I007Component implements OnInit {

  data = null;
  doc_tmp_id: string = "";
  observacion: string = "";

  listaTerceros: any = [];
  tercero: any = [];
  listaPrestamos: any = [];
  prestamo: any = [];
  listaPrefijos: any = [];
  prefijoIngreso: any = [];
  numeroIngreso: string = "";
  listProductoAdd: any = [];

  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};

  constructor(
    private  service: I007Service,
    private router: Router,
    private _snackBar: SnackBarService,
    public tabla: Tabla,
    public dialog: MatDialog,

  ) {
    this.data = this.router.getCurrentNavigation().extras.state;
  }

  /**
  * Metodo encargado se modificar las variables del componente
  * @param model nombre de la variable
  * @param event valor a asignar
  */
  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }

  esTemporal() {
    return (this.doc_tmp_id != null && this.doc_tmp_id != "") ? true : false;
  }

  camposPrefijos()
  {
    return  (this.prestamo.tipo_prestamo_id =='03' || this.prestamo.tipo_prestamo_id =='01')? true:false;
  }

  reiniciarcamposPrefijos()
  {
    this.prefijoIngreso = [];
    this.numeroIngreso = "";
  }

  /**
   * verifica que prestamo, tercero y observacion no este vacio
   * retorna verdadro o falso para deshabilitar el boton de seleccionar el producto
   * @returns boolean
   */
   disableBtnProducto() {

    if (this.prestamo.length == 0 || this.tercero.length == 0 || this.observacion == "" ) {
      return true;
    }
    else {
      return false;
    }
  }

  async buscarTercero(termino_busqueda)
  {
    console.log("termino en buscarTercero >>> ", termino_busqueda);

    var obj =
    {
      termino_busqueda,
      esTemporal: (this.doc_tmp_id == '')?false:true
    }
    let listarTerceros = await this.service.get('listarTerceros', obj);

    console.log("listarTerceros>>>> ", listarTerceros);
    if (this._snackBar.valError(listarTerceros)) return;
    this.listaTerceros = listarTerceros.payload;
    var data = this.listaTerceros;
    return  data;

  }

  async listarPrestamos()
  {
    let listarPrestamos = await this.service.get('listarPrestamos', {});
    console.log("listarPrestamos>>>> ", listarPrestamos);
    if (this._snackBar.valError(listarPrestamos)) return;
    this.listaPrestamos = listarPrestamos.payload;
    this.prestamo = this.listaPrestamos[0];
  }

  async listarPrefijosIngresos()
  {
    let listarPrefijosIngresos = await this.service.get('listarPrefijosIngresos', {});
    if (this._snackBar.valError(listarPrefijosIngresos)) return;
    this.listaPrefijos = listarPrefijosIngresos.payload;
  }

  async btn_seleccionar_productos()
  {


    // this.data.observacion = this.observacion;
    // this.data.tercero = this.tercero;
    // this.data.tipoEngreso = this.tipoEngreso;
    // this.data.doc_tmp_id = this.doc_tmp_id;

    this.data['esBonificado'] = ('descripcion' in this.prefijoIngreso   || this.numeroIngreso != "") ? true : false;

    if (this.data['esBonificado']) {

      let validarIngresoProveedor = await this.service.get('validarIngresoProveedor', {
        prefijo: this.prefijoIngreso.descripcion,
        numero_ingreso: this.numeroIngreso,
        tipo_id_tercero: this.tercero.tipo_id_tercero,
        tercero_id: this.tercero.tercero_id,
      });
      if (this._snackBar.valError(validarIngresoProveedor)) return;
    }
    this.abrirModalListarProductos();

  }

  async abrirModalListarProductos()
  {

    this.data.observacion = this.observacion;
    this.data.tercero = this.tercero;
    this.data.prestamo = this.prestamo;
    this.data.doc_tmp_id = this.doc_tmp_id;

    this.data['tipo_doc']='I007';
    const dialogRef = this.dialog.open(ListarProductosDocumentosComponent, {
      maxWidth: 'none !important',
      maxHeight: '95vh',
      width: '90%',
      height: '90%',
      disableClose: true,
      data: this.data,
    });

    dialogRef.afterClosed().subscribe(async result => {

      if (result != null && result != undefined) {
        this.doc_tmp_id = "";
        this.doc_tmp_id = result;
      }
      if (this.doc_tmp_id != null && this.doc_tmp_id !="" ) {
        this.buscarlistProductoSeleccionados();
      }

    })

  }
  async buscarlistProductoSeleccionados ()
  {
    var obj = { doc_tmp_id: this.doc_tmp_id }
    let listar_Pedidos = await this.service.getBodDoc('listarProductosAdd', obj);
    if (this._snackBar.valError(listar_Pedidos)) return;
    this.listProductoAdd=listar_Pedidos.payload;
    this.inicializarTabla();
  }

  /**
   * metodo que elimina un porudto registrado en el documento
   * @param item producto que se quiere eliminar
   */
  async eliminarItem(item) {
    var obj = {
      item_id: item.item_id,
      doc_tmp_id: this.doc_tmp_id
    };
    // const eliminarItem = await this.E007Service.eliminarItem(obj);
    let eliminarItem = await this.service.postBodDoc('eliminarItem', obj);
    if (this._snackBar.valError(eliminarItem)) return;
    this.buscarlistProductoSeleccionados();
  }

  async crearDocumento()
  {

    var obj = {
      docTmpId: this.doc_tmp_id,
      tipo_id_tercero: this.tercero.tipo_id_tercero,
      tercero_id: this.tercero.tercero_id,
      esBonificado: ('descripcion' in this.prefijoIngreso   || this.numeroIngreso != "") ? true : false,
      prefijoIngreso: this.prefijoIngreso,
      numeroIngreso: this.numeroIngreso,
      prestamo_id: this.prestamo.tipo_prestamo_id
    }
    let docCreado = await this.service.post('crearDocumento', obj);
    if (this._snackBar.valError(docCreado)) return;
    var response_html = docCreado.payload.namePdf.replace('.pdf', '.html')
      let namePdf = '../../../../assets/documents_generated/generals/'+response_html
      window.open(namePdf, '_blank')
    this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
  }

  async eliminarGetDocTemporal()
  {
    var obj = {
      doc_tmp_id: this.doc_tmp_id
    }
    let eliminar_documento = await this.service.postBodDoc('eliminarGetDocTemporal', obj);
    if (this._snackBar.valError(eliminar_documento)) return;
    this.router.navigate(['/documentosbodegas/DocumentosBodegas']);

  }

  async ngOnInit(): Promise<void> {
    console.log("data >>>>>>>>> ", this.data);
    this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") ? this.data.doc_tmp_id : this.doc_tmp_id;
    this.listarPrestamos();
    this.listarPrefijosIngresos();
    if (this.doc_tmp_id != null && this.doc_tmp_id !="" ) {
      await this.buscarTercero(this.data.tercero_id);
      this.buscarlistProductoSeleccionados();
      this.tercero=this.listaTerceros[0];
      this.prestamo = this.listaPrestamos.find(prestamo => prestamo.tipo_prestamo_id === this.data.bodegatf);
      this.observacion = this.data.observacion

    }
  }

  inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: 'Codigo Producto', prop: 'codigo_producto', width: 225},
        {name: 'Descripcion', prop: 'descripcion', width: 450},
        {name: 'Lote', prop: 'lote', width: 150 },
        {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 225},
        {name: 'Cantidad', prop: 'cantidad', width: 150},
        {name: 'Disponibilidad', prop: 'cantidad_disponible', width: 150},
        {name: 'Opcion',  prop: 'dft_action', width: 150},
    ];
    this.colums.cols = columns;
}

administrarVisibilidad(administrarColumnas) {
  administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
  administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
  this.tabla.resizeTable(100);
}

}
