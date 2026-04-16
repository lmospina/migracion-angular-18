import { Router } from "@angular/router";
import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
// import { E007Service } from "../../../../../services/bodegas/E007/e007.service";
import { I015Service } from "../../../../../services/bodegas/I015/i015.service";
import { SnackBarService } from "src/app/services/snackBar/snack-bar.service";
// import Tabla from '../../../helpers_g/tabla';
import Tabla from '../../../../../helpers_g/tabla';
import { DialogConfirmarComponent } from "src/app/component_utilities/dialog-confirmar/dialog-confirmar.component";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from "@angular/material/legacy-dialog";



@Component({
  selector: 'app-i015',
  templateUrl: './i015.component.html',
  styleUrls: ['./i015.component.scss']
})
export class I015Component implements  OnInit, AfterViewInit {

  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  opened_: any;

  data = null;
  doc_tmp_id: string = "";
  farmacia: any = [];
  listaFarmacia: any = [];
  traslado: any = [];
  listaTraslados: any = [];
  productosTraslados: any = [];
  productosValidados: any = [];
  observacion: string = "";

  colums: any = { ...this.tabla.columnas };

  constructor(
    private router: Router,
    private _snackBar: SnackBarService,
    private service: I015Service,
    public tabla: Tabla,
    public dialog: MatDialog,
  ){
    this.data = this.router.getCurrentNavigation().extras.state;
  }

   /**
   * Metodo encargado se modificar las variables del componente
   * @param model nombre de la variable
   * @param event valor a asignar
   */
  asignar(model: string, event: any)
  {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);

