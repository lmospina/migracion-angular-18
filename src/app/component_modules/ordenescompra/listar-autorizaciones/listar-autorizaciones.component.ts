import { Component, OnInit, Inject } from '@angular/core';
import { AutorizacionesComprasService } from '../../../services/ordenescompra/autorizaciones/autorizacionesCompras.service';
import  ComunicacionesService  from '../../../services/comunicaciones.service';
import { global } from '../../../helpers_g/global';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { Router } from "@angular/router";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import { DialogConfirmarComponent } from '../../../component_utilities/dialog-confirmar/dialog-confirmar.component';


@Component({
  selector: 'app-listar-autorizaciones',
  templateUrl: './listar-autorizaciones.component.html',
  styleUrls: ['./listar-autorizaciones.component.scss']
})
export class ListarAutorizacionesComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  opened_:  boolean
  tiposBusqueda:Array<any> = [
    { text: "Orden", value: 0, placeholder: "No. Orden" },
    { text: "Cliente", value: 1, placeholder: "Cliente" }
  ]
  filtroBusqueda:string = ''
  filtro:any = this.tiposBusqueda[0]
  columnas:any = {...this.tabla.columnas}
  empresa:any = JSON.parse(localStorage.getItem("data") || '{}')
  listaEmpresa: any = [{
    empresa_id: this.empresa.empresa_id,
    descripcion: this.empresa.empresa_nombre
  }]
  valueEmpresa: any = this.listaEmpresa[0]
  listadoAutorizaciones : any[] = [];
  loading: boolean = false

  constructor(
    private AutorizacionesComprasService:AutorizacionesComprasService,
    private comunicacionesService:ComunicacionesService,
    public _dialog: NgDialogAnimationService,
    private texto: Texto,
    public tabla: Tabla,
    public form: Form,
  ) { }

  //---------------------------------Funciones---------------------------------//

  async ngOnInit(): Promise<void> {
    await this.listarAutorizaciones();
    this.inicializarTabla();
    this.tabla.resizeTable(600);

    this.subscribeOpenedMenu();
  }

  async asignar(campo:string, $event){
    this[campo] = $event;
  }

  obtenerOpciones(opcion, obj){

  }

  autorizar(row){
    let obj = {
      row: row,
      tipo: 1
    }

    const dialogRef = this._dialog.open(autorizaciones,{
      data: obj,
      maxWidth: '55vw',
      width: '100%',
      animation: { to: 'top' },
      disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
        this.listarAutorizaciones()
    })
  }

  noAutorizar(row){
    let obj = {
      row: row,
      tipo: 0
    }

    const dialogRef = this._dialog.open(autorizaciones,{
      data: obj,
      maxWidth: '55vw',
      width: '100%',
      animation: { to: 'top' },
      disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
        this.listarAutorizaciones()
    })
  }

  async buscarAutorizaciones(event: any) {
    if (this.form.enterOrNoButton(event.which)) {
        await this.listarAutorizaciones();
        this.inicializarTabla();
        this.tabla.resizeTable(600);
    }
  }


  //-----------------------------------Tabla-----------------------------------//

  inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: '# Orden', prop: 'orden_pedido_id', width: 10},
        {name: 'F. Ingreso', prop: 'fecha_ingreso', width: 40},
        {name: 'Codigo Producto', prop: 'codigo_producto', width: 50},
        {name: 'Producto', prop: 'producto', width: 200},
        {name: 'Lote', prop: 'lote', width: 10},
        {name: 'F. Vencimiento', prop: 'fecha_vencimiento', width: 40},
        {name: 'Cantidad', prop: 'cantidad', width: 20},
        {name: 'Valor Compra', prop: 'valor_unitario_compra', width: 20},
        {name: 'Valor Factura', prop: 'valor_unitario_factura', width: 20},
        {name: 'Total', prop: 'total_costo', width: 30},
        {name: 'Localización', prop: 'local_prod', width: 20},
        {name: 'Usuario', prop: 'usuario_ingreso', width: 50},
        {name: 'Justificación', prop: 'justificacion_ingreso', width: 90},
        {name: 'Opciones', prop:'opcion', width: 10},
    ];
    this.columnas.cols = columns;
  }

  subscribeOpenedMenu(){
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.tabla.resizeTable(600);
    })
  }


  //---------------------------------Servicios---------------------------------//

  async listarAutorizaciones(){
    let obj = {
      terminoBusqueda: this.filtroBusqueda,
      empresa: this.valueEmpresa.empresa_id,
      filtro: this.filtro.value
    }
    this.loading = true;
    let result = await this.AutorizacionesComprasService.get('listarAutorizacionCompras', obj)
    this.listadoAutorizaciones = result.payload
    this.loading = false;
    this.inicializarTabla()
    this.tabla.resizeTable(200);
  }

}




@Component({
  selector: 'app-autorizaciones',
  templateUrl: './autorizaciones.component.html',
  styleUrls: ['./listar-autorizaciones.component.scss']
})


export class autorizaciones implements OnInit {

  //--------------------------Variables y Constructor--------------------------//
  observacion: String = ''
  local:any = JSON.parse(localStorage.getItem("data") || '{}')
  buttonDisabledAutorizar:boolean = false

  constructor(public dialogRef: MatDialogRef<ListarAutorizacionesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public _dialog: NgDialogAnimationService,
    private AutorizacionesComprasService:AutorizacionesComprasService,
    private comunicacionesService:ComunicacionesService,
    private texto: Texto,
    public tabla: Tabla,
    public form: Form,
    private _snackBar: SnackBarService,
  ) { }


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(): Promise<void> { }

