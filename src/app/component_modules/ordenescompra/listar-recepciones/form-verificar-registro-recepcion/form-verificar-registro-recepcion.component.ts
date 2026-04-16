import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';
import { ListarRecepcionesComponent } from '../listar-recepciones.component';
import { OrdenesCompraService } from '../../../../services/ordenescompra/ordenesCompra.service';
import Texto from '../../../../helpers_g/texto';
import Tabla from '../../../../helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { format, parse } from 'date-fns';
import ComunicacionesService from 'src/app/services/comunicaciones.service';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import Form from 'src/app/helpers_g/form';

@Component({
  selector: 'app-form-verificar-registro-recepcion',
  templateUrl: './form-verificar-registro-recepcion.component.html',
  styleUrls: ['./form-verificar-registro-recepcion.component.scss']
})

export class FormVerificarRegistroRecepcionComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  config = {ctrl: this}
  listaTransportadoras: any = []
  listaProveedores: any = []
  listaNovedades: any = []
  listaProductosR: any = []
  loading: boolean = false
  recepcionId: number = 0
  transportadora: any
  numGuia: any
  cajas: any
  neveras: any
  temperatura: any
  contiene: boolean = false //False -Medicamento  //\\ True -Dispositivo
  proveedor: any
  numOrdenC: any
  numFactura: any
  novedad: any
  fechaIngreso: any
  horaIngreso: any
  observacion: any
  opened_:  boolean
  columnas: any = {...this.tabla.columnas}
  cantidadPendiente: any = 0
  validaCantRecibida: boolean = true
  disabledItems: boolean = false

  constructor(
    public dialogRef: MatDialogRef<ListarRecepcionesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private comunicacionesService:ComunicacionesService,
    private ocService:OrdenesCompraService,
    private _snackBar: SnackBarService,
    public dialog: MatDialog,
    public texto: Texto,
    public tabla: Tabla,
    public form: Form,
  ){
      this.recepcionId = (data.id) ? data.id : 0
      this.numGuia = (data.numero_guia) ? data.numero_guia : ''
      this.cajas = (data.cantidad_cajas) ? data.cantidad_cajas : 0
      this.neveras = (data.cantidad_neveras) ? data.cantidad_neveras : 0
      this.temperatura = (data.temperatura_neveras) ? data.temperatura_neveras : ''
      this.contiene = (data.contiene_medicamentos == '1') ? false : true
      this.numOrdenC = (data.numero_orden) ? data.numero_orden : ''
      this.numFactura = (data.numero_factura) ? data.numero_factura : ''
      this.observacion = (data.observacion) ? data.observacion : ''
      if (data.fecha_recepcion) {
        const fechaFormat = format(parse(data.fecha_recepcion, 'dd-MM-yyyy', new Date()), 'yyyy-M-d')
        this.fechaIngreso = fechaFormat
      }else{
        this.fechaIngreso = ''
      }
      if (data.hora_recepcion) {
        const horaFormat = format(parse(data.hora_recepcion, 'HH:mm:ss', new Date()), 'h:mm a')
        this.horaIngreso = horaFormat
      }else{
        this.horaIngreso = ''
      }
    }


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(){
    this.subscribeOpenedMenu()
    this.inicializarTabla();
    this.tabla.resizeTable(300);
    await this.listarTransportadoras('')
    await this.listarNovedades()

    console.log("this.data ---------------------- ", this.data);

    if (this.data.estado) {
      if (this.data.estado == '2') {
        this.disabledItems = true
      }else{
        this.disabledItems = false
      }
    }

    if (this.data.inv_transportador_id){
      this.transportadora = this.listaTransportadoras.find(item => item.id == this.data.inv_transportador_id)
    }

    if (this.data.nombre_proveedor){
      await this.listarProveedores(this.data.nombre_proveedor)
      this.proveedor = this.listaProveedores[0]
    }

    if (this.data.codigo_novedad) {
      this.novedad = this.listaNovedades.find(item => item.codigo == this.data.codigo_novedad)
    }

    await this.listarProductosRecepcionMercancia()
    this.inicializarTabla();
    this.tabla.resizeTable(300);
  }

  onChangeContiene(){
    this.contiene = this.contiene;
  }

  async asignarTabla(tabla, campo, index, $event){
    this[tabla][index][campo] = $event
  }

  async actualizarProducto(row){
    if (row.cantidad_recibida != undefined) {
      if (parseInt(row.cantidad_recibida) > parseInt(row.cantidad_pendiente)) {
        this._snackBar.open('No puede ser mayor a la cantidad pendiente', 'e')
        return
      }else{
        // var cantidadPendiente = parseInt(row.cantidad_solicitada) - parseInt(row.cantidad_recibida)
        var cantidadPendiente

        if (parseInt(row.cantidad_pendiente) <= 0) {
          cantidadPendiente = parseInt(row.cantidad_solicitada) - parseInt(row.cantidad_recibida);
        } else {
          cantidadPendiente = parseInt(row.cantidad_pendiente) - parseInt(row.cantidad_recibida);
        }

        row.cantidad_pendiente = cantidadPendiente < 0 ? 0 : cantidadPendiente
        let obj = {
          recepcion_mercancia: this.recepcionId,
          producto_mercancia: row
        }
        await this.modificarProductosRecepcionMercancia(obj)
      }
    }else{
      this._snackBar.open('Validar los parametros enviados', 'e')
      return
    }
  }


  validaCantidadRecibida(): boolean {
    const suma = this.listaProductosR.reduce((total, objeto) => {
      const cantidad = parseInt(objeto.cantidad_recibida) || 0; // Si es NaN o vacío, se considera como 0
      return total + cantidad;
    }, 0);

    if (suma === 0 || this.disabledItems) {
      return true
    }else{
      return false
    }
  }

  finalizarRecepcion(){
    let totalPendiente = 0

    this.listaProductosR.forEach(element => {
      totalPendiente += parseInt(element.cantidad_pendiente)
    })

    const dialogRef = this.dialog.open(DialogConfirmarComponent, {
      data: {title: 'Mensaje del Sistema', mensaje: '¿ Desea Finalizar la recepcion No. '+ this.recepcionId + ' ?'},
    });

    dialogRef.afterClosed().subscribe(async result => {
      if(result == true){
        this.finalizarRecepcionMercancia(totalPendiente)
        this.dialogRef.close()
      }
    })
  }

  //-----------------------------------Tabla-----------------------------------//

  subscribeOpenedMenu(){
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.tabla.resizeTable(600);
    })
  }

  inicializarTabla() {
    let width = 150;
    let columns:any = [
      {name: 'Codigo Producto', prop: 'codigo_producto', width: 1},
      {name: 'Descripcion', prop: 'descripcion_producto', width: 400},
      {name: 'Cnt.', prop: 'cantidad_solicitada', width: 1},
      {name: 'Pendiente', prop: 'cantidad_pendiente', width: 1},
      {name: 'Rec.', width: 1},
      {name: 'Novedad', width: 200},
      {name: 'Opciones', width: 1},
    ];
    this.columnas.cols = columns;
  }


  //---------------------------------Servicios---------------------------------//

  async listarTransportadoras(obj){
    let result = await this.ocService.get('listarTransportadoras', {obj})
    if(this._snackBar.valError(result)) return []
    return this.listaTransportadoras = result.payload
  }

  async listarProveedores(terminoBusqueda){
    let result = await this.ocService.get('listar', {terminoBusqueda})
    if(this._snackBar.valError(result)) return []
    return this.listaProveedores = result.payload
  }

  async listarNovedades(){
    let result = await this.ocService.get('listarNovedades', {})
    if(this._snackBar.valError(result)) return []
    if (result.payload.length > 0) {
      result.payload.forEach(element => {
        element.descripcionOld = element.descripcion
        element.descripcion = element.id+'-'+element.descripcion
      })
    }
    return this.listaNovedades = result.payload
  }

  async listarProductosRecepcionMercancia(){
    this.loading = true
    let obj = {
      recepcion_id: this.recepcionId,
      numero_orden: this.numOrdenC
    }
    let result = await this.ocService.get('listarProductosRecepcionMercancia', obj)
    this.loading = false
    if(this._snackBar.valError(result)) return []
    if (result.payload.length > 0) {
      result.payload.forEach(element => {
        element.novedad = undefined
        if (element.codigo_novedad != null) {
          element.novedad = this.listaNovedades.find(item => item.codigo == element.codigo_novedad)
        }
      })
    }
    return this.listaProductosR = result.payload
  }

  async modificarProductosRecepcionMercancia(obj){
    let result = await this.ocService.post('modificarProductosRecepcionMercancia', obj)
    if(this._snackBar.valError(result)) return []
    this._snackBar.open('Producto modificado correctamente')
  }

  async finalizarRecepcionMercancia(totalP){
    this.comunicacionesService.showLoader()
    let obj = {
      recepcion_id: this.recepcionId,
      numero_orden: this.numOrdenC,
      totalPendiente: totalP
    }
    let result = await this.ocService.post('finalizarRecepcionMercancia', obj)
    this.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    this._snackBar.open('Recepcion finalizada correctamente')
  }



  async actualizarCamposCabecera (event){

    if (this.form.enterOrNoButton(event.which)) {

      this.comunicacionesService.showLoader()
    let obj = {
      recepcion_id: this.recepcionId,
      temperatura: this.temperatura
    }

    let result = await this.ocService.post('updateRecepcion', obj)
    this.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return []
    this._snackBar.open('Temperatura actualizada correctamente')

    }

  }


}