    this[model] = event;
  }

  esTemporal() {
    return (this.doc_tmp_id != null && this.doc_tmp_id != "") ? true : false;
  }

   async listarBodegas()
   {
     this.service.comunicacionesService.showLoader();
    var obj = !(this.esTemporal())?{}: {
      prefijo: this.data.prefijo_idc,
      numero: this.data.numero_factura,
    }

    const bodegas = await this.service.get('listarBodegas',obj);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(bodegas)) {return;}
    this.listaFarmacia = bodegas.payload;
    return;
   };

  async listarTraslados() {
    this.service.comunicacionesService.showLoader();
    const lista_traslados = await this.service.get('listarTraslados', { ...this.farmacia });
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(lista_traslados)) { return; }
    this.listaTraslados = lista_traslados.payload;
    return;
  }

  async listarProductosTraslados() {

    var obj = {
      numero: this.traslado['numero'],
      prefijo: this.traslado['prefijo'],
    }
    this.service.comunicacionesService.showLoader();
    const listarProductosTraslados = await this.service.get('listarProductosTraslados', obj);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(listarProductosTraslados)) { return; }
    this.productosTraslados = listarProductosTraslados.payload
    this.inicializarTabla();
    return;
  }

  async listarProductosValidados() {
    this.service.comunicacionesService.showLoader();
    const listarProductosValidados = await this.service.get('listarProductosValidados', { doc_tmp_id: this.doc_tmp_id, });
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(listarProductosValidados)) { return; }
    this.productosValidados = listarProductosValidados.payload
    this.inicializarTabla();
    return;
  }

  async guardarNewDocTmp(row) {

    var obj = {
      bodega_doc_id: this.data.bodegas_doc_id,
      observacion: this.observacion,
      numero_documento: this.traslado['numero'],
      prefijo_documento: this.traslado['prefijo'],
    }

    this.service.comunicacionesService.showLoader();
    const guardarNewDocTmp = await this.service.post('guardarNewDocTmp', obj);

    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(guardarNewDocTmp)) { return false; }

    this.doc_tmp_id = guardarNewDocTmp.payload.doc_tmp_id;
    return true;
  }


  async guardarProductoTmp(row) {

    var guardarTpm = true
    if (row.Cantidad_ingresar > row.cantidad) {
      this._snackBar.open('¡la cantidad ingresada no puede ser mayor a la cantidad disponible!', 'w');
      return false;
    }

    if (this.doc_tmp_id == null || this.doc_tmp_id == '') { guardarTpm = await this.guardarNewDocTmp(row); }

    if (!guardarTpm) { return false; }

    var obj = {
      codigo_producto: row.codigo_producto,
      cantidad: row.cantidad,
      cantidad_enviada: row.Cantidad_ingresar,
      lote: row.lote,
      total_costo: row.total_costo,
      fechaVencimiento: row.fecha_vencimiento,
      item_id: row.movimiento_id,
      doc_tmp_id: this.doc_tmp_id,
    }

    this.service.comunicacionesService.showLoader();
    const guardarProductoTmp = await this.service.post('guardarProductoTmp', obj);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(guardarProductoTmp)) { return; }

    this._snackBar.open('¡Producto agregado correctamente!', 's');
    this.listarProductosTraslados();
    this.listarProductosValidados();
  }


  async eliminarItem (row)
  {

    const dialogRef = this.dialog.open(DialogConfirmarComponent, {
      data: { title: 'Mensaje del Sistema', mensaje: '¿Desea eliminar el item?' },
    });

    dialogRef.afterClosed().subscribe(async result => {
      if (result === false) {
        return;
      } else {
        var obj = {
          doc_tmp_id: this.doc_tmp_id,
          item_id: row.item_id,
          item_id_compras: row.item_id_compras,
          cantidad_enviada: row.cantidad,
        }

        this.service.comunicacionesService.showLoader();
        const eliminarItem = await this.service.post('eliminarItem', obj);
        this.service.comunicacionesService.hideLoader();
        if (this._snackBar.valError(eliminarItem)) { return; }
        this._snackBar.open('¡Producto eliminado correctamente!', 's');
        this.listarProductosTraslados();
        this.listarProductosValidados();

      }
    })
  }

  async eliminarGetDocTemporal(){

    const dialogRef = this.dialog.open(DialogConfirmarComponent, {
      data: { title: 'Mensaje del Sistema', mensaje: '¿Desea eliminar el documento?' },
    });
    dialogRef.afterClosed().subscribe(async result => {
      if (result === false) {
        return;
      }else{
        var obj = {
          // productosValidados: this.productosValidados,
          doc_tmp_id: this.doc_tmp_id,
          numero_documento: this.traslado['numero'],
          prefijo_documento: this.traslado['prefijo'],
        }

        this.service.comunicacionesService.showLoader();
        const eliminarGetDocTemporal = await this.service.post('eliminarGetDocTemporal', obj);
        this.service.comunicacionesService.hideLoader();
        if (this._snackBar.valError(eliminarGetDocTemporal)) { return; }
        this._snackBar.open('¡SE HA BORRADO EL DOCUMENTO EXITOSAMENTE!', 's');
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
      }
    })
  }

  async crearDocumento()
  {

    const dialogRef = this.dialog.open(DialogConfirmarComponent, {
      data: { title: 'Mensaje del Sistema', mensaje: '¿Desea crear el Documento?' },
    });

    dialogRef.afterClosed().subscribe(async result => {
      if (result === false) {
        return;
      } else {

        var estado = (this.productosTraslados.length > 0) ? 1 : 0;

        if (this.productosTraslados.length > 0) {
          this._snackBar.open(`¡Se debe dar ingreso a todos los productos trasladados y la cantidad ingresada para el producto ${this.productosTraslados[0].descripcion} tiene que coincidir con la cantidad devuelta!`, 's');
          return;
        }


        // if ($scope.datos_view.listado_productos === undefined || $scope.datos_view.listado_productos === null || $scope.datos_view.listado_productos.length <= 0) {
        //     estado = 0;
        // }

        var obj = {

          numero_documento: this.traslado['numero'],
          prefijo_documento: this.traslado['prefijo'],
          doc_tmp_id: this.doc_tmp_id,
          bodega_origen: this.farmacia,
          // bodega_destino: '',
          sw_estado: estado,
          // usuario_id: '',
        }
        this.service.comunicacionesService.showLoader();
        const crearDocumento = await this.service.post('crearDocumento', obj);
        this.service.comunicacionesService.hideLoader();
        if (this._snackBar.valError(crearDocumento)) { return; }

        var response_html = crearDocumento.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/' + response_html
        window.open(namePdf, '_blank');
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
      }
    })
  }

  /**
  * Obtiene el tipo de producto específico según su ID
  * @param {string} id - El identificador del tipo de producto a buscar
  * @returns {Object|null} - El objeto del tipo de producto encontrado o null si no existe
  */
  get_tipo_producto(id) {
    return this.tabla.tiposProducto.find((item) => item.id == id);
  }

  async ngOnInit(): Promise<void> {

    this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") ? this.data.doc_tmp_id : this.doc_tmp_id;
    await this.listarBodegas();
    if (this.esTemporal()) {
      this.farmacia = this.listaFarmacia[0];
      this.observacion= this.data.observacion;
      this.listaTraslados.push({
        prefijo:  this.data.prefijo_idc,
        numero: this.data.numero_factura,
        descripcion: this.data.prefijo_idc + ' - ' +this.data.numero_factura,
      })

      this.traslado = this.listaTraslados[0];
      this.listarProductosTraslados();
      this.listarProductosValidados();

    }
  }


  /********************** INICIA CODIGO TABLA **********************/
  inicializarTabla() {
    let width = 150;
    let columns: any = [
      { name: 'Codigo', prop: 'codigo_producto', porcent: 11 },
      { name: 'Descripcion', prop: 'descripcion', porcent: 40 },
      { name: 'Cantidad', prop: 'cantidad', porcent: 10 },
      { name: 'Lote', prop: 'lote', porcent: 10 },
      { name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento_formato', porcent: 11 },
      { name: 'Cantidad Ingresar', porcent: 10 },
      { name: 'Opcion', porcent: 8 },
    ];

    let columns_productos_validados: any = [
      { name: 'Codigo', prop: 'codigo_producto', porcent: 11 },
      { name: 'Descripcion', prop: 'descripcion', porcent: 40 },
      { name: 'Cantidad', prop: 'cantidad', porcent: 10 },
      { name: 'Lote', prop: 'lote', porcent: 10 },
      { name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento_formato', porcent: 11 },
      { name: 'Opcion', porcent: 8 },
    ];

    this.colums.cols = columns;
    this.colums.cols_Pvalidos = columns_productos_validados;
    // console.log('this.colums.cols', this.colums.cols);
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
      this.colums.cols = this.tabla.responseTabla(this.colums.cols, entries);
    }).observe(item);

  }

  subscribeOpenedMenu() {
    this.service.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      // console.log("cambió opened");
      this.tabla.resizeTable(600);
    })
  }

}