  async asignar(campo:string, $event){
    this[campo] = $event;
  }

  //---------------------------------Servicios---------------------------------//

  async autorizar(){
    let observacion = "";
    let autorizador1 = "";
    let autorizador2 = "";
    let swAutorizado = "";
    let swNoAutoriza = null;
    // let modificar=false;

    if (this.observacion.trim().length < 7) {
      this._snackBar.open("Debe Digitar una Observación con Minimo 7 Caracteres" , "e")
      return
    }


    autorizador1 = this.local.usuario_id;
    autorizador2 = this.local.usuario_id;

    if (this.data.tipo === 0) {
      swNoAutoriza = '1';
      swAutorizado = '2';
      if (this.data.row.sw_no_autoriza == '0') {
        swNoAutoriza = '2';
      }
      observacion = "EL Autorizador NO Aprueba: " + this.observacion;
    }else {
      this.buttonDisabledAutorizar = true
      swAutorizado = '1';
      observacion = "EL Autorizador Aprueba: " + this.observacion;
      // let result = await this.ingresarBodegaMovimientoTmpOrden(this.data.row);
    }

    let result = await this.modificarAutorizacionCompras(this.data.row, autorizador1, swAutorizado, observacion, autorizador2, swNoAutoriza)
    if(this._snackBar.valError(result)) return [];
    if (!result.error) {
        this._snackBar.open('Proceso finalizo correctamente', 's')
        this.dialogRef.close()
    }

  }

  async ingresarBodegaMovimientoTmpOrden(modeloAutorizacionOrdenCompra){
    this.AutorizacionesComprasService.comunicacionesService.showLoader()
    let docTmpId = modeloAutorizacionOrdenCompra.doc_tmp_id;
    let codigoProducto = modeloAutorizacionOrdenCompra.codigo_producto;
    let cantidad = modeloAutorizacionOrdenCompra.cantidad;
    let porcentajeGravamen = modeloAutorizacionOrdenCompra.porcentaje_gravamen;
    let totalCosto = modeloAutorizacionOrdenCompra.total_costo;
    let fechaVencimiento = modeloAutorizacionOrdenCompra.fecha_vencimiento;
    let codigoLote = modeloAutorizacionOrdenCompra.lote;
    let numeroOrdenCompra = modeloAutorizacionOrdenCompra.orden_pedido_id;
    let itemIdCompras = modeloAutorizacionOrdenCompra.item_id;

    let obj = {
      usuarioIngreso : modeloAutorizacionOrdenCompra.usuario_ingreso,
      usuario_id : modeloAutorizacionOrdenCompra.usuario_id,
      docTmpId: docTmpId,
      codProducto: codigoProducto,
      cantidad: cantidad,
      porcentajeGravamen: porcentajeGravamen,
      totalCosto: totalCosto,
      fechaVencimiento: fechaVencimiento,
      lote: codigoLote,
      orden: numeroOrdenCompra,
      itemIdCompras:itemIdCompras,
      valorUnitario:0,
      totalCostoPed:0
    }
    let response = await this.AutorizacionesComprasService.post('ingresarBodegaMovimientoTmpOrden', obj)
    this.AutorizacionesComprasService.comunicacionesService.hideLoader()
    return response
  }

  async modificarAutorizacionCompras(modeloAutorizacionOrdenCompra, autorizador1, swAutorizado, observacion, autorizador2, swNoAutoriza){
    this.AutorizacionesComprasService.comunicacionesService.showLoader()
    let docTmpId = modeloAutorizacionOrdenCompra.doc_tmp_id;
    let codigoProducto = modeloAutorizacionOrdenCompra.codigo_producto;
    let cantidad = modeloAutorizacionOrdenCompra.cantidad;
    let porcentajeGravamen = modeloAutorizacionOrdenCompra.porcentaje_gravamen;
    let totalCosto = modeloAutorizacionOrdenCompra.total_costo;
    let fechaVencimiento = modeloAutorizacionOrdenCompra.fecha_vencimiento;
    let codigoLote = modeloAutorizacionOrdenCompra.lote;
    let numeroOrdenCompra = modeloAutorizacionOrdenCompra.orden_pedido_id;
    let itemIdCompras = modeloAutorizacionOrdenCompra.item_id;

    let obj = {
        codProducto: codigoProducto,
        orden: numeroOrdenCompra,
        lote: codigoLote,
        usuarioAutorizador: autorizador1,
        usuarioAutorizador2: autorizador2,
        swAutorizado: swAutorizado,
        swNoAutoriza: swNoAutoriza,
        observacion: observacion,

        usuarioIngreso : modeloAutorizacionOrdenCompra.usuario_ingreso,
        usuario_id : modeloAutorizacionOrdenCompra.usuario_id,
        docTmpId: docTmpId,
        cantidad: cantidad,
        porcentajeGravamen: porcentajeGravamen,
        totalCosto: totalCosto,
        fechaVencimiento: fechaVencimiento,
        itemIdCompras:itemIdCompras,
        valorUnitario:0,
        totalCostoPed:0
    }

    let response = await this.AutorizacionesComprasService.post('modificarAutorizacionCompras', obj)
    this.AutorizacionesComprasService.comunicacionesService.hideLoader()
    return response
  }

}
