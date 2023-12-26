import { Component, OnInit } from '@angular/core'
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms'
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'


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
  ValueOperarios: any

  modoEdicion: boolean = false

  constructor(private formBuilder: FormBuilder,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
  ) { }


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(): Promise<void> {
    await this.listarOperarios()
    this.inicializarFormulario()
  }

  inicializarFormulario() {
    this.formulario = new FormGroup({
      numGuia: new FormControl({value: '', disabled: false}, Validators.required),
      numDocFac: new FormControl({value: '', disabled: false}),
      caja: new FormControl({value: '', disabled: false}, Validators.required),
      nevera: new FormControl({value: '', disabled: false}, Validators.required),
      bolsa: new FormControl({value: '', disabled: false}, Validators.required),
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

  enviarFormulario() {
    if (!this.formulario.errors.alMenosUno) {
      console.log('Formulario válido, se puede enviar.')
      this.actualizarValidators('quitar')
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
      }else if (!caja && !nevera && !bolsa && !numGuia){
        this.actualizarValidators('todos')
        this._snackBar.open('Diligenciar los campos obligatorios', 'e')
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
    
    this.modoEdicion = false
    // this.formulario.reset()
  }

  onKeyPressAll(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.keyCode)
    const pattern = /^[0-9]*$/
    if (!pattern.test(inputChar)) {
      event.preventDefault()
    }
  }

  modificarEntrada() {
    console.log('Debera modificar la entrada')
    
  }

  modificar(){
    this.modoEdicion = true
  }

  deshabilitar(item){
    return item.tipo_bloqueo_id != '1' || item.estado_contrato != '1';
  }
  

  ngOnDestroy() {}

  //-----------------------------------Tabla-----------------------------------//




  //---------------------------------Servicios---------------------------------//

  async obtenerClientes(terminoBusqueda){
    let data = [];
    let response = await this.vdService.obtenerClientes({terminoBusqueda});               
    if(this._snackBar.valError(response)) return [];
    response.payload.forEach((item) => {
        if ((item.tipo_id_tercero != 'AS' && item.tipo_id_tercero != 'CE' && item.tercero_id.length > 6) ||
        (item.tipo_id_tercero === 'AS' && item.tercero_id === '505') ||
        (item.tipo_id_tercero === 'CC' && item.tercero_id === '84') ||
        (item.tipo_id_tercero === 'AS' && item.tercero_id === '258') ||
        (item.tipo_id_tercero === 'NIT' && item.tercero_id === '17') ||
        (item.tipo_id_tercero === 'CC' && item.tercero_id === '1083') ||
        (item.tipo_id_tercero === 'CE' && item.tercero_id === '10365'))
            data.push(item);
    });
    this.listaClientes = data
    if (this.listaClientes.length === 1) {
        this.valueClientes = this.listaClientes[0]
    } 
    return data;
}

  async listarTransportadoras(terminoBusqueda){
    let result = await this.vdService.obtenerTransportadoras({terminoBusqueda})
    if(this._snackBar.valError(result)) return
    this.listaTransportadoras = result.payload
    console.log("this.listaTransportadoras ------------------------- ", this.listaTransportadoras);
  }

  async listarOperarios(){
    let result = await this.vdService.listarOperariosBodega({estadoRegistro: '1'})
    if(this._snackBar.valError(result)) return
    result.payload.unshift({descripcion: '---', operario_id: null})
    this.listaOperarios = result.payload
    console.log("this.listaOperarios ------------------------- ", this.listaOperarios);
    
  }  

}
