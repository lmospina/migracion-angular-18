import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import Texto from 'src/app/helpers_g/texto';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { T001Service } from 'src/app/services/bodegas/T001/t001.service';
import { listarProductosT001 } from './listar-productos/listar-productos.component'
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
  selector: 'app-t001',
  templateUrl: './t001.component.html',
  styleUrls: ['./t001.component.scss']
})
export class T001Component implements OnInit, AfterViewInit {

  // -------------------------- Variables + Constructor -------------------------- \\

  config  = {ctrl: this}
  data: any
  doc_tmp_id: number = 0
  seleccionEmpresaCUBodega: any = JSON.parse(localStorage.getItem("data"))
  listaCentrosUtilidad: Array<any>
  valueCentroUtilidad: any
  listaBodegas: Array<any>
  valueBodegas: any
  valueObservacion: string = ''
  listaProductosSeleccionados: any
  page = {limit: this.tabla.limit-11, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
  paginaActual: any = 1
  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  columnas:any = {...this.tabla.columnas}
  loading: boolean = false
  opened_:  boolean
  tiposProducto: Array<any> = [
    {name: 'Todos',class: '_bg_primary', id: '0'},
    {name: 'Normales',class: '_bg_success', id: '1', cod: 'N'},
    {name: 'Alto Costo',class: '_bg_danger', id: '2', cod: 'A'},
    {name: 'Controlados',class: '_bg_info', id: '3', cod: 'C'},
    {name: 'Insumos',class: '_bg_warning', id: '4', cod: 'I'},
    {name: 'Neveras',class: '_bg_secondary', id: '5', cod: 'Ne'},
    {name: 'Nutricional',class: '_bg_info', id: '8', cod: 'Nu'},
    {name: 'Gerencia',class: '_bg_info', id: '9', cod: 'Ge'},
  ];
  fecha_reg: any;

  constructor(
    private router: Router,
    public tabla: Tabla,
    public texto: Texto,
    private _snackBar: SnackBarService,
    private  service: T001Service,
    public dialog: NgDialogAnimationService,
  ) {this.data = this.router.getCurrentNavigation().extras.state}


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(): Promise<void> {
    console.log("data --------------------- ", this.data);
    
    if (this.data?.doc_tmp_id > 0) {
      this.doc_tmp_id = this.data.doc_tmp_id
      this.valueObservacion = this.data.observacion
      this.fecha_reg = this.data.fecha_reg
      await this.listarProductosTemporal()
    }

    this.subscribeOpenedMenu()
    this.inicializarTabla();
    this.tabla.resizeTable(600);
    await this.obtenerCentrosUtilidadEmpresa()
    this.valueCentroUtilidad = this.listaCentrosUtilidad.find(item => item.centro_utilidad_id == this.seleccionEmpresaCUBodega.centro_utilidad_id)
    await this.obtenerBodegasEmpresaCentroUtilidad()
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
        this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
    }).observe(item);
  }

  async asignar(campo:string, $event){    
    this[campo] = $event
  }

  atras(){
    this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
  }
                                                                                                    
  agregarProductos(){

    let centroSeleccionado = ''
    let bodegaSeleccionada = ''

    if (this.data?.centro_utilidad_destino || this.data?.bodega_destino) {
      centroSeleccionado = this.data?.centro_utilidad_destino
      bodegaSeleccionada = this.data?.bodega_destino
    }else{
      centroSeleccionado = this.valueCentroUtilidad.centro_utilidad_id
      bodegaSeleccionada = this.valueBodegas.bodega_id
    }

    let obj= {
      centroUtilidadIdSeleccionada: centroSeleccionado,
      bodegaIdSeleccionada: bodegaSeleccionada,
      doc_tmp_id: this.doc_tmp_id,
      valueObservacion: this.valueObservacion,
      bodegasDocId: this.data.bodegas_doc_id,
      listaProductosSeleccionados: this.listaProductosSeleccionados
    }

    if (this.valueBodegas != undefined || this.data?.bodega_destino) {      
      const dialogRef = this.dialog.open(listarProductosT001,{
        data: obj,
        maxWidth: '95vw',
        maxHeight: '95vh',
        width: '100%',
        height: '100%',
        animation: { to: 'top' },
        disableClose: true,
      })
  
      dialogRef.afterClosed().subscribe(async result => {
        if (result.doc_tmp_id > 0) {
          if (!this.data.observacion) {
            this.data['observacion'] = this.valueObservacion
          }
          this.doc_tmp_id = result.doc_tmp_id
          await this.listarProductosTemporal()
          if (result?.fecha_reg) {
            this.fecha_reg = result.fecha_reg
          }
        }
      })
    }else{
      this._snackBar.open('Se debe seleccionar la bodega para poder agregar los productos','e')
    }
  }

  obtenerTipoProdcucto(id){
    return this.tiposProducto.find((item) => item.id == id);
  }

  esTemporal() {
    return (this.doc_tmp_id != null && this.doc_tmp_id != 0 && this.doc_tmp_id != undefined) ? true : false;
  }

  // obtenerFechaRegistro(){
  //   if (this.data['fecha_reg']) {
  //     console.log("if ----------------------------- ");
  //     return this.data?.fecha_reg
  //   }else if (this.fecha_reg){
  //     console.log("else ----------------------------- ");
  //     return this.fecha_reg
  //   }
  //   // this.data?.fecha_reg || this.fecha_reg
  // }

  async actualizarProducto(row){

    if (row.cantidad > row.existencia) {
      this._snackBar.open('La cantidad no puede ser mayor a las existencias ('+row.existencia+')', 'e')
      return
    }

    let obj = {
      producto: row
    }
    await this.actualizarProductoTemporal(obj)
    await this.listarProductosTemporal()
  }

  async eliminarProducto(row){
    const dialogRef = await this.dialog.open(DialogConfirmarComponent, { data: {title: '¿Confirmar?', mensaje: '¿Desea eliminar el producto ('+row.codigo_producto+')'  } });
    dialogRef.afterClosed().subscribe(async result => {
      if(result == true){
        let obj = {
          itemId: row.item_id
        }    
        await this.eliminarProductoTemporal(obj)
        await this.listarProductosTemporal()
      }
    })
  }

  async eliminarTemporal(){
    const dialogRef = await this.dialog.open(DialogConfirmarComponent, { data: {title: '¿Confirmar?', mensaje: '¿Desea eliminar el documento temporal?'} });
    dialogRef.afterClosed().subscribe(async result => {
      if(result == true){
        let obj = {
          docTempId: this.doc_tmp_id,
          fecha_reg: this.fecha_reg
        }
        let result = await this.eliminarDocumentoTemporal(obj)
    
        if (!result.error) {
          this.doc_tmp_id = 0
          this.listaProductosSeleccionados = undefined
          await this.obtenerCentrosUtilidadEmpresa()
          this.valueCentroUtilidad = this.listaCentrosUtilidad.find(item => item.centro_utilidad_id == this.seleccionEmpresaCUBodega.centro_utilidad_id)
          await this.obtenerBodegasEmpresaCentroUtilidad()
        }
      }
    })
  }

  async generarDocumento(){

    let centroSeleccionado = '';
    let bodegaSeleccionada = '';

    if (this.data?.centro_utilidad_destino || this.data?.bodega_destino) {
      centroSeleccionado = this.data?.centro_utilidad_destino
      bodegaSeleccionada = this.data?.bodega_destino
    }else{
      centroSeleccionado = this.valueCentroUtilidad.centro_utilidad_id
      bodegaSeleccionada = this.valueBodegas.bodega_id
    }

    let obj = {
      docTempId: this.doc_tmp_id,
      prefijoDoc: this.data.prefijo,
      centroSeleccionado: centroSeleccionado,
      bodegaSeleccionada: bodegaSeleccionada,
    }

    let documentoCreado = await this.crearDocumento(obj)

    var tipoEngreso = {
      concepto_egreso_id: '',
      descripcion: ''
    }

    await this.generarPDfDocumentoBodega({
      empresa_id: documentoCreado.payload.empresaId,
      numero: documentoCreado.payload.numeracionDocumento,
      tipo_doc_bodega_id: 'T001',
      nombreUsuario: documentoCreado.payload.nombreUsuario,
      tipoEngreso: JSON.stringify(tipoEngreso),
      prefijo: this.data.prefijo
    })

    // empresa_id: documentoCrew| ado.payload.empresaId,
    // prefijo: documentoCreado.payload.prefijoDocumento,
    // numero: documentoCreado.payload.numeracionDocumento,
    // tipo_doc_bodega_id: 'E003',
    // nombreUsuario: documentoCreado.payload.nombreUsuario,
    // tipo_id_tercero: '',
    // tercero_id: '',
    // tipoEngreso: JSON.stringify(tipoEngreso),
    // numero_doc_cliente: '',
    // prefijo_doc_cliente: '',

    this.atras()
  }

  //-----------------------------------Tabla-----------------------------------//


  subscribeOpenedMenu(){
    this.service.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.tabla.resizeTable(600);
    })
  }

  inicializarTabla() {
    let columns: any = [
      { name: 'Codigo', prop: 'codigo_producto', porcent: 4, initialIndex: 0 },
      { name: 'Descripcion', prop: 'descripcion', porcent: 38, initialIndex: 1 },
      { name: 'Lote', prop: 'lote', porcent: 5, initialIndex: 2 },
      { name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', porcent: 3.5, initialIndex: 3 },
      { name: 'Cantidad', prop: 'cantidad', porcent: 3, initialIndex: 4 },
      { name: 'Iva%', prop: 'porc_iva', porcent: 0.2, initialIndex: 5 },
      { name: 'Costo', prop: 'total_costo', porcent: 0.2, initialIndex: 6 },
      { name: 'Opciones', porcent: 0.2, initialIndex: 6 },
    ];
    this.columnas.cols = columns;
  }

  //---------------------------------Servicios---------------------------------//

  async obtenerCentrosUtilidadEmpresa(){
    this.service.comunicacionesService.showLoader()
    let result = await this.service.get('obtenerCentrosUtilidadEmpresa', {})
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    return this.listaCentrosUtilidad = result.payload
  }

  async obtenerBodegasEmpresaCentroUtilidad(){
    this.service.comunicacionesService.showLoader()
    let result = await this.service.get('obtenerBodegasEmpresaCentroUtilidad', {})
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    let filteredArray = result.payload.filter(item => item.bodega_id != this.seleccionEmpresaCUBodega.bodega_id);
    return this.listaBodegas = filteredArray
  }

  async listarProductosTemporal(){
    this.service.comunicacionesService.showLoader()
    let obj = {
      page: this.paginaActual,
      pageSize: this.page.limit,
      bodegaIdSeleccionada: this.data.bodegaIdSeleccionada,
      docTempId: this.doc_tmp_id
    }
    let result = await this.service.get('listarProductosTemporal', obj)
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    result.payload.forEach(element => {
      element.cantida_ingresada = 0
    });
    return this.listaProductosSeleccionados = result.payload
  }

  async actualizarProductoTemporal(obj){
    this.service.comunicacionesService.showLoader()
    let result = await this.service.post('actualizarProductoTemporal', obj)
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    this._snackBar.open('Se actualizo el producto correctamente')
    return 
  }
  
  async eliminarProductoTemporal(obj){
    this.service.comunicacionesService.showLoader()
    let result = await this.service.post('eliminarProductoTemporal', obj)
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    this._snackBar.open('Se elimino el producto correctamente')
    return 
  }
  
  async eliminarDocumentoTemporal(obj){
    this.service.comunicacionesService.showLoader()
    let result = await this.service.post('eliminarDocumentoTemporal', obj)
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return {error: true}
    this._snackBar.open('Se elimino el documento temporal')
    return result
  }

  async crearDocumento(obj){
    this.service.comunicacionesService.showLoader()
    let result = await this.service.post('crearDocumento', obj)
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    this._snackBar.open('Se creo el documento correctamente')
    return result
  }

  async generarPDfDocumentoBodega(obj){
    this.service.comunicacionesService.showLoader()
    let pdf = await this.service.post('generarPDfDocumentoBodega', obj, 'bodegas')
    this.service.comunicacionesService.hideLoader()
    if(this._snackBar.valError(pdf)) return []
    // this._snackBar.open('Se creo el documento correctamente')
    var response_html = pdf.payload.namePdf.replace('.pdf', '.html')
    let namePdf = '../../../../assets/documents_generated/generals/' + response_html
    window.open(namePdf, '_blank')
  }

}
