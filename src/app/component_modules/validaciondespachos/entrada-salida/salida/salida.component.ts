import { Component, OnInit } from '@angular/core'
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms'
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import Form from '../../../../helpers_g/form';
import Tabla from '../../../../helpers_g/tabla';
import  ComunicacionesService  from '../../../../services/comunicaciones.service';


@Component({
  selector: 'app-salida',
  templateUrl: './salida.component.html',
  styleUrls: ['./salida.component.scss']
})
export class SalidaComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  formulario: FormGroup
  config  = {ctrl: this}
  listaPrefijos: any = []
  valuePrefijos: any
  listaClientes: any = []
  valueClientes: any
  listaOperarios: any = []
  valueDespachador: any
  valueAyudante: any
  valueConductor: any
  listaCiudades: any
  valueCiudades: any
  fechaEnvio: any  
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
  listaRegistroSalida: any = [];

  constructor(private formBuilder: FormBuilder,
    private comunicacionesService:ComunicacionesService,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
    public form: Form,
    public tabla: Tabla,
  ) { }


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(): Promise<void> {
    await this.listarOperarios()
    await this.listarCiudadesPais()
    await this.listarPrefijos()
    this.inicializarFormulario()
    this.subscribeOpenedMenu()
    this.inicializarTabla();
    this.tabla.resizeTable(600);
  }

  inicializarFormulario() {
    this.formulario = new FormGroup({
      numGuia: new FormControl({value: '', disabled: false}, Validators.required),
      numDocFac: new FormControl({value: '', disabled: false}, Validators.required),
      caja: new FormControl({value: null, disabled: false}, Validators.required),
      nevera: new FormControl({value: null, disabled: false}, Validators.required),
      bolsa: new FormControl({value: null, disabled: false}, Validators.required),
      observacion: new FormControl({value: '', disabled: false}),
      placa: new FormControl({value: '', disabled: false}, Validators.required),
    })

    this.formulario.setValidators(this.alMenosUnCampoLleno)
  }

  alMenosUnCampoLleno(control: AbstractControl): ValidationErrors | null {
    const caja = control.get('caja').value
    const nevera = control.get('nevera').value
    const bolsa = control.get('bolsa').value
    const numGuia = control.get('numGuia').value
    const numDocFac = control.get('numDocFac').value
    const placa = control.get('placa').value
  
    if (!caja && !nevera && !bolsa ) {
      return { alMenosUno: true }
    }else if (!numGuia && !numDocFac){
      return { alMenosUno: true }
    }else if (!placa){
      return { alMenosUno: true }
    }
    return { alMenosUno: false }
  }

  async asignar(campo:string, $event){
    this[campo] = $event
  }

  onKeyPressAll(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.keyCode)
    const pattern = /^[0-9]*$/
    if (!pattern.test(inputChar)) {
      event.preventDefault()
    }
  }

  deshabilitar(item){
    return item.tipo_bloqueo_id != '1' || item.estado_contrato != '1';
  }
  
  async buscarRegistrosSalida(event){
    if (this.form.enterOrNoButton(event.which)) {
      await this.listarRegistroSalida();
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
    await this.listarRegistroSalida();
  }

  async enviarFormulario() {
    if (!this.formulario.errors.alMenosUno) {
      this.actualizarValidators('quitar')
      console.log("pasa por aqui  ---------------------------- ");
      
      // await this.registroEntrada(obj)
    } else {
      const caja = this.formulario.get('caja').value
      const nevera = this.formulario.get('nevera').value
      const bolsa = this.formulario.get('bolsa').value
      const numGuia = this.formulario.get('numGuia').value
      const numDocFac = this.formulario.get('numDocFac').value
      const placa = this.formulario.get('placa').value

      if (!numGuia && !numDocFac){
        this.actualizarValidators('colocar2')
        this._snackBar.open('Debe digitar numero de Factura o numero de Guia', 'e')
        this.formulario.controls['numGuia'].setValue(null)
        return
      }else if (!this.valueCiudades){
        this._snackBar.open('Debe seleccionar la ciudad', 'e')
        return
      }else if (!this.valueDespachador){
        this._snackBar.open('Debe seleccionar un despachador', 'e')
        return
      }else if (!this.valueClientes){
        this._snackBar.open('Debe seleccionar un cliente', 'e')
        return
      }else if (!placa){
        this.actualizarValidators('colocar1')
        this._snackBar.open('Debe digitar la placa', 'e')
        this.formulario.controls['placa'].setValue(null)
        return
      }else if (!this.valueConductor){        
        this._snackBar.open('Debe seleccionar un conductor', 'e')
        return
      }else if (!this.valueAyudante){        
        this._snackBar.open('Debe seleccionar un ayudante', 'e')
        return
      }else if (!caja && !nevera && !bolsa) {
        this.actualizarValidators('colocar1')
        this._snackBar.open('Debe digitar la Cantidad de empaque', 'e')
        this.formulario.controls['caja'].setValue(null)
        this.formulario.controls['nevera'].setValue(null)
        this.formulario.controls['bolsa'].setValue(null)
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
      this.formulario.get('numDocFac').clearValidators()
      this.formulario.get('placa').clearValidators()
      this.formulario.get('caja').updateValueAndValidity()
      this.formulario.get('nevera').updateValueAndValidity()
      this.formulario.get('bolsa').updateValueAndValidity()
      this.formulario.get('numGuia').updateValueAndValidity()
      this.formulario.get('numDocFac').updateValueAndValidity()
      this.formulario.get('placa').updateValueAndValidity()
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
      this.formulario.get('numDocFac').setValidators([Validators.required])      
      this.formulario.get('numDocFac').updateValueAndValidity()
    }else if (validators == 'colocar3'){
      this.formulario.get('placa').setValidators([Validators.required])      
      this.formulario.get('placa').updateValueAndValidity()
    }else if (validators == 'todos'){
      this.formulario.get('caja').setValidators([Validators.required])
      this.formulario.get('nevera').setValidators([Validators.required])
      this.formulario.get('bolsa').setValidators([Validators.required])
      this.formulario.get('caja').updateValueAndValidity()
      this.formulario.get('nevera').updateValueAndValidity()
      this.formulario.get('bolsa').updateValueAndValidity()
      this.formulario.get('numGuia').setValidators([Validators.required])      
      this.formulario.get('numGuia').updateValueAndValidity()
      this.formulario.get('numDocFac').setValidators([Validators.required])      
      this.formulario.get('numDocFac').updateValueAndValidity()
    }
  }

  async visualizar(row){
    console.log("visualizar ----------------------- ", row);    

    this.formulario.setValue({
      numGuia: row.numero_guia,
      numDocFac: row.numero,
      caja: row.cantidad_caja,
      nevera: row.cantidad_nevera,
      bolsa: row.cantidad_bolsa,
      observacion: row.observacion,
      placa: row.placa,
    });

    if (row.nombre_tercero != null) {
      await this.obtenerClientes(row.nombre_tercero)
      this.valueClientes = this.listaClientes[0]
    }

    if(row.prefijo_id != null){
      this.valuePrefijos = this.listaPrefijos.find(item => item.prefijo === row.prefijo_id)
    }

    if(row.operario_id != null){
      this.valueDespachador = this.listaOperarios.find(item => item.operario_id === row.operario_id)
    }

    if(row.conductor != null){
      this.valueConductor = this.listaOperarios.find(item => item.operario_id === row.conductor)
    }

    if(row.ayudante != null){
      this.valueAyudante = this.listaOperarios.find(item => item.operario_id === row.ayudante)
    }

    if(row.tipo_mpio_id != null){
      this.valueCiudades = this.listaCiudades.find(item => item.id === row.tipo_mpio_id && item.departamento_id === row.tipo_dpto_id)
    }

    this.modoEdicion = true
  }

  cancelar(){
    this.actualizarValidators('todos')
    this.modoEdicion = false
    this.formulario.reset()
    this.valueClientes = null
    this.valuePrefijos = null
    this.valueAyudante = null
    this.valueConductor = null
    this.valueDespachador = null
    this.valueCiudades = null
  }

  ngOnDestroy() {}

  //-----------------------------------Tabla-----------------------------------//

  inicializarTabla() {
    let width = 150;
    let columns:any = [            
        {name: 'Prefijo', prop: 'prefijo_id', width: 2},
        {name: 'Numero', prop: 'numero', width: 3},
        {name: 'Guia', prop: 'numero_guia', width: 40},
        {name: 'Cliente', prop: 'nombre_tercero', width: 200},
        {name: 'Caja', prop: 'cantidad_caja', width: 1},
        {name: 'Nevera', prop: 'cantidad_nevera', width: 1},
        {name: 'Bolsa', prop: 'cantidad_bolsa', width: 1},
        {name: 'Despachador', prop: 'nombre_operario', width: 120},
        {name: 'Observacion', prop: 'observacion', width: 0},
        {name: 'Despacho', prop: 'fecha_registro', width: 90},
        {name: 'Ciudad', prop: 'municipio', width: 3},
        {name: 'Placa', prop: 'placa', width: 5},
        {name: 'Conductor', prop: 'nombre_conductor', width: 120},
        {name: 'Ayudante', prop: 'nombre_ayudante', width: 120},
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
  async listarOperarios(){
    let result = await this.vdService.listarOperariosBodega({estadoRegistro: '1'})
    if(this._snackBar.valError(result)) return
    result.payload.unshift({descripcion: '---', operario_id: null})
    this.listaOperarios = result.payload
  }
  
  async listarPrefijos(){
    let result = await this.vdService.get('listarPrefijosEspecialEmpresa', {})
    if(this._snackBar.valError(result)) return []
    this.listaPrefijos = result.payload
    return this.listaPrefijos
  }

  async listarCiudadesPais(){
    let result = await this.vdService.get('listarCiudadesPais', {pais_id: 'CO'})
    if(this._snackBar.valError(result)) return
    this.listaCiudades = result.payload
  }

  async listarRegistroSalida(){
    this.loading = true
    let obj = {
      busqueda: this.filtroBusqueda,
      page: this.paginaActual,
      pageSize: this.page.limit
    }
    let result = await this.vdService.get('listarRegistroSalida', obj)
    if(this._snackBar.valError(result)) return []
    this.loading = false
    this.listaRegistroSalida= result.payload
    return this.listaRegistroSalida
  }

}