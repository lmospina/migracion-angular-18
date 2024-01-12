import { Component, OnInit } from '@angular/core'
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms'
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import Form from '../../../../helpers_g/form';
import Tabla from '../../../../helpers_g/tabla';
import  ComunicacionesService  from '../../../../services/comunicaciones.service';
import { format, parse } from 'date-fns';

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
  fechaEnvio: any = ''
  horaEnvio: any
  modoEdicion: boolean = false
  paginaActual: number = 1
  page = {
      limit: 17,
      count: 34,
      offset: 0,
      pageSize: 10
  };
  filtroBusqueda:string
  columnas:any = {...this.tabla.columnas}
  columnasDetalle:any = {...this.tabla.columnas}
  opened_:  boolean
  loading: boolean = false
  listaRegistroSalida: any = []
  listaPlatillasDespachoDetalle: any = []
  empaqueNumero: any
  listaAgrupados: any = []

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
    }else if (!(caja > 0 || nevera > 0 || bolsa > 0)){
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
    if (!this.formulario.errors.alMenosUno && this.horaEnvio != undefined ) {
      this.actualizarValidators('quitar')
      const fechaFormateada = format(new Date(this.fechaEnvio), 'yyyy-M-d');
      const hora24 = format(parse(this.horaEnvio, 'h:mm a', new Date()), 'HH:mm:ss');
      let fechaYHora = `${fechaFormateada} ${hora24}`;
      let obj = {
        prefijo: this.valuePrefijos?.prefijo,
        numero : this.formulario.get('numDocFac').value,
        numeroGuia : this.formulario.get('numGuia').value,
        tipoEmpaque : {
          cantidadCaja: this.formulario.get('caja').value != null ? parseInt(this.formulario.get('caja').value) : this.formulario.get('caja').value,
          cantidadNevera: this.formulario.get('nevera').value != null ? parseInt(this.formulario.get('nevera').value) : this.formulario.get('nevera').value,
          cantidadBolsa: this.formulario.get('bolsa').value != null ? parseInt(this.formulario.get('bolsa').value) : this.formulario.get('bolsa').value
        },
        tipoIdtercero : this.valueClientes?.tipo_id_tercero,
        terceroId : this.valueClientes?.tercero_id,
        observacion : this.formulario.get('observacion').value,
        operarioId : this.valueDespachador?.operario_id,
        conductor : this.valueConductor?.operario_id,
        ayudante : this.valueAyudante?.operario_id,
        placa : this.formulario.get('placa').value,
        fechaEnvio : fechaYHora,
        ciudad : this.valueCiudades,
        documentos :  this.listaAgrupados.length === 0 ? [] : this.listaAgrupados
      }
      
      console.log("pasa por aqui  ---------------------------- ", obj);
      await this.registroSalidaBodega(obj)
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
      }else if (!(caja > 0 || nevera > 0 || bolsa > 0)) {
        this.actualizarValidators('colocar1')
        this._snackBar.open('La cantidad debe ser mayor a Cero', 'e')
        this.formulario.controls['caja'].setValue(null)
        this.formulario.controls['nevera'].setValue(null)
        this.formulario.controls['bolsa'].setValue(null)
        return 
      }else if (!this.horaEnvio){        
        this._snackBar.open('Debe ingresar la hora del envio', 'e')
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
    console.log("visualizar ------------------------------- ", row);
    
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

    if (row.fecha_envio != null) {
      this.fechaEnvio = row.fecha_envio
      this.horaEnvio = row.hora_envio
    }

    this.modoEdicion = true
    
    if (parseInt(row.guia_multiple) >= 0) { //se agrega igual a cero para que liste las planillas 100  
      // $scope.root.isGuia = false;
      Object.assign(row, { modificar: 1 });
      this.consultarDocumentosPlanillaDespachoDetalle(row)
    }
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
    this.fechaEnvio = null
    this.horaEnvio = null
    this.listaPlatillasDespachoDetalle = []
  }

  async numeroEmpaque(datos, empaque){
    datos.forEach(dato => {
      if (dato.chequeado === true) {
        this.listaAgrupados.push(dato)
      }
      empaque.caja += dato.cantidad_cajas;
      empaque.nevera += dato.cantidad_neveras;
      empaque.bolsa += dato.cantidad_bolsas;
    });

    return empaque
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
  
  inicializarTablaDetalle() {
    let width = 150;
    let columns:any = [            
        {name: '', width: 1},
        {name: 'Cliente', prop: 'descripcion_destino', width: 0},
        {name: 'Factura', prop: 'factura', width: 3},
        {name: 'Prefijo', prop: 'prefijo', width: 2},
        {name: 'Documento', prop: 'numero', width: 3},
        {name: 'Caja', prop: 'cantidad_cajas', width: 1},
        {name: 'Nevera', prop: 'cantidad_neveras', width: 1},
        {name: 'Bolsa', prop: 'cantidad_bolsas', width: 1},
        {name: '°C', prop: 'temperatura_neveras', width: 1},
        {name: 'Ciudad', prop: 'ciudad', width: 3},
    ];
    this.columnasDetalle.cols = columns;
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

  async consultarDocumentosPlanillaDespachoDetalle(row){
    let obj = {
      planilla_id: row.numero_guia,
      termino_busqueda: '',
      tercero: {tercero_id: row.tercero_id , tipo_id_tercero : row.tipo_id_tercero},
      modificar: row.modificar,
      registro_salida_bodega_id: row.registro_salida_bodega_id
    }
    let result = await this.vdService.post('consultarDocumentosPlanillaDespachoDetalle', obj)
    if(this._snackBar.valError(result)) return []
    this.listaPlatillasDespachoDetalle = result.payload
    if (this.listaPlatillasDespachoDetalle.length > 0) {
      this.inicializarTablaDetalle();
      this.tabla.resizeTable(600);
      this.empaqueNumero = await this.numeroEmpaque(this.listaPlatillasDespachoDetalle, {caja: 0, nevera: 0, bolsa:0})
    }
  }

  async registroSalidaBodega(obj){
    let result = await this.vdService.post('registroSalidaBodega', obj)
    if(this._snackBar.valError(result)) return []
    console.log("registroSalidaBodega ---------------------- ", result);
    
  }
}