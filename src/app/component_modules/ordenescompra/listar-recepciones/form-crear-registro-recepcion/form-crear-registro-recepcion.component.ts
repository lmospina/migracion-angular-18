import { Component, OnInit, Inject} from '@angular/core'
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import { ListarRecepcionesComponent} from '../listar-recepciones.component'
import {FormBuilder, FormControl, FormGroup, FormArray, Validators} from '@angular/forms'
import { OrdenesCompraService } from '../../../../services/ordenescompra/ordenesCompra.service'
import { DftAlertMessageOneBtnComponent} from '../../../../component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component'
import Texto from 'src/app/helpers_g/texto'
import ComunicacionesService from 'src/app/services/comunicaciones.service'
import { format, parse } from 'date-fns'


@Component({
  selector: 'app-form-crear-registro-recepcion',
  templateUrl: './form-crear-registro-recepcion.component.html',
  styleUrls: ['./form-crear-registro-recepcion.component.scss']
})
export class FormCrearRegistroRecepcionComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  config = {ctrl: this}
  formularios: FormGroup[] = []
  listaTransportadoras: any = []
  listaProveedores: any = []
  listaNovedades: any = []
  checkSalidas: boolean = false
  idRecepcion: any
  validaAgregarForm: boolean = false


  constructor(
    public dialogRef: MatDialogRef<ListarRecepcionesComponent>,
    public dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private comunicacionesService:ComunicacionesService,
    private ocService:OrdenesCompraService,
    private formBuilder: FormBuilder,
    private _snackBar: SnackBarService,
    public texto: Texto,
  ) {}


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(){
    this.agregarFormulario()
    this.listarTransportadoras('')
    this.listarProveedores('')
    this.listarNovedades()
  }

  async asignarForm(campo:string, $event, index){
    // this.formularios[index].value[campo] = $event
    this.formularios[index].get(campo).setValue($event)
    if (campo == 'checkSalidas') {
      this[campo] = $event.srcElement.checked
    }else if(campo == 'fechaIngreso'){
      this.formularios[index].get(campo).setValue($event)
      this[campo] = $event
    }else if(campo == 'horaIngreso'){
      this.formularios[index].get(campo).setValue($event)
    }else if(campo == 'proveedor'){
      await this.listarOrdenesCompraProveedor('', index)
    }
  }

  async asignar(campo:string, $event,){
    this[campo] = $event.srcElement.checked
  }

  agregarFormulario(): void {
    const formulario = this.formBuilder.group({
      // Aquí puedes definir los campos de tu formulario
      transportadora: [null],
      numGuia: [null],
      fechaIngreso: [null],
      horaIngreso: [null],
      proveedor: [null],
      numOrden: [null],
      numFactura: [null],
      checkFactura: [false],
      cajas: [null],
      neveras: [null],
      temperatura: [null],
      contiene: [false], //False -Medicamento  //\\ True -Dispositivo
      novedad: [null],
      observacion: [null],
      ordenesCompraArray: []
    })
    this.formularios.push(formulario)
    this.validaAgregarForm = true
    this.idRecepcion = undefined
  }

  eliminarFormulario(): void {
    let index = this.formularios.length-1
    this.formularios.splice(index, 1)
    this.validaAgregarForm = false
    this.idRecepcion = ''
  }

  onChangeDomicilio(index){
    this.formularios[index].value.contiene = this.formularios[index].value.contiene
    console.log("Medicamento/Dispositivo >>>>> ", this.formularios[index])
  }

  clonarFormulario(formularioOriginal: FormGroup): FormGroup {
    // Clonar los valores del formulario original
    const valoresClonados = formularioOriginal.value
    // Crear un nuevo FormGroup con los valores clonados
    const nuevoFormulario = this.formBuilder.group({
      // Aquí debes definir los campos de tu formulario y asignarles los valores clonados
      transportadora: [valoresClonados.transportadora],
      numGuia: [null],
      // fechaIngreso: [valoresClonados.fechaIngreso],
      fechaIngreso: [valoresClonados.fechaIngreso],
      horaIngreso: [valoresClonados.horaIngreso],
      proveedor: [null],
      numOrden: [null],
      numFactura: [valoresClonados.numFactura],
      checkFactura: [valoresClonados.checkFactura],
      cajas: [valoresClonados.cajas],
      neveras: [valoresClonados.neveras],
      temperatura: [valoresClonados.temperatura],
      contiene: [valoresClonados.contiene], //False -Medicamento  //\\ True -Dispositivo
      novedad: [valoresClonados.novedad],
      observacion: [valoresClonados.observacion],
      opciones: [valoresClonados.opciones],
      ordenesCompraArray: []
      // Añade más campos según sea necesario
    })
    return nuevoFormulario
  }

  async agregarFormularioClonado(index: number): Promise<void> {
    // Obtener el formulario original por su índice
    const formularioOriginal = this.formularios[index]
    // Guarda el formulario a clonar
    let result = await this.guardarFormulario(index)

    if (result) {
      return
    }else{
      // Clonar el formulario original
      const nuevoFormulario = this.clonarFormulario(formularioOriginal)
      // Agregar el nuevo formulario al arreglo de formularios
      this.formularios.push(nuevoFormulario)
      this.validaAgregarForm = true
      this.idRecepcion = undefined
    }
  }

  async guardarFormulario(index: number): Promise<boolean>{
    if (!this.formularios[index].get('transportadora').value) {
      this._snackBar.open('Se debe seleccionar una transportadora','e')
      return true
    }else if(!this.formularios[index].get('numGuia').value) {
      this._snackBar.open('Se debe digitar el numero de guia','e')
      return true
    }else if(!this.formularios[index].get('fechaIngreso').value) {
      this._snackBar.open('Se debe seleccionar la fecha de ingreso','e')
      return true
    }else if(!this.formularios[index].get('horaIngreso').value) {
      this._snackBar.open('Se debe seleccionar la hora de ingreso','e')
      return true
    }else if(!this.formularios[index].get('proveedor').value) {
      this._snackBar.open('Se debe seleccionar un proveedor','e')
      return true
    }else if(!this.formularios[index].get('numOrden').value) {
      this._snackBar.open('Se debe seleccionar una orden o diligenciar el numero de orden','e')
      return true
    }else if(!this.formularios[index].get('observacion').value) {
      this._snackBar.open('Se debe agregar una observacion','e')
      return true
    }else if(!this.formularios[index].get('numFactura').value) {
      this._snackBar.open('Se debe digitar el numero de factura','e')
      return true
    }else if(!this.formularios[index].get('cajas').value && !this.formularios[index].get('neveras').value) {
      this._snackBar.open('Por favor, diligencie al menos uno de los campos "cajas" o "neveras','e')
      return true
    }else{
      let result = await this.insertarRecepcionMercancia(index)
      if (result?.length > 0) {
        this.formularios[index].disable()
        this.validaAgregarForm = false
      }else{
        return
      }
    }
  }

  validaDuplicarFormulario(index: number): boolean{
    if (!this.formularios[index].get('transportadora').value) {
      return true
    }else if(!this.formularios[index].get('numGuia').value) {
      return true
    }else if(!this.formularios[index].get('fechaIngreso').value) {
      return true
    }else if(!this.formularios[index].get('horaIngreso').value) {
      return true
    }else if(!this.formularios[index].get('proveedor').value) {
      return true
    }else if(!this.formularios[index].get('numOrden').value) {
      return true
    }else if(!this.formularios[index].get('observacion').value) {
      return true
    }else if(!this.formularios[index].get('numFactura').value) {
      return true
    }else if(!this.formularios[index].get('cajas').value && !this.formularios[index].get('neveras').value) {
      return true
    }else{
      return false
    }
  }

  //-----------------------------------Tabla-----------------------------------//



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
        element.descripcion = element.id+'-'+element.descripcion
      })
    }
    return this.listaNovedades = result.payload
  }

  async listarOrdenesCompraProveedor(terminoBusqueda, index){
    let proveedorId
    proveedorId = this.formularios[this.formularios.length-1].value.proveedor.codigo_proveedor_id
    let obj = { terminoBusqueda: terminoBusqueda, proveedorId: proveedorId }
    let result = await this.ocService.get('listarOrdenesCompraProveedor', obj)
    if(this._snackBar.valError(result)) return []
    // return this.listaOrdenCProveedor = result.payload
    return this.formularios[index].get('ordenesCompraArray').setValue(result.payload)
  }

  async insertarRecepcionMercancia(index){
    this.comunicacionesService.showLoader()
    let ordenCompra
    if (this.checkSalidas) {
      ordenCompra = {
        numero_orden: this.formularios[index].get('numOrden').value,
        estado: 1,
        observacion: "Orden de compra (Otras salidas)",
        fecha_registro: "24-04-2017",
        observacion_contrato: "",
        fechaIngreso: "",
        productos: [],
        productoSeleccionado: "",
        localizacion: "",
        nombreBodega: "",
        recepcionId: null,
        totalNovedades: 0,
        totalArchivos: 0,
        alertaIngreso: false,
        estadoIngreso: 0
      }
    }else{
      ordenCompra = this.formularios[index].get('numOrden').value
    }

    const hora24 = format(parse(this.formularios[index].get('horaIngreso').value, 'h:mm a', new Date()), 'HH:mm:ss')
    let obj = {
      transportadora: this.formularios[index].get('transportadora').value,
      numero_guia: this.formularios[index].get('numGuia').value,
      fecha_ingreso: this.formularios[index].get('fechaIngreso').value,
      hora_ingreso: hora24,
      proveedor: this.formularios[index].get('proveedor').value,
      orden_compra: ordenCompra,
      seleccionarOtros: this.checkSalidas,
      numero_factura: this.formularios[index].get('checkFactura').value ? 'F-'+this.formularios[index].get('numFactura').value : this.formularios[index].get('numFactura').value,
      cantidad_cajas: this.formularios[index].get('cajas').value != null ? this.formularios[index].get('cajas').value : 0,
      cantidad_neveras: this.formularios[index].get('neveras').value != null ? this.formularios[index].get('neveras').value : 0,
      temperatura_neveras: this.formularios[index].get('temperatura').value != null ? this.formularios[index].get('temperatura').value : '',
      contiene_medicamentos: this.formularios[index].get('contiene').value == true? false : true,
      contiene_dispositivos: !this.formularios[index].get('contiene').value == false? true : false ,
      novedad: this.formularios[index].get('novedad').value,
      observacion: this.formularios[index].get('observacion').value != null ? this.formularios[index].get('observacion').value : '',
      fecha_registro: ''
    }
    let result = await this.ocService.post('insertarRecepcionMercancia', obj)
    this.comunicacionesService.hideLoader()
    if(this._snackBar.valError(result)) return {}
    if (result.error == false) {
      this._snackBar.open('Recepcion mercancia insertada correctamente','s')
    }
    this.idRecepcion = result.payload
    return this.idRecepcion
  }
}
