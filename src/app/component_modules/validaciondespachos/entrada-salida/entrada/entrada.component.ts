import { Component, NgModule, OnInit } from '@angular/core'
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms'
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import Form from '../../../../helpers_g/form';
import Tabla from '../../../../helpers_g/tabla';
import  ComunicacionesService  from '../../../../services/comunicaciones.service';
import { MainToolbarComponent } from 'src/app/component_utilities/main-toolbar/main-toolbar.component'

// @NgModule({
//   providers: [MainToolbarComponent],
//   // ...
// })
@Component({
  selector: 'app-entrada',
  templateUrl: './entrada.component.html',
  styleUrls: ['./entrada.component.scss']
})
export class EntradaComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  formulario: FormGroup
  config  = {ctrl: this}
  listaTransportadoras: any = []
  valueTransportadoras: any
  listaPrefijos: any = []
  valuePrefijos: any
  listaClientes: any = []
  valueClientes: any
  listaOperarios: any = []
  valueOperarios: any
  listaRegistroEntrada: any []
  modoEdicion: boolean = false
  paginaActual: number = 1;
  page = {
      limit: 17,
      count: 34,
      offset: 0,
      pageSize: 10
  };
  filtroBusqueda:string
  columnas:any = {...this.tabla.columnas}
  opened_:  boolean
  loading: boolean = false
  modificarDatos: any
  registroEntradaId: any

  constructor(private formBuilder: FormBuilder,
    private comunicacionesService:ComunicacionesService,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
    public form: Form,
    public tabla: Tabla,
    private MainToolbarComponent: MainToolbarComponent
  ) { }


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(): Promise<void> {
    this.MainToolbarComponent.toggleMenu()
    // await this.listarOperarios()
    // await this.listarPrefijos()
    this.inicializarFormulario()
    this.subscribeOpenedMenu()
    this.inicializarTabla();
    this.tabla.resizeTable(600);
  }

  // toggleMenu(){
  //   this.comunicacionesService.toggleMenu(!(this.opened_))
  // }

  inicializarFormulario() {
    this.formulario = new FormGroup({
      numGuia: new FormControl({value: '', disabled: false}, Validators.required),
      numDocFac: new FormControl({value: '', disabled: false}),
      caja: new FormControl({value: null, disabled: false}, Validators.required),
      nevera: new FormControl({value: null, disabled: false}, Validators.required),
      bolsa: new FormControl({value: null, disabled: false}, Validators.required),
      observacion: new FormControl({value: '', disabled: false}),
    })

    this.formulario.setValidators(this.alMenosUnCampoLleno)
  }

  alMenosUnCampoLleno(control: AbstractControl): ValidationErrors | null {
    const caja = control.get('caja').value
    const nevera = control.get('nevera').value
    const bolsa = control.get('bolsa').value
    const numGuia = control.get('numGuia').value
  
    if (!caja && !nevera && !bolsa ) {
      return { alMenosUno: true }
    }else if (!numGuia){
      return { alMenosUno: true }
    }  
    return { alMenosUno: false }
  }

  async asignar(campo:string, $event){
    this[campo] = $event
  }

  async enviarFormulario() {
    if (!this.formulario.errors.alMenosUno) {
      this.actualizarValidators('quitar')
      let obj = {        
        prefijo : this.valuePrefijos?.prefijo,
        numero : this.formulario.get('numDocFac').value,
        numeroGuia : this.formulario.get('numGuia').value,
        tipoEmpaque : {
          cantidadCaja: this.formulario.get('caja').value != null ? parseInt(this.formulario.get('caja').value) : this.formulario.get('caja').value,
          cantidadNevera: this.formulario.get('nevera').value != null ? parseInt(this.formulario.get('nevera').value) : this.formulario.get('nevera').value,
          cantidadBolsa: this.formulario.get('bolsa').value != null ? parseInt(this.formulario.get('bolsa').value) : this.formulario.get('bolsa').value
        },
        tipoIdtercero : this.valueClientes?.tipo_id_tercero,
        terceroId : this.valueClientes?.tercero_id,
        transportadoraId : this.valueTransportadoras?.transportadora_id,
        observacion : this.formulario.get('observacion').value,
        operario_id : this.valueOperarios?.operario_id
      }

      await this.registroEntrada(obj)
    } else {
      const caja = this.formulario.get('caja').value
      const nevera = this.formulario.get('nevera').value
      const bolsa = this.formulario.get('bolsa').value
      const numGuia = this.formulario.get('numGuia').value
    
      if (!caja && !nevera && !bolsa) {
        this.actualizarValidators('colocar1')
        this._snackBar.open('Debe digitar la Cantidad de empaque', 'e')
        this.formulario.controls['caja'].setValue(null)
        this.formulario.controls['nevera'].setValue(null)
        this.formulario.controls['bolsa'].setValue(null)
        return 
      }else if (!numGuia){
        this.actualizarValidators('colocar2')
        this._snackBar.open('Debe digitar numero de Factura o numero de Guia', 'e')
        this.formulario.controls['numGuia'].setValue(null)
        return
      }else if (!caja && !nevera && !bolsa && !numGuia){
        this.actualizarValidators('todos')
        this._snackBar.open('Diligenciar los campos obligatorios', 'e')
        return
      }
    }
  }

  async actualizarEntrada(){
    if (!this.formulario.errors.alMenosUno) {
      this.actualizarValidators('quitar')
      let obj = {
        registro_entrada_bodega_id: this.registroEntradaId,
        prefijo : this.valuePrefijos?.prefijo,
        numero : this.formulario.get('numDocFac').value,
        numeroGuia : this.formulario.get('numGuia').value,
        tipoEmpaque : {
          cantidadCaja: this.formulario.get('caja').value != null ? parseInt(this.formulario.get('caja').value) : this.formulario.get('caja').value,
          cantidadNevera: this.formulario.get('nevera').value != null ? parseInt(this.formulario.get('nevera').value) : this.formulario.get('nevera').value,
          cantidadBolsa: this.formulario.get('bolsa').value != null ? parseInt(this.formulario.get('bolsa').value) : this.formulario.get('bolsa').value
        },
        tipoIdtercero : this.valueClientes?.tipo_id_tercero,
        terceroId : this.valueClientes?.tercero_id,
        transportadoraId : this.valueTransportadoras?.transportadora_id,
        observacion : this.formulario.get('observacion').value,
        operario_id : this.valueOperarios?.operario_id
      }

      await this.modificarEntrada(obj)
    } else {
      const caja = this.formulario.get('caja').value
      const nevera = this.formulario.get('nevera').value
      const bolsa = this.formulario.get('bolsa').value
      const numGuia = this.formulario.get('numGuia').value
    
      if (!caja && !nevera && !bolsa) {
        this.actualizarValidators('colocar1')
        this._snackBar.open('Debe digitar la Cantidad de empaque', 'e')
        this.formulario.controls['caja'].setValue(null)
        this.formulario.controls['nevera'].setValue(null)
        this.formulario.controls['bolsa'].setValue(null)
        return 
      }else if (!numGuia){
        this.actualizarValidators('colocar2')
        this._snackBar.open('Debe digitar numero de Factura o numero de Guia', 'e')
        this.formulario.controls['numGuia'].setValue(null)
        return
      }else if (!caja && !nevera && !bolsa && !numGuia){
        this.actualizarValidators('todos')
        this._snackBar.open('Diligenciar los campos obligatorios', 'e')
        return
      }
    }
  }

  actualizarValidators(validators){
    if (validators == 'quitar') {
      this.formulario.get('caja').clearValidators()
      this.formulario.get('nevera').clearValidators()
      this.formulario.get('bolsa').clearValidators()
      this.formulario.get('numGuia').clearValidators()
      this.formulario.get('caja').updateValueAndValidity()
      this.formulario.get('nevera').updateValueAndValidity()
      this.formulario.get('bolsa').updateValueAndValidity()
      this.formulario.get('numGuia').updateValueAndValidity()
    }else if (validators == 'colocar1'){
      this.formulario.get('caja').setValidators([Validators.required])
      this.formulario.get('nevera').setValidators([Validators.required])
      this.formulario.get('bolsa').setValidators([Validators.required])
      this.formulario.get('caja').updateValueAndValidity()
      this.formulario.get('nevera').updateValueAndValidity()
      this.formulario.get('bolsa').updateValueAndValidity()
    }else if (validators == 'colocar2'){
      this.formulario.get('numGuia').setValidators([Validators.required])      
      this.formulario.get('numGuia').updateValueAndValidity()
    }else if (validators == 'todos'){
      this.formulario.get('caja').setValidators([Validators.required])
      this.formulario.get('nevera').setValidators([Validators.required])
      this.formulario.get('bolsa').setValidators([Validators.required])
      this.formulario.get('caja').updateValueAndValidity()
      this.formulario.get('nevera').updateValueAndValidity()
      this.formulario.get('bolsa').updateValueAndValidity()
      this.formulario.get('numGuia').setValidators([Validators.required])      
      this.formulario.get('numGuia').updateValueAndValidity()
    }
  }

  cancelarEdicion() {
    this.actualizarValidators('todos')
    this.modoEdicion = false
    this.formulario.reset()
    this.valueClientes = null
    this.valuePrefijos = null
    this.valueTransportadoras = null
    this.valueOperarios = null
  }

  onKeyPressAll(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.keyCode)
    const pattern = /^[0-9]*$/
    if (!pattern.test(inputChar)) {
      event.preventDefault()
    }
  }

  async modificar(row){
    this.cancelarEdicion()
    this.registroEntradaId = null
    this.formulario.setValue({
      numGuia: row.numero_guia,
      numDocFac: row.numero,
      caja: row.cantidad_caja,
      nevera: row.cantidad_nevera,
      bolsa: row.cantidad_bolsa,
      observacion: row.observacion,
    });
    this.actualizarValidators('quitar')

    if (row.nombre_tercero != null) {
      await this.obtenerClientes(row.nombre_tercero)
      this.valueClientes = this.listaClientes[0]
    }
    
    if(row.transportadora_id != null){
      await this.listarTransportadoras(row.nombre_transportadora, row.transportadora_id)
      this.valueTransportadoras = this.listaTransportadoras[0]
    }
    
    if(row.prefijo_id != null){
      this.valuePrefijos = this.listaPrefijos.find(item => item.prefijo === row.prefijo_id)
    }

    if(row.operario_id != null){
      this.valueOperarios = this.listaOperarios.find(item => item.operario_id === row.operario_id)
    }
    
    this.registroEntradaId = row.registro_entrada_bodega_id
    this.modoEdicion = true
  }

  deshabilitar(item){
    return item.tipo_bloqueo_id != '1' || item.estado_contrato != '1';
  }
  
  async buscarRegistrosEntrada(event){
    if (this.form.enterOrNoButton(event.which)) {
      await this.listarRegistroEntrada();
      this.inicializarTabla();
      this.tabla.resizeTable(600);
    }
  }

  async cambiarPagina(event: any): Promise<void> {
    if (this.paginaActual > event.offset + 1) {
        this.page.count -= this.page.limit
    }else{
        this.page.count += this.page.limit
    }
    this.paginaActual = event.offset + 1;
    await this.listarRegistroEntrada();
  }

  ngOnDestroy() {}

  //-----------------------------------Tabla-----------------------------------//

  inicializarTabla() {
    let width = 150;
    let columns:any = [            
        {name: 'Prefijo', prop: 'prefijo_id', width: 1},
        {name: 'Numero', prop: 'numero', width: 2},
        {name: 'Transportadora', prop: 'nombre_transportadora', width: 80},
        {name: 'Guia', prop: 'numero_guia', width: 75},
        {name: 'Cliente', prop: 'nombre_tercero', width: 200},
        {name: 'Caja', prop: 'cantidad_caja', width: 1},
        {name: 'Nevera', prop: 'cantidad_nevera', width: 1},
        {name: 'Bolsa', prop: 'cantidad_bolsa', width: 1},
        {name: 'Operario', prop: 'nombre_operario', width: 120},
        {name: 'Observacion', prop: 'observacion', width: 0},
        {name: 'Usuario', prop: 'nombre_usuario', width: 200},
        {name: 'Fecha Registro', prop: 'fecha_registro', width: 75},
        {name: 'Opcion', width: 1},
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

  async obtenerClientes(terminoBusqueda){
    let result = await this.vdService.get('listarTerceros', {terminoBusqueda})
    if(this._snackBar.valError(result)) return []
    this.listaClientes = result.payload
    return this.listaClientes    
  }

  async listarTransportadoras(terminoBusqueda, transportadoraId = null){

    let obj: any

    if (transportadoraId == null) {
      obj = {
        terminoBusqueda: terminoBusqueda
      }
    }else{
      obj = {
        terminoBusqueda: terminoBusqueda,
        transportadoraId: transportadoraId
      }
    }
       
    let result = await this.vdService.get('listarTransportadoras', obj)
    if(this._snackBar.valError(result)) return []
    this.listaTransportadoras = result.payload
    return this.listaTransportadoras
  }

  async listarOperarios(){
    let result = await this.vdService.listarOperariosBodega({estadoRegistro: '1'})
    if(this._snackBar.valError(result)) return
    result.payload.unshift({descripcion: '---', operario_id: null})
    this.listaOperarios = result.payload
  }
  
  async listarRegistroEntrada(){
    this.loading = true
    let obj = {
      busqueda: this.filtroBusqueda,
      page: this.paginaActual,
      pageSize: this.page.limit
    }
    let result = await this.vdService.get('listarRegistroEntrada', obj)
    if(this._snackBar.valError(result)) return []
    this.loading = false
    this.listaRegistroEntrada = result.payload
    return this.listaRegistroEntrada
  }
  
  async listarPrefijos(){
    let result = await this.vdService.get('listarPrefijosEspecialEmpresa', {})
    if(this._snackBar.valError(result)) return []
    this.listaPrefijos = result.payload
    return this.listaPrefijos
  }
  
  async registroEntrada(obj){
    let result = await this.vdService.post('registroEntrada', obj)
    if(this._snackBar.valError(result)) return []
    this.cancelarEdicion()
    this._snackBar.open('Almacenado Correctamente', 's')
    return result
  }

  async modificarEntrada(obj) {    
    let result = await this.vdService.post('modificarRegistroEntradaBodega', obj)
    if(this._snackBar.valError(result)) return []
    this.cancelarEdicion()
    this._snackBar.open('Actualizado Correctamente', 's')
    return result
  }

}
